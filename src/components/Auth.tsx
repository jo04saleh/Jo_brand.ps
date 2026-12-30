'use client';
import { useState } from 'react';
import { store } from '@/lib/store';
import { useApp } from './App';

export function AuthBox({ onDone, initial = 'login' }: { onDone?: () => void; initial?: 'login' | 'register' }) {
  const { t, toast, refreshUser, refreshNotes } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>(initial), [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    try { if (tab === 'register') await store.register({ name: d.name, phone: d.phone, pass: d.pass }); else await store.login({ phone: d.phone, pass: d.pass }); await refreshUser(); await refreshNotes(); onDone?.(); }
    catch (err) { toast(t((err as Error).message) || t('badLogin')); } finally { setBusy(false); }
  };
  return <>
    <div className="segs2"><button type="button" aria-pressed={tab === 'login'} onClick={() => setTab('login')}>{t('login')}</button><button type="button" aria-pressed={tab === 'register'} onClick={() => setTab('register')}>{t('register')}</button></div>
    <form className="fgrid" onSubmit={submit} key={tab}>
      {tab === 'register' && <label className="fld"><span>{t('nameL')}</span><input name="name" autoComplete="name" required minLength={2} /></label>}
      <label className="fld"><span>{t('phoneL')}</span><input name="phone" type="tel" dir="ltr" autoComplete="tel" required /></label>
      <label className="fld"><span>{t('passL')}</span><input name="pass" type="password" minLength={4} autoComplete={tab === 'register' ? 'new-password' : 'current-password'} required /></label>
      <button className="btn solid" type="submit" disabled={busy}>{tab === 'register' ? t('doRegister') : t('doLogin')}</button>
    </form>
  </>;
}
