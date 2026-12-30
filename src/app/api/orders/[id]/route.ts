import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { fail, handle, notify, ok, requireAdmin } from '@/lib/server/api';
import { toOrder } from '@/lib/server/repo';
import type { Order } from '@/lib/types';

const STATUSES = ['new', 'prep', 'ship', 'done', 'cancel'];
export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params, { status } = await req.json(), d = await db();
  if (!STATUSES.includes(status)) return fail('status');
  const [o] = await d.select().from(schema.orders).where(eq(schema.orders.id, id)); if (!o) return fail('missing', 404);
  if (o.status === status) return ok(toOrder(o));
  const data = o.data as Order; data.history = [...(data.history || []), { s: status, date: new Date().toISOString() }];
  const [r] = await d.update(schema.orders).set({ status, data }).where(eq(schema.orders.id, id)).returning();
  await notify('user:' + o.userId, 'status', { n: o.no, s: status }, '/account');
  return ok(toOrder(r));
});
