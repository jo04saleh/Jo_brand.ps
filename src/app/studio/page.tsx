'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useApp } from '@/components/App';
import { Img } from '@/components/ui';
import { store } from '@/lib/store';
import type { GarmentConfig, Quote } from '@/lib/types';

/** The studio canvas is an imperative engine (fabric.js); this page gives it its DOM and a bridge to the app. */
export default function Studio() {
  const app = useApp(), { t, lang, setLang } = app;
  const ref = useRef(app); ref.current = app;
  const hooks = useRef<(() => void)[]>([]), started = useRef(false);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  useEffect(() => { hooks.current.forEach(f => f()); }, [lang]);
  useEffect(() => {
    if (started.current) return; started.current = true;
    (async () => {
      let cfg: GarmentConfig = await store.garments();
      const api = {
        get lang() { return ref.current.lang; },
        T: (k: string) => ref.current.t(k),
        toast: (m: string) => ref.current.toast(m),
        num: (n: number) => ref.current.num(n),
        money: (n: number) => ref.current.money(n),
        gcfg: () => cfg,
        onGarments: (f: () => void) => { store.garments().then(c => { cfg = c; f(); }); },
        onLang: (f: () => void) => hooks.current.push(f),
        me: () => ref.current.user,
        register: async (d: { name: string; phone: string; pass: string }) => { await store.register(d); await ref.current.refreshUser(); },
        login: async (d: { phone: string; pass: string }) => { await store.login(d); await ref.current.refreshUser(); },
        saveQuote: (q: Omit<Quote, 'id' | 'no' | 'status' | 'date'>) => store.createQuote(q),
        openCart: () => ref.current.setCartOpen(true),
      };
      const m = await import('@/studio/engine.js');
      await m.init(api);
    })().catch(e => { const el = document.querySelector('#stLoading span'); if (el) el.textContent = String(e?.message || e); });
  }, []);
  return (
    <div id="v-studio">
      <header className="st-top">
        <div className="l">
          <Link className="sbtn" href="/" aria-label={t('back')}><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg><span>{t('back')}</span></Link>
          <Img src="/img/logo.png" alt="Jo brand" />
          <div className="ttl"><b>{t('nStudio')}</b><span>{t('stSub')}</span></div>
        </div>
        <div className="r">
          <button className="sbtn" id="undoBtn" aria-label="undo" disabled><svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5" /><path d="M4 12h11a5 5 0 0 1 0 10h-2" /></svg></button>
          <button className="sbtn" id="redoBtn" aria-label="redo" disabled><svg viewBox="0 0 24 24"><path d="M15 7l5 5-5 5" /><path d="M20 12H9a5 5 0 0 0 0 10h2" /></svg></button>
          <button className="sbtn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'عربي'}</button>
          <button className="sbtn" id="prevBtn"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg><span className="lg">{t('preview')}</span></button>
          <button className="sbtn primary" id="quoteBtn"><span className="lg">{t('quote')}</span><span className="sh">{t('quoteS')}</span></button>
        </div>
      </header>
      <div className="st-body">
        <nav className="rail2" id="rail2" />
        <aside className="panel off" id="panel" />
        <div className="stage" id="stage">
          <div className="loading" id="stLoading"><Img src="/img/tail.png" /><span>{t('loading')}</span></div>
          <div className="views" id="views"><button data-view="front" aria-pressed="true">{t('vFront')}</button><button data-view="back" aria-pressed="false">{t('vBack')}</button></div>
          <p className="hint">{t('every')}</p>
          <div className="tee" id="tee" dir="ltr"><canvas id="fab" /></div>
          <div className="zoomc"><button id="zIn" aria-label="zoom in">+</button><button id="zOut" aria-label="zoom out">−</button></div>
          <div className="mini" id="mini" hidden />
        </div>
      </div>
      <dialog className="dlg" id="qd"><div id="qdIn" style={{ padding: 'clamp(22px,4vw,36px)', display: 'flex', flexDirection: 'column', gap: 16 }} /></dialog>
      <dialog className="dlg" id="dpiDlg" style={{ width: 'min(460px,calc(100% - 24px))' }}><div id="dpiIn" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }} /></dialog>
      <div className="preview" id="preview" hidden />
    </div>
  );
}
