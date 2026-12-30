'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/App';
import { RailCard } from '@/components/Cards';
import { Img } from '@/components/ui';
import { store } from '@/lib/store';
import type { Design } from '@/lib/types';

export default function Home() {
  const { t, lang } = useApp();
  const [list, setList] = useState<Design[]>([]);
  const rail = useRef<HTMLDivElement>(null), thP = useRef<SVGPathElement>(null), paths = useRef<HTMLElement>(null), steps = useRef<HTMLOListElement>(null);
  useEffect(() => { store.designs().then(setList); }, []);
  useEffect(() => {
    // the stitched thread draws itself as the section scrolls in; the pricing steps line fills the same way
    let len = 0;
    const f = () => {
      const p = thP.current, s = paths.current;
      if (p && s) { if (!len) { len = p.getTotalLength(); p.style.strokeDasharray = String(len); } const r = s.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * 0.4))); p.style.strokeDashoffset = String(len * (1 - k)); }
      const st = steps.current; if (st) { const r = st.getBoundingClientRect(); st.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.5))).toFixed(3)); }
    };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  const scroll = (dir: number) => { const r = rail.current; if (r) r.scrollBy({ left: (lang === 'ar' ? -1 : 1) * dir * r.clientWidth * 0.8, behavior: 'smooth' }); };
  return (
    <main id="v-home">
      <section className="hero">
        <div className="wrap grid">
          <div className="copy">
            <Img className="tailmark" src="/img/tail.png" aria-hidden="true" />
            <h1><span className="ln"><span>{t('h1a')}</span></span><span className="ln"><span>{t('h1b')}</span></span></h1>
            <p className="lede">{t('lede')}</p>
            <div className="cta"><Link className="btn solid" href="/designs">{t('ctaShop')}</Link><Link className="btn ghost" href="/studio">{t('ctaStudio')}</Link></div>
            <div className="facts"><div><b>{t('f1')}</b><span>{t('f1s')}</span></div><div><b>{t('f2')}</b><span>{t('f2s')}</span></div></div>
          </div>
          <div style={{ position: 'relative' }}>
            <div className="ph"><Img src="/img/hero.jpg" alt="ملابس جو براند معلّقة في المشغل" fetchPriority="high" /></div>
            <div className="seal"><Img src="/img/logo.png" /><div><b>{t('seal')}</b><span>{t('sealS')}</span></div></div>
          </div>
        </div>
      </section>

      <section className="paths" id="paths" ref={paths}>
        <svg className="thread" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="thm"><path ref={thP} d="M1010 40 C 820 20 760 120 620 90 S 380 10 260 120 S 40 260 -10 230" fill="none" stroke="#fff" strokeWidth="8" /></mask></defs><path d="M1010 40 C 820 20 760 120 620 90 S 380 10 260 120 S 40 260 -10 230" fill="none" stroke="#07A3A8" strokeWidth="1.6" strokeDasharray="9 7" mask="url(#thm)" vectorEffect="non-scaling-stroke" /></svg>
        <div className="wrap grid">
          <Link className="path" href="/designs"><figure><Img src="/img/olive-tee.jpg" alt="" loading="lazy" /></figure><div className="body"><h2>{t('p1h')}</h2><p>{t('p1p')}</p><ul><li>{t('p1a')}</li><li>{t('p1b')}</li><li>{t('p1c')}</li></ul><span className="go">{t('p1go')}</span></div></Link>
          <Link className="path dark" href="/studio"><figure><Img src="/img/embroidery.jpg" alt="" loading="lazy" /></figure><div className="body"><h2>{t('p2h')}</h2><p>{t('p2p')}</p><ul><li>{t('p2a')}</li><li>{t('p2b')}</li><li>{t('p2c')}</li></ul><span className="go">{t('p2go')}</span></div></Link>
        </div>
      </section>

      <section className="strip">
        <Img className="tailbg" src="/img/tail-cream.png" aria-hidden="true" />
        <div className="wrap head">
          <div><h2>{t('sH')}</h2><p>{t('sP')}</p></div>
          <div className="ctl"><Link href="/designs">{t('seeAll')}</Link><button className="ico" aria-label="prev" onClick={() => scroll(-1)}><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button><button className="ico" aria-label="next" onClick={() => scroll(1)}><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button></div>
        </div>
        <div className="rail" ref={rail}>{list.map(d => <RailCard key={d.id} d={d} />)}</div>
      </section>

      <section className="craft">
        <div className="wrap grid">
          <figure><Img src="/img/atelier.jpg" alt="" loading="lazy" /></figure>
          <div><h2>{t('cH')}</h2><p className="lead">{t('cP')}</p>
            <div className="tech"><div><b>{t('t1')}</b><span>{t('t1p')}</span></div><div><b>{t('t3')}</b><span>{t('t3p')}</span></div></div></div>
        </div>
      </section>

      <section className="how" id="how">
        <div className="wrap">
          <h2>{t('hH')}</h2><p className="sub">{t('hP')}</p>
          <ol className="steps" ref={steps}>{[1, 2, 3, 4].map(i => <li key={i}><span className="n">{['١', '٢', '٣', '٤'][i - 1]}</span><b>{t('s' + i)}</b><span>{t('s' + i + 'p')}</span></li>)}</ol>
          <div className="split"><div><b>{t('r1')}</b><span>{t('r1p')}</span></div><div><b>{t('r2')}</b><span>{t('r2p')}</span></div></div>
        </div>
      </section>

      <section className="teams">
        <div className="wrap grid">
          <figure><Img src="/img/scrub.jpg" alt="" loading="lazy" /></figure>
          <figure><Img src="/img/coat.jpg" alt="" loading="lazy" /></figure>
          <div className="txt"><h2>{t('tmH')}</h2><p>{t('tmP')}</p><Link className="btn solid" href="/studio">{t('tmB')}</Link></div>
        </div>
      </section>
    </main>
  );
}
