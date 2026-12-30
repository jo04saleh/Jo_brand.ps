'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { store } from '@/lib/store';
import { useApp } from './App';
import { ICONS, Img, NoteList } from './ui';

export function Nav() {
  const { t, lang, setLang, user, cart, setCartOpen, bump, notes, refreshNotes } = useApp();
  const path = usePathname(), router = useRouter();
  const [solid, setSolid] = useState(false), [menu, setMenu] = useState(false), [bell, setBell] = useState(false), [narrow, setNarrow] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);
  useEffect(() => { const f = () => { setSolid(scrollY > 10); setNarrow(innerWidth < 560); }; f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { removeEventListener('scroll', f); removeEventListener('resize', f); }; }, []);
  useEffect(() => { setMenu(false); setBell(false); }, [path]);
  useEffect(() => { const b = badge.current; if (!b || !bump) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }, [bump]);
  useEffect(() => { if (!bell) return; const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('#notePanel,#bellBtn')) setBell(false); }; document.addEventListener('click', close); return () => document.removeEventListener('click', close); }, [bell]);
  if (path?.startsWith('/studio')) return null;
  const n = cart.reduce((s, x) => s + x.qty, 0), unread = notes.filter(x => !x.read).length;
  const cur = (h: string) => (path === h || (h === '/designs' && path?.startsWith('/design')) ? 'page' : undefined);
  const links = [['/designs', 'nCollection'], ['/studio', 'nStudio'], ['/#how', 'nHow'], ...(user?.role === 'admin' ? [['/admin', 'nAdmin']] : [])];
  return (
    <header className={`nav ${solid ? 'solid' : ''}`} id="nav">
      <div className="wrap">
        <nav className={`links ${menu ? 'open' : ''}`} id="links">{links.map(([h, k]) => <Link key={h} href={h} aria-current={cur(h)}>{t(k)}</Link>)}</nav>
        <Link className="brand" href="/" aria-label="Jo Brand"><Img src="/img/logo.png" alt="Jo brand" width={350} height={390} /></Link>
        <div className="tools">
          <button className="lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{narrow ? (lang === 'ar' ? 'EN' : 'ع') : lang === 'ar' ? 'English' : 'العربية'}</button>
          <Link className="acct" href="/account" aria-label={t('acct')}><svg viewBox="0 0 24 24">{ICONS.user}</svg><span>{user ? user.name.split(' ')[0] : t('login')}</span></Link>
          <button className="ico" id="bellBtn" aria-label={t('notes')} onClick={() => setBell(b => !b)}><svg viewBox="0 0 24 24">{ICONS.bell}</svg><span className={`badge ${unread ? 'on' : ''}`}>{unread}</span></button>
          {bell && <div className="npanel" id="notePanel">
            <div className="nhead"><b>{t('notes')}</b>{user && <button onClick={async () => { await store.readNotes('mine'); refreshNotes(); }}>{t('markRead')}</button>}</div>
            {user ? <NoteList list={notes} onPick={() => setBell(false)} /> : <><p className="nempty">{t('loginToSee')}</p><button className="btn solid" style={{ minHeight: 42 }} onClick={() => router.push('/account')}>{t('login')}</button></>}
          </div>}
          <button className="ico" aria-label={t('cart')} onClick={() => setCartOpen(true)}><svg viewBox="0 0 24 24">{ICONS.bag}</svg><span ref={badge} className={`badge ${n ? 'on' : ''}`}>{n}</span></button>
          <button className="ico burger" aria-label="menu" onClick={() => setMenu(m => !m)}><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" /></svg></button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t, user } = useApp(), path = usePathname();
  if (path?.startsWith('/studio')) return null;
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="grid">
          <div><Img className="lg" src="/img/logo-cream.png" alt="Jo brand" /><p>{t('fP')}</p></div>
          <div><h3>{t('fShop')}</h3><ul><li><Link href="/designs">{t('nCollection')}</Link></li><li><Link href="/studio">{t('nStudio')}</Link></li></ul></div>
          <div><h3>{t('fHelp')}</h3><ul><li><Link href="/#how">{t('nHow')}</Link></li><li><Link href="/account">{t('acct')}</Link></li>{user?.role === 'admin' && <li><Link href="/admin">{t('nAdmin')}</Link></li>}</ul></div>
        </div>
        <small>© Jo Brand</small>
      </div>
    </footer>
  );
}
