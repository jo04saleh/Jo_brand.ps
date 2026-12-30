'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { store } from '@/lib/store';
import { quoteQty, quoteSizeLabel } from '@/lib/rules';
import type { Quote } from '@/lib/types';
import { useApp } from './App';
import { ICONS, Img, quoteLabel, szName } from './ui';

export function useAcceptQuote() {
  const { addQuoteToCart, t } = useApp();
  return async (q: Quote) => {
    const r = await store.acceptQuote(q.id);
    addQuoteToCart({ key: 'q|' + r.id, type: 'quote', id: r.id, size: quoteSizeLabel(r.sizes), qty: quoteQty(r.sizes), price: r.price || 0, name: `${t('yourDesign')} #${r.no}`, img: r.shot });
  };
}

export function CartDrawer() {
  const { t, lang, num, money, cart, cartOpen, setCartOpen, removeFromCart, user } = useApp();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const router = useRouter(), accept = useAcceptQuote();
  const load = () => { if (user) store.quotes('mine').then(setQuotes).catch(() => setQuotes([])); else setQuotes([]); };
  useEffect(() => { if (cartOpen) load(); }, [cartOpen, user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setCartOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [setCartOpen]);
  const open = quotes.filter(q => q.status !== 'ok'), total = cart.reduce((s, x) => s + x.qty * x.price, 0);
  return <>
    <div className={`scrim ${cartOpen ? 'on' : ''}`} onClick={() => setCartOpen(false)} />
    <aside className={`cart ${cartOpen ? 'open' : ''}`} aria-label={t('cart')} aria-hidden={!cartOpen}>
      <header><h2>{t('cart')}</h2><button className="ico" aria-label={t('close')} style={{ color: 'var(--ink)' }} onClick={() => setCartOpen(false)}><svg viewBox="0 0 24 24">{ICONS.close}</svg></button></header>
      <div className="ls">
        {!!cart.length && <><h3>{t('readyItems')}</h3>{cart.map((x, i) => <div className="citem" key={x.key}><Img src={x.img || ''} /><div><b>{x.type === 'quote' ? x.name : x.name}</b><small>{szName(x.size, lang)} · {num(x.qty)} × {money(x.price)}</small></div><button className="rm" onClick={() => removeFromCart(i)}>{t('remove')}</button></div>)}</>}
        {!!open.length && <><h3>{t('myQuotes')}</h3>{open.map(q => <div className="citem" key={q.id}><Img src={q.shot} /><div><b>{t('yourDesign')} #{num(q.no)}</b><small><span className={`st ${q.status}`}>{quoteLabel(t, q.status)}</span>{q.price ? ' ' + money(q.price) : ''}</small>{q.adminNote && <small style={{ display: 'block', marginTop: 4 }}>{q.adminNote}</small>}</div>{q.status === 'sent' && <button className="btn solid" style={{ minHeight: 40, padding: '0 14px', fontSize: 13 }} onClick={async () => { await accept(q); load(); }}>{t('accept')}</button>}</div>)}</>}
        {!cart.length && !open.length && <div className="emptyc"><Img src="/img/tail.png" /><p>{t('empty')}</p><Link className="btn solid" href="/designs" onClick={() => setCartOpen(false)}>{t('ctaShop')}</Link></div>}
      </div>
      {!!cart.length && <footer><div className="tot"><span>{t('total')}</span><span>{money(total)}</span></div><button className="btn solid" onClick={() => { setCartOpen(false); router.push('/checkout'); }}>{t('checkout')}</button></footer>}
    </aside>
  </>;
}
