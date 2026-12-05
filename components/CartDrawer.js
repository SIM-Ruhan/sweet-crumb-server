'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { tk } from '@/lib/config';
import { useStore } from './Providers';
import CartList from './CartList';
import Icon from './Icon';
import { btnPink, Empty } from './ui';

export default function CartDrawer() {
  const { drawer, setDrawer, items, count, subtotal } = useStore();
  const path = usePathname();
  useEffect(() => setDrawer(false), [path, setDrawer]);
  const hidden = path.startsWith('/admin') || path.startsWith('/checkout');

  return (
    <>
      {!hidden && count > 0 && !drawer && (
        <button onClick={() => setDrawer(true)} className="fixed bottom-20 right-4 z-30 flex items-center gap-3 rounded-full bg-rose-brand py-3 pl-4 pr-5 text-sm font-bold text-white shadow-xl md:bottom-6 md:right-6">
          <Icon name="cart" /> {count} item{count > 1 && 's'} · {tk(subtotal)}
        </button>
      )}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[60] bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
            <motion.aside onClick={(e) => e.stopPropagation()} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.25 }}
              className="ml-auto flex h-full w-full max-w-md flex-col bg-white" aria-label="Shopping cart">
              <div className="flex items-center justify-between border-b border-sky-mist p-4">
                <h2 className="font-display text-xl font-semibold text-navy">Your Cart ({count})</h2>
                <button onClick={() => setDrawer(false)} aria-label="Close cart"><Icon name="close" /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-4">
                {items.length ? <CartList /> : <div className="pt-6"><Empty title="Your cart is empty" text="Pick a cake to get started." href="/all-products" action="Browse cakes" /></div>}
              </div>
              {items.length > 0 && (
                <div className="border-t border-sky-mist p-4">
                  <p className="mb-3 flex justify-between font-bold text-navy"><span>Subtotal</span><span>{tk(subtotal)}</span></p>
                  <Link href="/checkout" onClick={() => setDrawer(false)} className={btnPink + ' w-full'}>Checkout</Link>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
