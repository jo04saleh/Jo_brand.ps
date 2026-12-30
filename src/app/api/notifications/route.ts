import { and, desc, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { currentUser, handle, ok, requireAdmin } from '@/lib/server/api';
import type { Note } from '@/lib/types';

async function target(req: Request) {
  if (new URL(req.url).searchParams.get('scope') === 'admin') { await requireAdmin(); return 'admin'; }
  const u = await currentUser(); return u ? 'user:' + u.id : null;
}
export const GET = handle(async (req: Request) => {
  const to = await target(req); if (!to) return ok([]);
  const rows = await (await db()).select().from(schema.notifications).where(eq(schema.notifications.to, to)).orderBy(desc(schema.notifications.createdAt)).limit(50);
  return ok(rows.map((r): Note => ({ id: String(r.id), to: r.to, kind: r.kind as Note['kind'], params: r.params as Note['params'], link: r.link ?? undefined, read: r.read, date: r.createdAt.toISOString() })));
});
export const POST = handle(async (req: Request) => {
  const to = await target(req); if (to) await (await db()).update(schema.notifications).set({ read: true }).where(and(eq(schema.notifications.to, to), eq(schema.notifications.read, false)));
  return new Response(null, { status: 204 });
});
