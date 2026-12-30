import { db, schema } from '@/lib/server/db';
import { currentUser, handle, ok, requireAdmin, storeImage, uid } from '@/lib/server/api';
import { loadDesigns } from '@/lib/server/repo';
import type { Design } from '@/lib/types';

export const GET = handle(async (req: Request) => {
  const all = new URL(req.url).searchParams.get('all') === '1' && (await currentUser())?.role === 'admin';
  return ok(await loadDesigns(all));
});
export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const d = (await req.json()) as Design;
  const nd: Design = { ...d, id: uid('d'), isNew: true, img: (await storeImage(d.img)) || '', price: Math.max(1, Math.round(+d.price || 0)) };
  await (await db()).insert(schema.designs).values({ id: nd.id, data: nd });
  return ok(nd, 201);
});
