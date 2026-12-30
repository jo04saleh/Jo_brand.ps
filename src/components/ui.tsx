'use client';
import Link from 'next/link';
import { asset } from '@/lib/store';
import type { Note, Order } from '@/lib/types';
import { ORDER_STEPS } from '@/lib/catalog';
import { fmt, useApp } from './App';

export const Img = (p: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) => <img {...p} src={asset(p.src)} alt={p.alt ?? ''} />;

export const Ico = ({ d, children }: { d?: string; children?: React.ReactNode }) => <svg viewBox="0 0 24 24">{d ? <path d={d} /> : children}</svg>;
export const ICONS = {
  bag: <><path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  cash: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /></>,
};

export const orderLabel = (t: (k: string) => string, s: string) => t(({ new: 'oNew', prep: 'oPrep', ship: 'oShip', done: 'oDone', cancel: 'oCancel' } as Record<string, string>)[s]);
export const quoteLabel = (t: (k: string) => string, s: string) => t(({ wait: 'qWait', sent: 'qSent', ok: 'qOk', chg: 'qChg' } as Record<string, string>)[s]);

export function useNoteText() {
  const { t, num, money } = useApp();
  return (n: Note) => {
    const p = n.params as Record<string, string | number>, no = num(p.n);
    switch (n.kind) {
      case 'placed': return [fmt(t('nPlaced'), { n: no }), t('nPlacedB')];
      case 'orderNew': return [fmt(t('nOrderNew'), { n: no }), fmt(t('nOrderNewB'), { name: p.name, total: money(+p.total) })];
      case 'quoteNew': return [fmt(t('nQuoteNew'), { n: no }), fmt(t('nQuoteNewB'), { name: p.name, g: t(String(p.g)) })];
      case 'price': return [fmt(t('nPrice'), { n: no }), fmt(t('nPriceB'), { p: money(+p.p) })];
      case 'chg': return [fmt(t('nChg'), { n: no }), String(p.note || '')];
      case 'status': return [fmt(t('nStatus'), { n: no, s: orderLabel(t, String(p.s)) }), ''];
    }
  };
}
export function Ago({ iso }: { iso: string }) {
  const { lang } = useApp();
  const s = (Date.now() - new Date(iso).getTime()) / 1000, r = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  return <small>{s < 60 ? r.format(0, 'second') : s < 3600 ? r.format(-Math.round(s / 60), 'minute') : s < 86400 ? r.format(-Math.round(s / 3600), 'hour') : r.format(-Math.round(s / 86400), 'day')}</small>;
}
export function NoteList({ list, onPick }: { list: Note[]; onPick?: () => void }) {
  const { t } = useApp(), text = useNoteText();
  if (!list.length) return <p className="nempty">{t('noNotes')}</p>;
  return <>{list.map(n => { const [a, b] = text(n) || ['', '']; return <Link key={n.id} className={`nrow ${n.read ? '' : 'un'}`} href={n.link || '/account'} onClick={onPick}><b>{a}</b>{b && <span>{b}</span>}<Ago iso={n.date} /></Link>; })}</>;
}

export function Timeline({ o }: { o: Order }) {
  const { t } = useApp();
  if (o.status === 'cancel') return <p><span className="st chg">{t('oCancel')}</span></p>;
  const k = ORDER_STEPS.indexOf(o.status as (typeof ORDER_STEPS)[number]);
  return <ol className="tl">{ORDER_STEPS.map((s, i) => <li key={s} className={i <= k ? 'on' : ''}><i /><span>{orderLabel(t, s)}</span></li>)}</ol>;
}

export const szName = (z: string, lang: string) => (z === 'One' ? (lang === 'ar' ? 'مقاس واحد' : 'One size') : z);
