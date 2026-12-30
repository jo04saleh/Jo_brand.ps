import 'server-only';
import { db, schema } from './db';
import { withOverrides } from '../rules';
import type { Design, Order, Quote } from '../types';

export const toQuote = (r: typeof schema.quotes.$inferSelect): Quote => ({ ...(r.data as Quote), id: r.id, no: r.no, userId: r.userId, status: r.status as Quote['status'], price: r.price, adminNote: r.adminNote, date: r.createdAt.toISOString().slice(0, 10) });

export const toOrder = (r: typeof schema.orders.$inferSelect): Order => ({ ...(r.data as Order), id: r.id, no: r.no, userId: r.userId, status: r.status as Order['status'], date: r.createdAt.toISOString() });

export async function loadDesigns(all: boolean) {
  const rows = await (await db()).select().from(schema.designs);
  const added = rows.filter(r => !r.builtIn).sort((a, b) => +b.createdAt - +a.createdAt).map(r => r.data as Design);
  const over = Object.fromEntries(rows.filter(r => r.builtIn).map(r => [r.id, r.data as Partial<Design>]));
  return withOverrides(added, over, all);
}
