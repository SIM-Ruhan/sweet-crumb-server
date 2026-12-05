'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SLIDES } from '@/lib/config';
import { useStore } from './Providers';
import { btnPink } from './ui';

const tones = ['from-[#fde7ee] to-[#fff6f0]', 'from-[#e8f0f7] to-[#f4f8fb]', 'from-[#fff1d6] to-[#fff8ee]'];
const word = 'font-display text-5xl font-bold uppercase leading-none tracking-tight text-navy sm:text-6xl lg:text-8xl';

export default function Hero() {
  const { settings } = useStore();
  const slides = settings.slides?.length ? settings.slides : SLIDES;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => n + 1), 8000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const index = ((i % slides.length) + slides.length) % slides.length;
  const s = slides[index];
  const href = s.category ? `/all-products?category=${s.category}` : '/all-products';
  const arrow = 'absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-xl text-navy shadow hover:bg-white md:grid';

  return (
    <section className="relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          className={`flex min-h-[540px] flex-col items-center justify-center bg-gradient-to-br px-4 pb-14 pt-8 text-center lg:min-h-[640px] ${tones[index % 3]}`}>
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-script text-2xl text-rose-brand md:text-3xl">{s.kicker}</motion.p>
          <div className="mt-2 flex flex-col items-center gap-1 md:flex-row md:gap-6">
            <motion.span initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} className={word}>{s.left}</motion.span>
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.25 }} className="hidden h-20 w-20 shrink-0 overflow-hidden rounded-full bg-white shadow-md md:block">
              <img src={s.image} alt="" className="h-full w-full object-cover" />
            </motion.span>
            <motion.span initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} className={word}>{s.right}</motion.span>
          </div>
          <motion.img initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, duration: 0.6 }}
            src={s.image} alt={`${s.left} ${s.right}`} className="-mt-3 h-64 w-64 object-contain sm:-mt-8 lg:-mt-14 sm:h-80 sm:w-80 lg:h-[380px] lg:w-[380px]" />
          <Link href={href} className={btnPink}>Explore Collection</Link>
        </motion.div>
      </AnimatePresence>
      <button onClick={() => setI(index - 1)} className={`${arrow} left-4`} aria-label="Previous slide">‹</button>
      <button onClick={() => setI(index + 1)} className={`${arrow} right-4`} aria-label="Next slide">›</button>
      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {slides.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === index ? 'w-8 bg-rose-brand' : 'w-2.5 bg-navy/25'}`} />)}
      </div>
    </section>
  );
}
