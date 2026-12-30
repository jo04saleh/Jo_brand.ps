import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { fail, handle, notify, ok, requireAdmin, requireUser } from '@/lib/server/api';
import { toQuote } from '@/lib/server/repo';

/** action: price | change (admin) · accept (the customer who asked). */
export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params, b = await req.json(), d = await db();
  const [q] = await d.select().from(schema.quotes).where(eq(schema.quotes.id, id)); if (!q) return fail('missing', 404);
  if (b.action === 'accept') {
    const u = await requireUser(); if (q.userId !== u.id || q.status !== 'sent') return fail('forbidden', 403);
    const [r] = await d.update(schema.quotes).set({ status: 'ok' }).where(eq(schema.quotes.id, id)).returning(); return ok(toQuote(r));
  }
  await requireAdmin();
  if (b.action === 'price') {
    const price = Math.round(+b.price); if (!(price > 0)) return fail('price');
    const [r] = await d.update(schema.quotes).set({ status: 'sent', price, adminNote: String(b.note || '') }).where(eq(schema.quotes.id, id)).returning();
    if (q.userId) await notify('user:' + q.userId, 'price', { n: q.no, p: price }, '/account');
    return ok(toQuote(r));
  }
  if (b.action === 'change') {
    const [r] = await d.update(schema.quotes).set({ status: 'chg', adminNote: String(b.note || '') }).where(eq(schema.quotes.id, id)).returning();
    if (q.userId) await notify('user:' + q.userId, 'chg', { n: q.no, note: String(b.note || '') }, '/account');
    return ok(toQuote(r));
  }
  return fail('action');
});
