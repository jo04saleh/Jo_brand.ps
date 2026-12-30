import { getConfig, handle, ok, requireAdmin, setConfig } from '@/lib/server/api';
import { mergeSettings } from '@/lib/rules';
import type { Settings } from '@/lib/types';

export const GET = handle(async () => ok(mergeSettings(await getConfig<Settings>('settings'))));
export const PUT = handle(async (req: Request) => {
  await requireAdmin();
  const s = (await req.json()) as Settings;
  const clean: Settings = { regions: (s.regions || []).filter(r => r && r[0]).map(r => [String(r[0]).slice(0, 60), String(r[1] || '').slice(0, 60), Math.max(0, +r[2] || 0)]), freeOver: Math.max(0, +s.freeOver || 0) };
  await setConfig('settings', clean); return ok(clean);
});
