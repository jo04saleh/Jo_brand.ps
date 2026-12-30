import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { fail, handle, ok, requireAdmin } from '@/lib/server/api';
import { BASE_DESIGNS } from '@/lib/catalog';
import type { Design } from '@/lib/types';

/** Admin edits: price and visibility (and any field of designs the admin added). */
export const PATCH = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params, p = (await req.json()) as Partial<Design>, d = await db();
  const patch: Partial<Design> = {}; if (p.price !== undefined) patch.price = Math.max(1, Math.round(+p.price)); if (p.hidden !== undefined) patch.hidden = !!p.hidden;
  const [row] = await d.select().from(schema.designs).where(eq(schema.designs.id, id));
  if (row) { const data = { ...(row.data as Design), ...patch }; await d.update(schema.designs).set({ data }).where(eq(schema.designs.id, id)); return ok(data); }
  const base = BASE_DESIGNS.find(x => x.id === id); if (!base) return fail('missing', 404);
  await d.insert(schema.designs).values({ id, data: patch, builtIn: true });
  return ok({ ...base, ...patch });
});
