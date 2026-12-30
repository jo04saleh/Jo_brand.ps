'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { DICT, type Lang } from '@/lib/dict';
import { store } from '@/lib/store';
import type { CartItem, Design, Note, User } from '@/lib/types';

type Dict = Record<string, string>;
interface Ctx {
  lang: Lang; setLang(l: Lang): void; t(k: string): string; num(n: number | string): string; money(n: number): string;
  toast(m: string): void;
  user: User | null; refreshUser(): Promise<void>;
  cart: CartItem[]; addToCart(d: Design, size: string, qty: number): boolean; addQuoteToCart(item: CartItem): void; removeFromCart(i: number): void; clearCart(): void;
  cartOpen: boolean; setCartOpen(o: boolean): void; bump: number;
  notes: Note[]; refreshNotes(): Promise<void>;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error('App context'); return c; };
export const nameOf = (d: Design, lang: Lang) => (lang === 'ar' ? d.ar : d.en || d.ar);
export const descOf = (d: Design, lang: Lang) => (lang === 'ar' ? d.dar : d.den || d.dar) || '';
export const pair = (a: [string, string] | undefined, lang: Lang) => (a ? a[lang === 'ar' ? 0 : 1] : '');
export const fmt = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(o[k] ?? ''));

const read = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) as string); return (v ?? d) as T; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>('ar');
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const tm = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { setLangS(read<Lang>('jb_lang', 'ar')); setCart(read<CartItem[]>('jb_cart', [])); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  const setLang = (l: Lang) => { setLangS(l); write('jb_lang', l); };
  const t = useCallback((k: string) => ((DICT[lang] as Dict)[k] ?? (DICT.ar as Dict)[k] ?? k), [lang]);
  const num = useCallback((n: number | string) => (n === '' || n === null || n === undefined ? '' : Number(n).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')), [lang]);
  const money = useCallback((n: number) => `${num(n)} ${t('cur')}`, [num, t]);
  const toast = useCallback((m: string) => { setMsg(m); clearTimeout(tm.current); tm.current = setTimeout(() => setMsg(null), 2800); }, []);
  const refreshUser = useCallback(async () => { try { setUser(await store.me()); } catch { setUser(null); } }, []);
  const refreshNotes = useCallback(async () => { try { setNotes(await store.notes('mine')); } catch { setNotes([]); } }, []);
  useEffect(() => { refreshUser(); }, [refreshUser]);
  useEffect(() => { refreshNotes(); const i = setInterval(refreshNotes, 30000); return () => clearInterval(i); }, [refreshNotes, user]);

  const saveCart = (c: CartItem[]) => { setCart(c); write('jb_cart', c); };
  const addToCart = (d: Design, size: string, qty: number) => {
    if (d.sizes.length === 1) size = d.sizes[0];
    if (!size) { toast(t('pickSize')); return false; }
    const key = d.id + '|' + size, c = [...cart], ex = c.find(x => x.key === key);
    if (ex) ex.qty += qty; else c.push({ key, type: 'ready', id: d.id, size, qty, price: d.price, name: d.ar, img: d.img });
    saveCart(c); setBump(b => b + 1); toast(t('added')); return true;
  };
  const value: Ctx = {
    lang, setLang, t, num, money, toast, user, refreshUser, cart, addToCart,
    addQuoteToCart: item => { saveCart([...cart.filter(x => x.key !== item.key), item]); setBump(b => b + 1); toast(t('added')); },
    removeFromCart: i => saveCart(cart.filter((_, k) => k !== i)), clearCart: () => saveCart([]),
    cartOpen, setCartOpen, bump, notes, refreshNotes,
  };
  return <C.Provider value={value}>{children}{msg && <div className="toast" role="status">{msg}</div>}</C.Provider>;
}
