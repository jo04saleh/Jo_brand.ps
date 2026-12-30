'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { fmt, useApp } from '@/components/App';
import { ICONS } from '@/components/ui';

function Thanks() {
  const { t, num } = useApp(), no = useSearchParams().get('no') || '';
  return <main id="v-thanks"><div className="wrap"><div id="thBox">
    <div className="tick"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg></div>
    <h1>{t('thanksH')}</h1><p>{fmt(t('thanksP'), { n: num(no) })}</p>
    <p className="codtag"><svg viewBox="0 0 24 24">{ICONS.cash}</svg>{t('cod')}</p>
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}><Link className="btn solid" href="/account">{t('toAcct')}</Link><Link className="btn ghost" href="/designs" style={{ color: 'var(--teal-d)' }}>{t('ctaShop')}</Link></div>
  </div></div></main>;
}
export default function Page() { return <Suspense><Thanks /></Suspense>; }
