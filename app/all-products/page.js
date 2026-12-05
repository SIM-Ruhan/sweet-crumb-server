'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { CATEGORIES } from '@/lib/config';
import ProductCard, { grid, GridSkeleton } from '@/components/ProductCard';
import { Empty, input } from '@/components/ui';

function Catalogue() {
  const params = useSearchParams();
  const router = useRouter();
  const category = params.get('category') || '';
  const urlQ = params.get('q') || '';
  const [q, setQ] = useState(urlQ);
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [sort, setSort] = useState('new');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => setQ(urlQ), [urlQ]);

  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      setError('');
      api(`/api/products?${new URLSearchParams({ q, category, min, max, sort })}`)
        .then((d) => live && setList(d))
        .catch((e) => live && (setError(e.message), setList([])));
    }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [q, category, min, max, sort]);

  const pick = (c) => router.replace(c ? `/all-products?category=${c}` : '/all-products', { scroll: false });
  const chip = (on) => `shrink-0 rounded-full px-4 py-2 text-sm font-bold ${on ? 'bg-rose-brand text-white' : 'bg-sky-soft text-navy'}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-semibold text-navy">{category ? `${category} Cakes`.replace('Cupcakes Cakes', 'Cupcakes').replace('Cheesecake Cakes', 'Cheesecakes') : 'All Cakes'}</h1>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <button className={chip(!category)} onClick={() => pick('')}>All</button>
        {CATEGORIES.map((c) => <button key={c} className={chip(c === category)} onClick={() => pick(c)}>{c}</button>)}
      </div>
      <div className="my-5 grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <input className={`${input} col-span-2 md:col-span-1`} placeholder="Search cakes..." aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <input className={input} type="number" min="0" placeholder="Min price" aria-label="Minimum price" value={min} onChange={(e) => setMin(e.target.value)} />
        <input className={input} type="number" min="0" placeholder="Max price" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value)} />
        <select className={`${input} col-span-2 md:col-span-1`} aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest first</option>
          <option value="priceAsc">Price: low to high</option>
          <option value="priceDesc">Price: high to low</option>
        </select>
      </div>
      {error && <p className="mb-4 text-sm text-red-600">Could not load cakes: {error}</p>}
      {!list ? <GridSkeleton n={8} /> : list.length ? <div className={grid}>{list.map((p) => <ProductCard key={p._id} p={p} />)}</div> : <Empty title="No cakes found" text="Try a different search or price range." />}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8"><GridSkeleton n={8} /></div>}><Catalogue /></Suspense>;
}
