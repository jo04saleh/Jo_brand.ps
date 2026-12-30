export type GarmentKey = 'tee' | 'hoodie' | 'sweat' | 'scrub' | 'coat' | 'tote';
export type Tech = 'print' | 'emb';
export type ColorDef = [hex: string, ar: string, en: string];

export interface Design {
  id: string;
  img: string;
  ar: string;
  en?: string;
  kind: GarmentKey;
  tech: Tech;
  price: number;
  dar?: string;
  den?: string;
  sizes: string[];
  place?: [string, string];
  fab?: [string, string];
  focus?: string;
  hidden?: boolean;
  isNew?: boolean;
}

export interface GarmentCfg { on: boolean; ar: string; en: string; colors: ColorDef[] }
export type GarmentConfig = Record<GarmentKey, GarmentCfg>;

export interface Settings { regions: [string, string, number][]; freeOver: number }

export interface User { id: string; name: string; phone: string; city?: string; address?: string; region?: number; role: 'customer' | 'admin' }

export type QuoteStatus = 'wait' | 'sent' | 'ok' | 'chg';
export interface Quote {
  id: string; no: number; userId?: string | null; name: string; phone: string; notes?: string;
  garment: GarmentKey; color: string; method: Tech; parts: string[]; elements: number; lowRes?: boolean;
  sizes: Record<string, number>; shot: string; shotB?: string | null; design?: unknown;
  status: QuoteStatus; price?: number | null; adminNote?: string | null; date: string; sample?: boolean;
}

export type OrderStatus = 'new' | 'prep' | 'ship' | 'done' | 'cancel';
export interface OrderItem { name: string; img: string; size: string; qty: number; price: number; ref?: string }
export interface Order {
  id: string; no: number; userId: string; name: string; phone: string; city: string; address: string; region: string; notes?: string;
  items: OrderItem[]; subtotal: number; fee: number; total: number; payment: 'cod'; status: OrderStatus; date: string;
  history: { s: OrderStatus; date: string }[];
}

export type NoteKind = 'placed' | 'orderNew' | 'quoteNew' | 'price' | 'chg' | 'status';
/** Stored without wording so each reader sees it in their own language. */
export interface Note { id: string; to: string; kind: NoteKind; params: Record<string, string | number>; link?: string; date: string; read: boolean }

export interface CartItem { key: string; type: 'ready' | 'quote'; id: string; size: string; qty: number; price: number; name?: string; img?: string }

/** Everything the interface needs from the back end. Two implementations: the real API, and a browser-only demo. */
export interface Store {
  demo: boolean;
  designs(all?: boolean): Promise<Design[]>;
  saveDesign(d: Partial<Design> & { id?: string }): Promise<Design>;
  garments(): Promise<GarmentConfig>;
  saveGarments(c: GarmentConfig): Promise<void>;
  settings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  me(): Promise<User | null>;
  register(d: { name: string; phone: string; pass: string }): Promise<User>;
  login(d: { phone: string; pass: string }): Promise<User>;
  logout(): Promise<void>;
  updateMe(p: Partial<User>): Promise<User>;
  quotes(scope: 'mine' | 'all'): Promise<Quote[]>;
  createQuote(q: Omit<Quote, 'id' | 'no' | 'status' | 'date'>): Promise<Quote>;
  priceQuote(id: string, price: number, note: string): Promise<void>;
  askChange(id: string, note: string): Promise<void>;
  acceptQuote(id: string): Promise<Quote>;
  orders(scope: 'mine' | 'all'): Promise<Order[]>;
  placeOrder(o: { name: string; phone: string; city: string; address: string; region: number; notes?: string; items: CartItem[] }): Promise<Order>;
  setOrderStatus(id: string, s: OrderStatus): Promise<void>;
  notes(scope: 'mine' | 'admin'): Promise<Note[]>;
  readNotes(scope: 'mine' | 'admin'): Promise<void>;
}
