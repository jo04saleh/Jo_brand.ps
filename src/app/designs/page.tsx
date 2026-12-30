'use client';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/App';
import { ProductCard } from '@/components/Cards';
import { store } from '@/lib/store';
import type { Design } from '@/lib/types';

const FILTERS = ['all', 'print', 'emb', 'medical'] as const;
const match = (d: Design, f: string) => f === 'all' || (f === 'medical' ? ['scrub', 'coat'].includes(d.kind) : d.tech === f);

export default function Catalog() {
  const { t, num } = useApp();
  const [all, setAll] = useState<Design[]>([]), [filter, setFilter] = useState('all'), [sort, setSort] = useState('new');
  useEffect(() => { store.designs().then(setAll); }, []);
  const list = useMemo(() => { const l = all.filter(d => match(d, filter)); if (sort === 'low') l.sort((a, b) => a.price - b.price); if (sort === 'high') l.sort((a, b) => b.price - a.price); return l; }, [all, filter, sort]);
  return (
    <main id="v-collection">
      <div className="wrap chead"><h1>{t('cTitle')}</h1><p>{t('cSub')}</p></div>
      <div className="cbar"><div className="wrap">
        <div className="chips">{FILTERS.map(f => <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{t(f)} <small style={{ opacity: 0.6 }}>{num(all.filter(d => match(d, f)).length)}</small></button>)}</div>
        <label className="sort"><span>{t('sortL')}</span><select value={sort} onChange={e => setSort(e.target.value)}>{[['new', 'sNew'], ['low', 'sLow'], ['high', 'sHigh']].map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}</select></label>
      </div></div>
      <div className="wrap"><div className="cgrid">{list.map((d, i) => <ProductCard key={d.id + filter + sort} d={d} i={i} />)}</div></div>
    </main>
  );
}
