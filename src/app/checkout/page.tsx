'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/App';
import { AuthBox } from '@/components/Auth';
import { ICONS, Img, szName } from '@/components/ui';
import { store } from '@/lib/store';
import { deliveryFee, subtotalOf } from '@/lib/rules';
import type { Settings } from '@/lib/types';

export default function Checkout() {
  const { t, lang, num, money, cart, user, refreshUser, clearCart, toast, refreshNotes } = useApp();
  const [s, setS] = useState<Settings | null>(null), [region, setRegion] = useState(0), [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null), router = useRouter();
  useEffect(() => { store.settings().then(setS); }, []);
  useEffect(() => { if (user?.region !== undefined) setRegion(user.region); }, [user]);
  if (!cart.length) return <main id="v-checkout"><div className="wrap"><div className="cohead"><h1>{t('coTitle')}</h1></div><p className="empty">{t('coEmpty')} <Link href="/designs">{t('ctaShop')}</Link></p></div></main>;
  const subtotal = subtotalOf(cart), fee = s ? deliveryFee(s, region, subtotal) : 0, dis = !user;
  const place = async () => {
    const F = form.current; if (!F || !F.reportValidity()) return;
    const d = Object.fromEntries(new FormData(F)) as Record<string, string>;
    setBusy(true);
    try { const o = await store.placeOrder({ name: d.name, phone: d.phone, city: d.city, address: d.address, region: +d.region, notes: d.notes, items: cart }); clearCart(); refreshUser(); refreshNotes(); router.push(`/thanks?no=${o.no}`); }
    catch (e) { toast(t((e as Error).message) || 'error'); } finally { setBusy(false); }
  };
  return (
    <main id="v-checkout"><div className="wrap"><div className="cohead"><h1>{t('coTitle')}</h1></div><div className="cogrid">
      <div className="costeps">
        <section className="costep"><h2><span className="n">١</span>{t('coAcct')}</h2>
          {user ? <p className="who">{t('hello')} <b>{user.name}</b> · <span dir="ltr">{user.phone}</span> <button className="lnk" onClick={async () => { await store.logout(); refreshUser(); }}>{t('logout')}</button></p> : <AuthBox />}</section>
        <section className={`costep ${dis ? 'dim' : ''}`}><h2><span className="n">٢</span>{t('coAddr')}</h2>
          <form ref={form} className="fgrid two" key={user?.id || 'anon'} onSubmit={e => e.preventDefault()}>
            <label className="fld"><span>{t('nameL')}</span><input name="name" defaultValue={user?.name} required disabled={dis} /></label>
            <label className="fld"><span>{t('phoneL')}</span><input name="phone" dir="ltr" defaultValue={user?.phone} required disabled={dis} /></label>
            <label className="fld"><span>{t('regionL')}</span><select name="region" value={region} onChange={e => setRegion(+e.target.value)} disabled={dis}>{s?.regions.map((r, i) => <option key={i} value={i}>{lang === 'ar' ? r[0] : r[1] || r[0]} · {r[2] ? money(r[2]) : t('free')}</option>)}</select></label>
            <label className="fld"><span>{t('cityL')}</span><input name="city" defaultValue={user?.city} required disabled={dis} /></label>
            <label className="fld full"><span>{t('addrL')}</span><input name="address" defaultValue={user?.address} required disabled={dis} /></label>
            <label className="fld full"><span>{t('notesL')}</span><textarea name="notes" disabled={dis} /></label>
          </form></section>
        <section className={`costep ${dis ? 'dim' : ''}`}><h2><span className="n">٣</span>{t('coPay')}</h2>
          <label className="codcard"><input type="radio" checked readOnly /><span className="cash" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS.cash}</svg></span><span><b>{t('cod')}</b><small>{t('codP')}</small></span></label></section>
      </div>
      <aside className="cosum"><h2>{t('cart')}</h2>
        <div className="cols">{cart.map(x => <div className="citem" key={x.key}><Img src={x.img || ''} /><div><b>{x.name}</b><small>{szName(x.size, lang)} · {num(x.qty)} × {money(x.price)}</small></div><b className="tn">{money(x.qty * x.price)}</b></div>)}</div>
        <dl className="tots"><div><dt>{t('sub')}</dt><dd>{money(subtotal)}</dd></div><div><dt>{t('fee')}</dt><dd>{fee ? money(fee) : t('free')}</dd></div><div className="g"><dt>{t('grand')}</dt><dd>{money(subtotal + fee)}</dd></div></dl>
        <p className="codtag"><svg viewBox="0 0 24 24">{ICONS.cash}</svg>{t('cod')}</p>
        <button className="btn solid" disabled={dis || busy} onClick={place}>{t('place')}</button>
      </aside>
    </div></div></main>
  );
}
