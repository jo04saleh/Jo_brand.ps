import { desc, eq, inArray } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';
import { fail, getConfig, handle, nextNo, notify, ok, requireAdmin, requireUser, uid } from '@/lib/server/api';
import { deliveryFee, mergeSettings, quoteQty, quoteSizeLabel } from '@/lib/rules';
import { loadDesigns, toOrder } from '@/lib/server/repo';
import type { CartItem, Order, OrderItem, Quote, Settings } from '@/lib/types';


export const GET = handle(async (req: Request) => {
  const scope = new URL(req.url).searchParams.get('scope'), d = await db();
  if (scope === 'all') { await requireAdmin(); return ok((await d.select().from(schema.orders).orderBy(desc(schema.orders.createdAt))).map(toOrder)); }
  const u = await requireUser();
  return ok((await d.select().from(schema.orders).where(eq(schema.orders.userId, u.id)).orderBy(desc(schema.orders.createdAt))).map(toOrder));
});

/** Prices are taken from the server, never from the cart sent by the browser. Payment is always cash on delivery. */
export const POST = handle(async (req: Request) => {
  const u = await requireUser(), b = await req.json(), d = await db();
  const cart = (b.items || []) as CartItem[]; if (!cart.length) return fail('empty');
  for (const k of ['name', 'phone', 'city', 'address']) if (!String(b[k] || '').trim()) return fail('fillAll');
  const designs = await loadDesigns(false);
  const qIds = cart.filter(x => x.type === 'quote').map(x => x.id);
  const qs = qIds.length ? (await d.select().from(schema.quotes).where(inArray(schema.quotes.id, qIds))) : [];
  const items: OrderItem[] = [];
  for (const x of cart) {
    if (x.type === 'quote') {
      const q = qs.find(r => r.id === x.id); if (!q || q.userId !== u.id || q.status !== 'ok' || !q.price) return fail('quote');
      const data = q.data as Quote;
      items.push({ name: `#${q.no}`, img: data.shot, size: quoteSizeLabel(data.sizes), qty: quoteQty(data.sizes), price: q.price, ref: q.id });
    } else {
      const dsn = designs.find(r => r.id === x.id); if (!dsn) return fail('missing');
      const qty = Math.max(1, Math.min(500, Math.round(+x.qty))); if (!dsn.sizes.includes(x.size)) return fail('size');
      items.push({ name: dsn.ar, img: dsn.img, size: x.size, qty, price: dsn.price, ref: dsn.id });
    }
  }
  const s = mergeSettings(await getConfig<Settings>('settings')), region = Math.max(0, +b.region || 0);
  const subtotal = items.reduce((a, x) => a + x.qty * x.price, 0), fee = deliveryFee(s, region, subtotal), now = new Date().toISOString();
  const no = await nextNo('order'), id = uid('o');
  const data = { name: String(b.name).slice(0, 80), phone: String(b.phone).slice(0, 30), city: String(b.city).slice(0, 60), address: String(b.address).slice(0, 200), region: (s.regions[region] || [''])[0], notes: String(b.notes || '').slice(0, 500), items, subtotal, fee, total: subtotal + fee, payment: 'cod', history: [{ s: 'new', date: now }] };
  const [r] = await d.insert(schema.orders).values({ id, no, userId: u.id, data }).returning();
  await d.update(schema.users).set({ city: data.city, address: data.address, region }).where(eq(schema.users.id, u.id));
  await notify('user:' + u.id, 'placed', { n: no }, '/account');
  await notify('admin', 'orderNew', { n: no, name: data.name, total: data.total }, '/admin');
  return ok(toOrder(r), 201);
});
