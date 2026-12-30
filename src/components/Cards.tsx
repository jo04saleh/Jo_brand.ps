'use client';
import Link from 'next/link';
import type { Design } from '@/lib/types';
import { nameOf, useApp } from './App';
import { Img } from './ui';

export const designHref = (id: string) => `/design?id=${encodeURIComponent(id)}`;
export function RailCard({ d }: { d: Design }) {
  const { t, lang, money } = useApp();
  return <Link className="rcard" href={designHref(d.id)}><span className="ph"><Img src={d.img} alt={nameOf(d, lang)} loading="lazy" /><span className="tk">{t(d.tech)}</span></span><span className="meta"><b>{nameOf(d, lang)}</b><span>{money(d.price)}</span></span></Link>;
}
export function ProductCard({ d, i }: { d: Design; i: number }) {
  const { t, lang, money } = useApp(), f = d.focus || '50% 45%';
  return <article className="pcard" style={{ ['--i' as string]: i }}><Link href={designHref(d.id)} style={{ display: 'contents', color: 'inherit', textDecoration: 'none' }}>
    <span className="ph"><Img src={d.img} alt={nameOf(d, lang)} loading="lazy" /><span className="zoom"><Img src={d.img} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: f, transformOrigin: f }} /></span><span className="tk">{t(d.tech)}</span>{d.isNew && <span className="newb">{t('newL')}</span>}</span>
    <span className="meta"><b>{nameOf(d, lang)}</b><span>{money(d.price)}</span></span><small>{t(d.kind)}</small></Link></article>;
}
