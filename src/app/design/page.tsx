'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { descOf, nameOf, pair, useApp } from '@/components/App';
import { ProductCard } from '@/components/Cards';
import { Img, szName } from '@/components/ui';
import { SIZE_GUIDE } from '@/lib/catalog';
import { store } from '@/lib/store';
import type { Design } from '@/lib/types';

function Product() {
  const { t, lang, num, money, addToCart } = useApp();
  const id = useSearchParams().get('id') || '';
  const [all, setAll] = useState<Design[] | null>(null), [size, setSize] = useState(''), [qty, setQty] = useState(1), [shot, setShot] = useState(0), [guide, setGuide] = useState(false), [zoom, setZoom] = useState<string | null>(null);
  const sizesRef = useRef<HTMLDivElement>(null), addRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { store.designs().then(setAll); setSize(''); setQty(1); setShot(0); window.scrollTo(0, 0); }, [id]);
  if (!all) return <main id="v-product"><div className="wrap" style={{ minHeight: '70vh' }} /></main>;
  const d = all.find(x => x.id === id);
  if (!d) return <main id="v-product"><div className="wrap"><p className="empty" style={{ margin: '40px 0' }}>{t('notFound')} <Link href="/designs">{t('nCollection')}</Link></p></div></main>;
  const sz = d.sizes.length === 1 ? d.sizes[0] : size, f = d.focus || '50% 45%';
  const rel = all.filter(x => x.id !== d.id).sort((a, b) => Number(b.tech === d.tech) - Number(a.tech === d.tech)).slice(0, 4);
  const add = () => { if (addToCart(d, sz, qty)) addRef.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 300 }); else sizesRef.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); };
  return (
    <main id="v-product">
      <div className="wrap">
        <nav className="crumb"><Link href="/designs">{t('nCollection')}</Link><span aria-hidden="true">/</span><span>{nameOf(d, lang)}</span></nav>
        <div className="pgrid">
          <div className="gal">
            <div className="thumbs">{[0, 1].map(i => <button key={i} aria-pressed={i === shot} onClick={() => setShot(i)} aria-label={i ? 'detail' : 'full'}><Img src={d.img} style={i ? { transform: 'scale(2)', transformOrigin: f } : undefined} /></button>)}</div>
            <div className={`mainph ${zoom ? 'z' : ''}`}
              onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`); }}
              onPointerLeave={() => setZoom(null)}>
              <Img src={d.img} alt={nameOf(d, lang)} style={{ transformOrigin: zoom || f, transform: zoom ? undefined : shot ? 'scale(2)' : undefined }} />
            </div>
          </div>
          <div className="pinfo">
            <div className="kick"><span>{t(d.tech)}</span><span>{t(d.kind)}</span></div>
            <h1>{nameOf(d, lang)}</h1>
            <div className="pr">{money(d.price)} <small>{t('fixed')}</small></div>
            <p className="ds">{descOf(d, lang)}</p>
            <div>
              <div className="lbl"><span>{t('size')}{sz ? ': ' + szName(sz, lang) : ''}</span>{d.sizes.length > 1 && <button onClick={() => setGuide(g => !g)}>{t('guide')}</button>}</div>
              <div className="sizes" ref={sizesRef}>{d.sizes.map(z => <button key={z} aria-pressed={z === sz} onClick={() => setSize(z)}>{szName(z, lang)}</button>)}</div>
              {guide && <div className="sguide"><table><tbody><tr><th>{t('size')}</th><th>{t('chest')} (cm)</th><th>{t('length')} (cm)</th></tr>{SIZE_GUIDE.filter(r => d.sizes.includes(r[0])).map(r => <tr key={r[0]}><td>{r[0]}</td><td>{num(r[1])}</td><td>{num(r[2])}</td></tr>)}</tbody></table></div>}
            </div>
            <div className="buy"><div className="qty"><button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="-">−</button><span>{num(qty)}</span><button onClick={() => setQty(q => q + 1)} aria-label="+">+</button></div><button className="btn solid" ref={addRef} onClick={add}>{t('addCart')} · {money(d.price * qty)}</button></div>
            <dl className="specs">
              <div><dt>{t('method')}</dt><dd>{t(d.tech)}</dd></div>
              <div><dt>{t('placement')}</dt><dd>{pair(d.place, lang) || '-'}</dd></div>
              <div><dt>{t('fabricL')}</dt><dd>{pair(d.fab, lang) || '-'}</dd></div>
              <div><dt>{t('delivery')}</dt><dd>{t('madeToOrder')} {t('deliveryV')}</dd></div>
              <div><dt>{t('care')}</dt><dd>{t('careV')}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <section className="related"><div className="wrap"><h2>{t('related')}</h2><div className="cgrid">{rel.map((x, i) => <ProductCard key={x.id} d={x} i={i} />)}</div></div></section>
    </main>
  );
}
export default function Page() { return <Suspense><Product /></Suspense>; }
