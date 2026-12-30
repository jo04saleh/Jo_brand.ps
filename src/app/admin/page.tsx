'use client';
import { useEffect, useState } from 'react';
import { nameOf, useApp } from '@/components/App';
import { AuthBox } from '@/components/Auth';
import { Img, NoteList, orderLabel, quoteLabel, szName } from '@/components/ui';
import { KINDS, TECHS, ORDER_STEPS } from '@/lib/catalog';
import { GARMENT_KEYS } from '@/lib/rules';
import { DEMO, store } from '@/lib/store';
import type { Design, GarmentConfig, Note, Order, Quote, Settings } from '@/lib/types';

type Tab = 'quotes' | 'orders' | 'designs' | 'garments' | 'settings' | 'notes';
const stCls = (s: string) => (s === 'new' ? 'wait' : s === 'cancel' ? 'chg' : s === 'done' ? 'ok' : 'sent');

export default function Admin() {
  const { t, user } = useApp();
  const [tab, setTab] = useState<Tab>('quotes');
  const [quotes, setQuotes] = useState<Quote[]>([]), [orders, setOrders] = useState<Order[]>([]), [notes, setNotes] = useState<Note[]>([]);
  const isAdmin = user?.role === 'admin';
  const reload = () => { if (!isAdmin) return; store.quotes('all').then(setQuotes); store.orders('all').then(setOrders); store.notes('admin').then(setNotes); };
  useEffect(reload, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!isAdmin) return; const i = setInterval(reload, 20000); return () => clearInterval(i); }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!isAdmin) return <main id="v-admin"><div className="wrap"><div className="authwrap"><h1>{t('adminLogin')}</h1>{user && <p className="empty">{t('notAdmin')}</p>}<AuthBox />{DEMO && <p className="pnote" style={{ textAlign: 'center' }}>{t('adminHint')}</p>}</div></div></main>;
  const tabs: [Tab, string, number?][] = [['quotes', 'aQuotes', quotes.filter(q => q.status === 'wait').length], ['orders', 'aOrders', orders.filter(o => o.status === 'new').length], ['designs', 'aDesigns'], ['garments', 'aGarments'], ['settings', 'aSettings'], ['notes', 'notes', notes.filter(n => !n.read).length]];
  return (
    <main id="v-admin"><div className="wrap">
      <div className="ad-h"><div><h1>{t('nAdmin')}</h1>{DEMO && <p>{t('demoNote')}</p>}</div>
        <div className="atabs">{tabs.map(([k, l, n]) => <button key={k} aria-pressed={tab === k} onClick={() => { setTab(k); if (k === 'notes') store.readNotes('admin').then(reload); }}><span>{t(l)}</span>{n !== undefined && <span className="n">{n}</span>}</button>)}</div></div>
      {tab === 'quotes' && <Quotes list={quotes} reload={reload} />}
      {tab === 'orders' && <Orders list={orders} reload={reload} />}
      {tab === 'designs' && <Designs />}
      {tab === 'garments' && <Garments />}
      {tab === 'settings' && <Delivery />}
      {tab === 'notes' && <div className="nbox" style={{ maxWidth: 640 }}><NoteList list={notes} /></div>}
    </div></main>
  );
}

function Quotes({ list, reload }: { list: Quote[]; reload(): void }) {
  const { t, num, money, toast } = useApp();
  const [sel, setSel] = useState<string | null>(null), [price, setPrice] = useState(''), [note, setNote] = useState('');
  const q = list.find(x => x.id === sel);
  useEffect(() => { setPrice(q?.price ? String(q.price) : ''); setNote(q?.adminNote || ''); }, [sel]); // eslint-disable-line react-hooks/exhaustive-deps
  const part = (p: string) => (p === 'back' ? t('back2') : t('front'));
  return <section><div className="qwrap">
    <div className="qlist">{list.length ? list.map(x => <button key={x.id} className={`qrow ${x.id === sel ? 'on' : ''}`} onClick={() => setSel(x.id)}><Img src={x.shot} /><span><b>#{num(x.no)} · {x.name}{x.sample && <small> ({t('sampleQ')})</small>}</b><small>{t(x.garment)} · {t(x.method)} · {(x.parts || []).map(part).join('، ')} · {x.date}</small></span><span className={`st ${x.status}`}>{quoteLabel(t, x.status)}</span></button>) : <p className="empty">{t('noQuotes')}</p>}</div>
    <div>{!q ? <p className="empty">{t('pickQuote')}</p> : <div className="qdet">
      <div className="shots"><Img src={q.shot} />{q.shotB && <Img src={q.shotB} />}</div>
      <dl>
        <div><dt>{t('customer')}</dt><dd>{q.name} · <span dir="ltr">{q.phone}</span></dd></div>
        <div><dt>{t('garment')}</dt><dd>{t(q.garment)} · {t(q.method)}</dd></div>
        <div><dt>{t('colorL')}</dt><dd><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', verticalAlign: -2, border: '1px solid var(--line)', background: q.color }} /> <span dir="ltr">{q.color}</span></dd></div>
        <div><dt>{t('partsUsed')}</dt><dd>{(q.parts || []).map(part).join('، ')}</dd></div>
        <div><dt>{t('elements')}</dt><dd>{num(q.elements)}{q.lowRes && <> · <span className="st chg">{t('lowImg')}</span></>}</dd></div>
        <div><dt>{t('qtyL')}</dt><dd>{Object.entries(q.sizes || {}).filter(([, v]) => v).map(([k, v]) => `${k} × ${num(v)}`).join('، ') || '-'}</dd></div>
        <div style={{ gridColumn: '1/-1' }}><dt>{t('notes')}</dt><dd>{q.notes || '-'}</dd></div>
      </dl>
      <div className="prow"><label className="fld"><span>{t('setPrice')}</span><input type="number" min={1} inputMode="numeric" value={price} onChange={e => setPrice(e.target.value)} /></label><label className="fld" style={{ flex: '2 1 220px' }}><span>{t('adminNote')}</span><input value={note} onChange={e => setNote(e.target.value)} /></label></div>
      <div className="prow"><button className="btn dk" onClick={async () => { if (!+price) return; await store.priceQuote(q.id, +price, note); toast(t('priceSent')); reload(); }}>{t('sendPrice')}</button><button className="btn ghost ln" onClick={async () => { await store.askChange(q.id, note); toast(t('changeAsked')); reload(); }}>{t('askChange')}</button><span className={`st ${q.status}`}>{quoteLabel(t, q.status)}</span>{q.price ? <span>{money(q.price)}</span> : null}</div>
    </div>}</div>
  </div></section>;
}

function Orders({ list, reload }: { list: Order[]; reload(): void }) {
  const { t, lang, num, money, toast } = useApp();
  const [sel, setSel] = useState<string | null>(null), o = list.find(x => x.id === sel);
  return <section><div className="qwrap">
    <div className="qlist">{list.length ? list.map(x => <button key={x.id} className={`qrow ${x.id === sel ? 'on' : ''}`} onClick={() => setSel(x.id)}><Img src={x.items[0]?.img || ''} /><span><b>#{num(x.no)} · {x.name}</b><small>{num(x.items.reduce((s, i) => s + i.qty, 0))} {t('pieces')} · {money(x.total)} · {x.city}</small></span><span className={`st ${stCls(x.status)}`}>{orderLabel(t, x.status)}</span></button>) : <p className="empty">{t('noOrdersA')}</p>}</div>
    <div>{!o ? <p className="empty">{t('pickOrder')}</p> : <div className="qdet">
      <dl><div><dt>{t('customer')}</dt><dd>{o.name} · <span dir="ltr">{o.phone}</span></dd></div><div><dt>{t('payment')}</dt><dd>{t('cod')}</dd></div>
        <div style={{ gridColumn: '1/-1' }}><dt>{t('address')}</dt><dd>{o.region} · {o.city} · {o.address}{o.notes ? ' · ' + o.notes : ''}</dd></div></dl>
      <div className="cols">{o.items.map((x, i) => <div className="citem" key={i}><Img src={x.img} /><div><b>{x.name}</b><small>{szName(x.size, lang)} · {num(x.qty)} × {money(x.price)}</small></div><b>{money(x.qty * x.price)}</b></div>)}</div>
      <dl className="tots"><div><dt>{t('sub')}</dt><dd>{money(o.subtotal)}</dd></div><div><dt>{t('fee')}</dt><dd>{o.fee ? money(o.fee) : t('free')}</dd></div><div className="g"><dt>{t('grand')}</dt><dd>{money(o.total)}</dd></div></dl>
      <div><span className="lb2">{t('changeStatus')}</span><div className="stbtns">{[...ORDER_STEPS, 'cancel' as const].map(s => <button key={s} aria-pressed={o.status === s} onClick={async () => { await store.setOrderStatus(o.id, s); toast(orderLabel(t, s)); reload(); }}>{orderLabel(t, s)}</button>)}</div></div>
    </div>}</div>
  </div></section>;
}

function Designs() {
  const { t, lang, toast } = useApp();
  const [list, setList] = useState<Design[]>([]), [img, setImg] = useState<string | null>(null), [prices, setPrices] = useState<Record<string, string>>({});
  const load = () => store.designs(true).then(setList);
  useEffect(() => { load(); }, []);
  const pick = (f?: File) => { if (!f) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const w = Math.min(1000, im.width), c = document.createElement('canvas'); c.width = w; c.height = Math.round(im.height * w / im.width); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); setImg(c.toDataURL('image/jpeg', 0.85)); }; im.src = rd.result as string; }; rd.readAsDataURL(f); };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (!img) { toast(t('upT')); return; }
    const F = e.currentTarget, d = new FormData(F), sizes = d.getAll('sizes') as string[];
    await store.saveDesign({ img, ar: String(d.get('ar')).trim(), en: String(d.get('en')).trim(), kind: d.get('kind') as Design['kind'], tech: d.get('tech') as Design['tech'], price: +String(d.get('price')), dar: String(d.get('dar')).trim(), sizes: sizes.length ? sizes : ['One'] });
    F.reset(); setImg(null); toast(t('published')); load();
  };
  return <section>
    <form className="addform" onSubmit={submit}>
      <label className="up">{img ? <Img src={img} /> : <><b>{t('upT')}</b><span>{t('upS')}</span></>}<input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></label>
      <div className="fs"><h2 style={{ fontSize: 24, color: 'var(--deep)' }}>{t('addH')}</h2>
        <div className="prow"><label className="fld"><span>{t('fNameAr')}</span><input name="ar" required /></label><label className="fld"><span>{t('fNameEn')}</span><input name="en" dir="ltr" /></label></div>
        <div className="prow"><label className="fld"><span>{t('fKind')}</span><select name="kind">{KINDS.map(k => <option key={k} value={k}>{t(k)}</option>)}</select></label><label className="fld"><span>{t('fTech')}</span><select name="tech">{TECHS.map(k => <option key={k} value={k}>{t(k)}</option>)}</select></label><label className="fld"><span>{t('fPrice')}</span><input name="price" type="number" min={1} required inputMode="numeric" /></label></div>
        <div className="fld"><span>{t('fSizes')}</span><div className="chk">{['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One'].map(z => <label key={z}><input type="checkbox" name="sizes" value={z} defaultChecked={['S', 'M', 'L', 'XL'].includes(z)} />{szName(z, lang)}</label>)}</div></div>
        <label className="fld"><span>{t('fDesc')}</span><textarea name="dar" /></label>
        <button className="btn dk" type="submit">{t('publish')}</button>
      </div>
    </form>
    <div className="dgrid">{list.map(d => <div className="dcard" key={d.id}><Img src={d.img} style={d.hidden ? { opacity: 0.4 } : undefined} /><div className="b"><b>{nameOf(d, lang)}</b><small>{t(d.kind)} · {t(d.tech)}{d.hidden ? ' · ' + t('hidden') : ''}</small>
      <div className="pr"><input type="number" min={1} value={prices[d.id] ?? d.price} onChange={e => setPrices({ ...prices, [d.id]: e.target.value })} aria-label={t('setPrice')} /><button className="btn ghost ln" style={{ minHeight: 40, padding: '0 12px' }} onClick={async () => { const v = +(prices[d.id] ?? d.price); if (!v) return; await store.saveDesign({ id: d.id, price: v }); toast(t('priceSaved')); load(); }}>{t('savePrice')}</button></div>
      <button className="btn ghost ln" style={{ minHeight: 40 }} onClick={async () => { await store.saveDesign({ id: d.id, hidden: !d.hidden }); load(); }}>{d.hidden ? t('show') : t('hide')}</button></div></div>)}</div>
  </section>;
}

function Garments() {
  const { t, lang, toast } = useApp();
  const [c, setC] = useState<GarmentConfig | null>(null), [nc, setNc] = useState<Record<string, [string, string]>>({});
  useEffect(() => { store.garments().then(setC); }, []);
  if (!c) return null;
  const upd = (k: keyof GarmentConfig, p: Partial<GarmentConfig[keyof GarmentConfig]>) => setC({ ...c, [k]: { ...c[k], ...p } });
  const save = async () => { if (!Object.values(c).some(g => g.on)) { toast(t('minOne')); return; } await store.saveGarments(c); toast(t('gSaved')); };
  return <section>
    <div className="gedit">{GARMENT_KEYS.map(k => { const g = c[k], add = nc[k] || ['#888888', '']; return <article className="gcard" key={k}>
      <div className="gtop"><Img src={`/img/${k}-front-shade.jpg`} /><div className="fgrid"><label className="tg2"><input type="checkbox" checked={g.on} onChange={e => upd(k, { on: e.target.checked })} /><span>{t('gOn')}</span></label><label className="fld"><span>{t('gNameAr')}</span><input value={g.ar} onChange={e => upd(k, { ar: e.target.value })} /></label><label className="fld"><span>{t('gNameEn')}</span><input dir="ltr" value={g.en} onChange={e => upd(k, { en: e.target.value })} /></label></div></div>
      <span className="lb2">{t('gColors')}</span>
      <div className="gcols">{g.colors.map((x, i) => <span className="gchip" key={x[0] + i}><i style={{ background: x[0] }} />{lang === 'ar' ? x[1] : x[2] || x[1]}<button type="button" aria-label={t('remove')} onClick={() => g.colors.length > 1 && upd(k, { colors: g.colors.filter((_, j) => j !== i) })}>×</button></span>)}</div>
      <div className="addc"><input type="color" value={add[0]} onChange={e => setNc({ ...nc, [k]: [e.target.value, add[1]] })} /><input data-nca="" placeholder={t('colorNameAr')} value={add[1]} onChange={e => setNc({ ...nc, [k]: [add[0], e.target.value] })} /><button type="button" className="btn ghost ln" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => { const hex = add[0].toUpperCase(), n = add[1].trim() || hex; upd(k, { colors: [...g.colors, [hex, n, n]] }); setNc({ ...nc, [k]: ['#888888', ''] }); }}>{t('addColor')}</button></div>
    </article>; })}</div>
    <button className="btn dk" style={{ marginTop: 18 }} onClick={save}>{t('saveG')}</button>
  </section>;
}

function Delivery() {
  const { t, toast } = useApp();
  const [s, setS] = useState<Settings | null>(null);
  useEffect(() => { store.settings().then(setS); }, []);
  if (!s) return null;
  const set = (i: number, k: number, v: string) => { const r = s.regions.map(x => [...x] as Settings['regions'][number]); (r[i] as unknown[])[k] = k === 2 ? +v || 0 : v; setS({ ...s, regions: r }); };
  return <section><div className="sbox"><h2 style={{ fontSize: 22, color: 'var(--deep)' }}>{t('regions')}</h2>
    {s.regions.map((r, i) => <div className="prow reg" key={i}><label className="fld"><span>{t('regionName')}</span><input value={r[0]} onChange={e => set(i, 0, e.target.value)} /></label><label className="fld"><span>English</span><input dir="ltr" value={r[1]} onChange={e => set(i, 1, e.target.value)} /></label><label className="fld" style={{ flex: '0 1 120px' }}><span>{t('feeL')}</span><input type="number" min={0} value={r[2]} onChange={e => set(i, 2, e.target.value)} /></label><button className="btn ghost ln" style={{ minHeight: 46 }} onClick={() => setS({ ...s, regions: s.regions.filter((_, j) => j !== i) })}>{t('remove')}</button></div>)}
    <div className="prow"><button className="btn ghost ln" onClick={() => setS({ ...s, regions: [...s.regions, ['', '', 0]] })}>{t('addRegion')}</button><label className="fld" style={{ flex: '0 1 220px' }}><span>{t('freeOver')}</span><input type="number" min={0} value={s.freeOver || ''} onChange={e => setS({ ...s, freeOver: +e.target.value || 0 })} /></label></div>
    <button className="btn dk" style={{ alignSelf: 'flex-start' }} onClick={async () => { await store.saveSettings({ ...s, regions: s.regions.filter(r => r[0]) }); toast(t('sSaved')); }}>{t('saveS')}</button>
  </div></section>;
}
