import { getConfig, handle, ok, requireAdmin, setConfig } from '@/lib/server/api';
import { mergeGarments } from '@/lib/rules';
import type { GarmentConfig } from '@/lib/types';

export const GET = handle(async () => ok(mergeGarments(await getConfig<GarmentConfig>('garments'))));
export const PUT = handle(async (req: Request) => {
  await requireAdmin();
  const c = mergeGarments(await req.json());
  if (!Object.values(c).some(g => g.on)) return ok({ error: 'minOne' }, 400);
  await setConfig('garments', c); return ok(c);
});
