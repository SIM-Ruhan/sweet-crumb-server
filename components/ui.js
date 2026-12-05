'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

export const btn = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold uppercase tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50 ';
export const btnPink = btn + 'bg-rose-brand text-white hover:bg-rose-deep';
export const btnNavy = btn + 'bg-navy text-white hover:bg-navy/90';
export const btnLine = btn + 'border-2 border-navy/20 text-navy hover:border-navy';
export const input = 'w-full rounded-xl border border-navy/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-rose-brand focus:ring-2 focus:ring-rose-brand/20';
export const card = 'rounded-2xl border border-sky-mist bg-white p-5';

export const Reveal = ({ children, className = '', delay = 0 }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay }}>
    {children}
  </motion.div>
);

export const Heading = ({ kicker, title, text }) => (
  <Reveal className="mx-auto mb-8 max-w-xl text-center">
    <p className="font-script text-xl text-rose-brand">{kicker}</p>
    <h2 className="font-display text-3xl font-semibold text-navy md:text-4xl">{title}</h2>
    {text && <p className="mt-2 text-sm text-ink/70">{text}</p>}
  </Reveal>
);

export const Skeleton = ({ className = 'h-64' }) => <div className={`animate-pulse rounded-2xl bg-sky-mist ${className}`} />;

export const Empty = ({ title, text, href, action }) => (
  <div className="rounded-2xl bg-sky-soft px-6 py-14 text-center">
    <p className="font-display text-xl font-semibold text-navy">{title}</p>
    {text && <p className="mt-1 text-sm text-ink/70">{text}</p>}
    {href && <Link href={href} className={btnPink + ' mt-5'}>{action}</Link>}
  </div>
);
