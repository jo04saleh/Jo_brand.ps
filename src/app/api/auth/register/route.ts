import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { handle, hashPass, ok, fail, publicUser, startSession, uid } from '@/lib/server/api';
import { normPhone } from '@/lib/rules';

const Body = z.object({ name: z.string().trim().min(2).max(80), phone: z.string(), pass: z.string().min(4).max(100) });
export const POST = handle(async (req: Request) => {
  const b = Body.safeParse(await req.json()); if (!b.success) return fail('fillAll');
  const phone = normPhone(b.data.phone); if (phone.length < 9) return fail('fillAll');
  const d = await db();
  if ((await d.select().from(schema.users).where(eq(schema.users.phone, phone))).length) return fail('exists', 409);
  const [u] = await d.insert(schema.users).values({ id: uid('u'), name: b.data.name, phone, passHash: await hashPass(b.data.pass) }).returning();
  await startSession(u.id);
  return ok(publicUser(u), 201);
});
