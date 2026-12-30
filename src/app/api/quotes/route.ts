import { desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { currentUser, handle, nextNo, notify, ok, requireAdmin, requireUser, storeImage, uid } from '@/lib/server/api';
import type { Quote } from '@/lib/types';
import { toQuote } from '@/lib/server/repo';


export const GET = handle(async (req: Request) => {
  const scope = new URL(req.url).searchParams.get('scope'), d = await db();
  if (scope === 'all') { await requireAdmin(); return ok((await d.select().from(schema.quotes).orderBy(desc(schema.quotes.createdAt))).map(toQuote)); }
  const u = await requireUser();
  return ok((await d.select().from(schema.quotes).where(eq(schema.quotes.userId, u.id)).orderBy(desc(schema.quotes.createdAt))).map(toQuote));
});

export const POST = handle(async (req: Request) => {
  const u = await currentUser(), q = (await req.json()) as Quote;
  const no = await nextNo('quote'), id = uid('q');
  const data = { name: String(q.name || '').slice(0, 80), phone: String(q.phone || '').slice(0, 30), notes: String(q.notes || '').slice(0, 1000), garment: q.garment, color: q.color, method: q.method, parts: q.parts, elements: q.elements, lowRes: !!q.lowRes, sizes: q.sizes, design: q.design ?? null,
    shot: await storeImage(q.shot), shotB: await storeImage(q.shotB) };
  const [r] = await (await db()).insert(schema.quotes).values({ id, no, userId: u?.id ?? null, data }).returning();
  await notify('admin', 'quoteNew', { n: no, name: data.name, g: data.garment }, '/admin');
  return ok(toQuote(r), 201);
});
