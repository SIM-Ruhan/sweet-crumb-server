'use client';
import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { btnLine, btnPink } from '@/components/ui';

function Success() {
  const id = useSearchParams().get('id');
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-green-100 text-4xl text-green-700">✓</motion.div>
      <h1 className="mt-5 font-display text-3xl font-semibold text-navy">Thank you for your order!</h1>
      {id && <p className="mt-2 text-ink/70">Order ID: <b className="text-rose-brand">{id}</b></p>}
      <p className="mt-1 text-sm text-ink/60">You can follow its status in your dashboard.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard?tab=orders" className={btnPink}>My Orders</Link>
        <Link href="/all-products" className={btnLine}>Continue shopping</Link>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense><Success /></Suspense>;
}
