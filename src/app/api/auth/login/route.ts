import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { checkPass, ensureAdmin, fail, handle, ok, publicUser, startSession } from '@/lib/server/api';
import { normPhone } from '@/lib/rules';

export const POST = handle(async (req: Request) => {
  await ensureAdmin();
  const { phone, pass } = await req.json();
  const [u] = await (await db()).select().from(schema.users).where(eq(schema.users.phone, normPhone(phone)));
  if (!u || !(await checkPass(String(pass || ''), u.passHash))) return fail('badLogin', 401);
  await startSession(u.id);
  return ok(publicUser(u));
});
