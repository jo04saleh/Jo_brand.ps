import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { currentUser, handle, ok, publicUser, requireUser } from '@/lib/server/api';

export const GET = handle(async () => { const u = await currentUser(); return ok(u ? publicUser(u) : null); });
export const PATCH = handle(async (req: Request) => {
  const u = await requireUser(), p = await req.json();
  const [n] = await (await db()).update(schema.users).set({ name: String(p.name ?? u.name).slice(0, 80), city: p.city ?? u.city, address: p.address ?? u.address, region: p.region ?? u.region }).where(eq(schema.users.id, u.id)).returning();
  return ok(publicUser(n));
});
