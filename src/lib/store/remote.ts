// Talks to the Next.js API routes (src/app/api). Session is an httpOnly cookie.
import type { Store } from '../types';

async function call<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const r = await fetch('/api' + path, { credentials: 'same-origin', ...init, headers: { 'content-type': 'application/json', ...(init?.headers || {}) }, body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw new Error((data && data.error) || 'request');
  return data as T;
}
const get = <T,>(p: string) => call<T>(p);
const send = <T,>(p: string, method: string, json?: unknown) => call<T>(p, { method, json });

export const remoteStore: Store = {
  demo: false,
  designs: all => get(`/designs${all ? '?all=1' : ''}`),
  saveDesign: d => (d.id ? send(`/designs/${encodeURIComponent(d.id)}`, 'PATCH', d) : send('/designs', 'POST', d)),
  garments: () => get('/garments'),
  saveGarments: c => send('/garments', 'PUT', c),
  settings: () => get('/settings'),
  saveSettings: s => send('/settings', 'PUT', s),
  me: () => get('/auth/me'),
  register: d => send('/auth/register', 'POST', d),
  login: d => send('/auth/login', 'POST', d),
  logout: () => send('/auth/logout', 'POST'),
  updateMe: p => send('/auth/me', 'PATCH', p),
  quotes: scope => get(`/quotes?scope=${scope}`),
  createQuote: q => send('/quotes', 'POST', q),
  priceQuote: (id, price, note) => send(`/quotes/${id}`, 'PATCH', { action: 'price', price, note }),
  askChange: (id, note) => send(`/quotes/${id}`, 'PATCH', { action: 'change', note }),
  acceptQuote: id => send(`/quotes/${id}`, 'PATCH', { action: 'accept' }),
  orders: scope => get(`/orders?scope=${scope}`),
  placeOrder: o => send('/orders', 'POST', o),
  setOrderStatus: (id, s) => send(`/orders/${id}`, 'PATCH', { status: s }),
  notes: scope => get(`/notifications?scope=${scope}`),
  readNotes: scope => send(`/notifications?scope=${scope}`, 'POST'),
};
