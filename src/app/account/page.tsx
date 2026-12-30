'use client';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/App';
import { AuthBox } from '@/components/Auth';
import { useAcceptQuote } from '@/components/Cart';
import { Img, NoteList, quoteLabel, szName, Timeline } from '@/components/ui';
import { store } from '@/lib/store';
import type { Order, Quote } from '@/lib/types';

export default function Account() {
  const { t, lang, num, money, user, refreshUser, notes, refreshNotes, toast } = useApp();
  const [orders, setOrders] = useState<Order[]>([]), [quotes, setQuotes] = useState<Quote[]>([]);
  const accept = useAcceptQuote();
  const load = () => { if (!user) return; store.orders('mine').then(setOrders); store.quotes('mine').then(setQuotes); };
  useEffect(() => { load(); if (user) { const tm = setTimeout(() => store.readNotes('mine').then(refreshNotes), 2500); return () => clearTimeout(tm); } }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user) return <main id="v-account"><div className="wrap"><div className="authwrap"><Img src="/img/logo.png" style={{ width: 110, margin: '0 auto 10px' }} /><h1>{t('acct')}</h1><AuthBox /></div></div></main>;
  return (
    <main id="v-account"><div className="wrap">
      <div className="achead"><div><h1>{t('hello')} {user.name.split(' ')[0]}</h1><p dir="ltr" style={{ textAlign: 'start' }}>{user.phone}</p></div><button className="btn ghost ln" onClick={async () => { await store.logout(); await refreshUser(); }}>{t('logout')}</button></div>
      <div className="acgrid">
        <div className="accol"><h2>{t('myOrders')}</h2>
          {orders.length ? orders.map(o => <article className="ocard" key={o.id}><header><b>{t('orderNo')} #{num(o.no)}</b><small>{new Date(o.date).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</small><span className="tot">{money(o.total)}</span></header><Timeline o={o} /><div className="oitems">{o.items.map((x, i) => <Img key={i} src={x.img} alt={x.name} title={`${x.name} · ${szName(x.size, lang)} × ${x.qty}`} />)}</div><small className="codl">{t('cod')}</small></article>) : <p className="empty">{t('noOrders')}</p>}
          {!!quotes.length && <><h2 style={{ marginTop: 28 }}>{t('myQuotes')}</h2>{quotes.map(q => <div className="citem qc" key={q.id}><Img src={q.shot} /><div><b>{t('yourDesign')} #{num(q.no)}</b><small><span className={`st ${q.status}`}>{quoteLabel(t, q.status)}</span>{q.price ? ' ' + money(q.price) : ''}</small>{q.adminNote && <small style={{ display: 'block' }}>{q.adminNote}</small>}</div>{q.status === 'sent' && <button className="btn solid" style={{ minHeight: 40, padding: '0 14px', fontSize: 13 }} onClick={async () => { await accept(q); load(); }}>{t('accept')}</button>}</div>)}</>}
        </div>
        <div className="accol"><h2>{t('notes')}</h2><div className="nbox"><NoteList list={notes.slice(0, 10)} /></div>
          <h2 style={{ marginTop: 28 }}>{t('profile')}</h2>
          <form className="fgrid" onSubmit={async e => { e.preventDefault(); await store.updateMe(Object.fromEntries(new FormData(e.currentTarget))); await refreshUser(); toast(t('saved')); }}>
            <label className="fld"><span>{t('nameL')}</span><input name="name" defaultValue={user.name} /></label>
            <label className="fld"><span>{t('cityL')}</span><input name="city" defaultValue={user.city} /></label>
            <label className="fld"><span>{t('addrL')}</span><input name="address" defaultValue={user.address} /></label>
            <button className="btn ghost ln" type="submit">{t('saveProfile')}</button>
          </form></div>
      </div>
    </div></main>
  );
}
