'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { tk } from '@/lib/config';
import { useStore } from './Providers';
import { Skeleton } from './ui';

export default function ProductCard({ p }) {
  const { addToCart } = useStore();
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <motion.article whileHover={{ y: -4 }} className="group flex flex-col text-center">
      <Link href={`/products/${p._id}`} className="relative block overflow-hidden rounded-2xl bg-sky-soft">
        <img src={p.images?.[0] || '/img/vanilla.svg'} alt={p.name} loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-rose-brand px-2.5 py-1 text-xs font-bold text-white">-{off}%</span>}
        {p.stock < 1 && <span className="absolute inset-x-0 bottom-0 bg-navy/85 py-1.5 text-xs font-bold text-white">Sold out</span>}
      </Link>
      <h3 className="mt-3 font-display text-base font-semibold text-ink">{p.name}</h3>
      <p className="text-xs text-ink/50">{p.category}</p>
      <p className="mt-1 text-sm">
        {off > 0 && <s className="mr-2 text-ink/40">{tk(p.oldPrice)}</s>}
        <span className="font-bold text-rose-brand">{p.variants?.length > 1 ? 'From ' : ''}{tk(p.price)}</span>
      </p>
      <div className="mt-auto flex flex-col justify-center gap-2 pt-3 sm:flex-row">
        <button disabled={p.stock < 1} onClick={() => addToCart(p)} className="rounded-full bg-rose-brand px-4 py-2 text-xs font-bold text-white hover:bg-rose-deep disabled:opacity-40">Add to cart</button>
        <Link href={`/products/${p._id}`} className="rounded-full border border-navy/20 px-4 py-2 text-xs font-bold text-navy hover:border-navy">View Details</Link>
      </div>
    </motion.article>
  );
}

export const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4';
export const GridSkeleton = ({ n = 4 }) => <div className={grid}>{Array.from({ length: n }, (_, i) => <Skeleton key={i} className="h-72" />)}</div>;
