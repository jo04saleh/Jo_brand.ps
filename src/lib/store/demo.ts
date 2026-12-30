// Browser-only store for the static preview: same behaviour as the API, kept in localStorage.
import { deliveryFee, mergeGarments, mergeSettings, normPhone, quoteQty, quoteSizeLabel, subtotalOf, withOverrides } from '../rules';
import type { Design, GarmentConfig, Note, NoteKind, Order, Quote, Settings, Store, User } from '../types';

const load = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) as string); return (v ?? d) as T; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
const uid = (p: string) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hashP = (p: string) => { let h = 5381; for (const c of String(p)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return 'h' + h.toString(36); };
type DemoUser = User & { pass: string };
const users = () => load<DemoUser[]>('jb_users', []);
const meId = () => load<string | null>('jb_me', null);
const strip = (u: DemoUser | undefined | null): User | null => (u ? (({ pass: _p, ...r }) => r)(u) : null);
const ensureAdmin = () => { const us = users(); if (!us.some(u => u.role === 'admin')) { us.push({ id: 'admin', name: 'Jo Brand', phone: '0590000000', pass: hashP('jobrand'), role: 'admin' }); save('jb_users', us); } };
function notify(to: string, kind: NoteKind, params: Note['params'], link?: string) {
  const ns = load<Note[]>('jb_notes', []);
  ns.unshift({ id: uid('n'), to, kind, params, link, date: new Date().toISOString(), read: false });
  save('jb_notes', ns.slice(0, 300));
}
function current(): DemoUser | null { return users().find(u => u.id === meId()) || null; }
function need(): DemoUser { const u = current(); if (!u) throw new Error('auth'); return u; }
function seed() {
  if (load('jb_seeded3', false)) return;
  ensureAdmin();
  save('jb_quotes', [{ id: 's2', no: 1040, sample: true, date: '2026-12-27', name: 'عيادة النور', phone: '05• ••• ••••', garment: 'tee', color: '#FFFFFF', method: 'emb', parts: ['front'], elements: 1, sizes: { S: 4, M: 6, L: 5 }, notes: 'شمس مطرّزة على الصدر، ١٥ قطعة للفريق.', shot: '/img/sweat.jpg', status: 'sent', price: 140 } satisfies Quote]);
  save('jb_seeded3', true);
}

export const demoStore: Store = {
  demo: true,
  async designs(all) { seed(); return withOverrides(load<Design[]>('jb_designs', []), load('jb_over', {}), all); },
  async saveDesign(d) {
    if (d.id && !d.id.startsWith('new')) {
      const added = load<Design[]>('jb_designs', []), i = added.findIndex(x => x.id === d.id);
      if (i >= 0) { added[i] = { ...added[i], ...d } as Design; save('jb_designs', added); return added[i]; }
      const over = load<Record<string, Partial<Design>>>('jb_over', {}); over[d.id] = { ...(over[d.id] || {}), ...d }; save('jb_over', over);
      return (await this.designs(true)).find(x => x.id === d.id)!;
    }
    const nd = { ...d, id: uid('d'), isNew: true } as Design; const added = load<Design[]>('jb_designs', []); added.unshift(nd); save('jb_designs', added); return nd;
  },
  async garments() { return mergeGarments(load('jb_gcfg', {})); },
  async saveGarments(c: GarmentConfig) { save('jb_gcfg', c); },
  async settings() { return mergeSettings(load('jb_settings', {})); },
  async saveSettings(s: Settings) { save('jb_settings', s); },
  async me() { seed(); return strip(current()); },
  async register(d) {
    const ph = normPhone(d.phone), us = users();
    if (!d.name || ph.length < 9 || !d.pass) throw new Error('fillAll');
    if (us.some(u => u.phone === ph)) throw new Error('exists');
    const u: DemoUser = { id: uid('u'), name: d.name.trim(), phone: ph, pass: hashP(d.pass), role: 'customer' };
    us.push(u); save('jb_users', us); save('jb_me', u.id); return strip(u)!;
  },
  async login(d) { ensureAdmin(); const u = users().find(x => x.phone === normPhone(d.phone) && x.pass === hashP(d.pass)); if (!u) throw new Error('badLogin'); save('jb_me', u.id); return strip(u)!; },
  async logout() { save('jb_me', null); },
  async updateMe(p) { const us = users(), u = us.find(x => x.id === meId()); if (!u) throw new Error('auth'); Object.assign(u, { name: p.name ?? u.name, city: p.city ?? u.city, address: p.address ?? u.address, region: p.region ?? u.region }); save('jb_users', us); return strip(u)!; },
  async quotes(scope) { seed(); const qs = load<Quote[]>('jb_quotes', []); if (scope === 'all') return qs; const u = current(); return u ? qs.filter(q => q.userId === u.id) : []; },
  async createQuote(q) {
    const qs = load<Quote[]>('jb_quotes', []), u = current();
    const nq: Quote = { ...q, id: uid('q'), no: Math.max(1041, ...qs.map(x => x.no || 0)) + 1, status: 'wait', date: new Date().toISOString().slice(0, 10), userId: u?.id ?? null };
    qs.unshift(nq); save('jb_quotes', qs); notify('admin', 'quoteNew', { n: nq.no, name: nq.name, g: nq.garment }, '/admin'); return nq;
  },
  async priceQuote(id, price, note) { const qs = load<Quote[]>('jb_quotes', []), q = qs.find(x => x.id === id); if (!q) return; Object.assign(q, { price, adminNote: note, status: 'sent' }); save('jb_quotes', qs); if (q.userId) notify('user:' + q.userId, 'price', { n: q.no, p: price }, '/account'); },
  async askChange(id, note) { const qs = load<Quote[]>('jb_quotes', []), q = qs.find(x => x.id === id); if (!q) return; Object.assign(q, { adminNote: note, status: 'chg' }); save('jb_quotes', qs); if (q.userId) notify('user:' + q.userId, 'chg', { n: q.no, note }, '/account'); },
  async acceptQuote(id) { const qs = load<Quote[]>('jb_quotes', []), q = qs.find(x => x.id === id); if (!q) throw new Error('missing'); q.status = 'ok'; save('jb_quotes', qs); return q; },
  async orders(scope) { const os = load<Order[]>('jb_orders', []); if (scope === 'all') return os; const u = current(); return u ? os.filter(o => o.userId === u.id) : []; },
  async placeOrder(d) {
    const u = need(), s = mergeSettings(load('jb_settings', {})), os = load<Order[]>('jb_orders', []);
    const subtotal = subtotalOf(d.items), fee = deliveryFee(s, d.region, subtotal), now = new Date().toISOString();
    const o: Order = { id: uid('o'), no: Math.max(5000, ...os.map(x => x.no || 0)) + 1, userId: u.id, name: d.name, phone: d.phone, city: d.city, address: d.address, region: (s.regions[d.region] || [''])[0], notes: d.notes,
      items: d.items.map(x => ({ name: x.name || '', img: x.img || '', size: x.size, qty: x.qty, price: x.price, ref: x.id })), subtotal, fee, total: subtotal + fee, payment: 'cod', status: 'new', date: now, history: [{ s: 'new', date: now }] };
    os.unshift(o); save('jb_orders', os);
    Object.assign(u, { city: d.city, address: d.address, region: d.region }); const us = users(); const i = us.findIndex(x => x.id === u.id); us[i] = u; save('jb_users', us);
    notify('user:' + u.id, 'placed', { n: o.no }, '/account'); notify('admin', 'orderNew', { n: o.no, name: o.name, total: o.total }, '/admin');
    return o;
  },
  async setOrderStatus(id, s) { const os = load<Order[]>('jb_orders', []), o = os.find(x => x.id === id); if (!o || o.status === s) return; o.status = s; o.history.push({ s, date: new Date().toISOString() }); save('jb_orders', os); notify('user:' + o.userId, 'status', { n: o.no, s }, '/account'); },
  async notes(scope) { const u = current(); const to = scope === 'admin' ? 'admin' : u ? 'user:' + u.id : '-'; return load<Note[]>('jb_notes', []).filter(n => n.to === to); },
  async readNotes(scope) { const u = current(); const to = scope === 'admin' ? 'admin' : u ? 'user:' + u.id : '-'; const ns = load<Note[]>('jb_notes', []); ns.forEach(n => { if (n.to === to) n.read = true; }); save('jb_notes', ns); },
};
export { quoteQty, quoteSizeLabel };
