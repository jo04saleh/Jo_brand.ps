// Business rules shared by the browser demo and the API, so both behave the same.
import { BASE_DESIGNS, DEFAULT_COLORS, DEFAULT_REGIONS, GDEF } from './catalog';
import type { CartItem, Design, GarmentConfig, GarmentKey, Settings } from './types';

export const GARMENT_KEYS = Object.keys(GDEF) as GarmentKey[];

export function mergeGarments(saved: Partial<Record<GarmentKey, Partial<GarmentConfig[GarmentKey]>>> | null | undefined): GarmentConfig {
  const out = {} as GarmentConfig;
  for (const k of GARMENT_KEYS) {
    const v = (saved && saved[k]) || {};
    out[k] = { on: v.on !== false, ar: v.ar || GDEF[k][0], en: v.en || GDEF[k][1], colors: v.colors && v.colors.length ? v.colors : DEFAULT_COLORS[k] };
  }
  return out;
}
export const mergeSettings = (s: Partial<Settings> | null | undefined): Settings => ({ regions: DEFAULT_REGIONS, freeOver: 0, ...(s || {}) });

export function deliveryFee(s: Settings, region: number, subtotal: number) {
  if (s.freeOver && subtotal >= s.freeOver) return 0;
  return (s.regions[region] || s.regions[0] || ['', '', 0])[2];
}
export const subtotalOf = (items: CartItem[]) => items.reduce((a, x) => a + x.qty * x.price, 0);

export function withOverrides(added: Design[], over: Record<string, Partial<Design>>, all = false) {
  return [...added, ...BASE_DESIGNS].filter(d => d.tech !== ('sub' as never)).map(d => ({ ...d, ...(over[d.id] || {}) })).filter(d => all || !d.hidden);
}

export const normPhone = (p: string) => String(p || '').replace(/[^\d+]/g, '');
export const quoteQty = (sizes: Record<string, number>) => Object.values(sizes || {}).reduce((s, v) => s + v, 0) || 1;
export const quoteSizeLabel = (sizes: Record<string, number>) => Object.entries(sizes || {}).filter(([, v]) => v).map(([k, v]) => `${k}×${v}`).join(' ') || '-';
