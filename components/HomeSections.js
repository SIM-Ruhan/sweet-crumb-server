'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { ARTICLES, CATEGORIES, CATEGORY_IMAGES, REGION } from '@/lib/config';
import { useStore } from './Providers';
import ProductCard, { grid, GridSkeleton } from './ProductCard';
import Icon from './Icon';
import { btnLine, btnPink, Empty, Heading, Reveal } from './ui';

const wrap = 'mx-auto max-w-7xl px-4 py-14 md:py-20';

export function Marquee() {
  const { settings } = useStore();
  const row = Array.from({ length: 6 }, (_, i) => <span key={i} className="mx-6 flex items-center gap-12">{settings.promo}<span aria-hidden="true">✦</span></span>);
  return (
    <div className="overflow-hidden bg-rose-brand py-3 font-display text-sm font-medium uppercase tracking-wide text-white">
      <p className="sr-only">{settings.promo}</p>
      <div className="flex w-max animate-marquee whitespace-nowrap hover:[animation-play-state:paused] motion-reduce:animate-none" aria-hidden="true">
        <div className="flex">{row}</div><div className="flex">{row}</div>
      </div>
    </div>
  );
}

const boxes = [
  ['/img/cupcake.svg', 'Cupcakes', 'Little cakes with big swirls, boxed by the half dozen.', 'Cupcakes'],
  ['/img/cheesecake.svg', 'Cheesecakes', 'Creamy, rich and set on a buttery biscuit base.', 'Cheesecake'],
  ['/img/pink.svg', 'Celebration Cakes', 'Your flavour, your size and your message on top.', 'Birthday'],
];

export function Intro() {
  return (
    <section className={`${wrap} grid items-center gap-8 md:grid-cols-2 lg:grid-cols-4`}>
      <Reveal>
        <h2 className="font-script text-3xl leading-snug text-navy">Our Fine Home-Made Cakes</h2>
        <p className="mt-3 text-sm text-ink/70">Every cake is baked after you order it, so it reaches your table soft, fresh and full of flavour.</p>
        <Link href="/all-products" className={btnLine + ' mt-5'}>Want to see more</Link>
      </Reveal>
      {boxes.map(([img, title, text, cat], i) => (
        <Reveal key={title} delay={i * 0.1} className="text-center">
          <img src={img} alt="" className="mx-auto h-28 w-28 rounded-full bg-sky-soft p-2" />
          <h3 className="mt-3 font-display text-xl font-semibold text-navy">{title}</h3>
          <p className="mx-auto mt-1 max-w-[240px] text-sm text-ink/70">{text}</p>
          <Link href={`/all-products?category=${cat}`} className="mt-2 inline-block text-xs font-bold uppercase text-rose-brand">Learn more →</Link>
        </Reveal>
      ))}
    </section>
  );
}

export function Categories() {
  const { settings } = useStore();
  return (
    <section id="categories" className="bg-sky-soft">
      <div className={wrap}>
        <Heading kicker="Find your favourite" title="Shop by Category" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c} delay={i * 0.05}>
              <Link href={`/all-products?category=${c}`} className="group block overflow-hidden rounded-2xl bg-white text-center shadow-sm hover:shadow-lg">
                <img src={settings.categoryImages?.[c] || CATEGORY_IMAGES[c]} alt="" loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" />
                <span className="relative block bg-white py-3 font-display font-semibold text-navy group-hover:text-rose-brand">{c}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const stats = [['6', 'Cake collections to explore'], ['3', 'Sizes, from 1 lb to 3 lb'], ['24h', 'Notice is all we need'], ['100%', 'Baked after you order']];

export function Handmade() {
  return (
    <section className={`${wrap} grid items-center gap-10 lg:grid-cols-2`}>
      <Reveal>
        <h2 className="font-display text-4xl font-bold uppercase leading-tight text-navy md:text-5xl">Handmade Cakes<br /><span className="font-script text-3xl font-normal normal-case text-rose-brand md:text-4xl">for your every taste</span></h2>
        <p className="mt-4 max-w-lg text-sm text-ink/70">From deep chocolate to light fruit and cream, choose a cake that suits the people you are celebrating.</p>
        <dl className="mt-8 grid grid-cols-2 gap-6">
          {stats.map(([n, t]) => (
            <div key={t}>
              <dt className="font-display text-4xl font-bold text-rose-brand">{n}</dt>
              <dd className="mt-1 text-sm text-ink/70">{t}</dd>
            </div>
          ))}
        </dl>
        <Link href="/all-products" className={btnPink + ' mt-8'}>Order now</Link>
      </Reveal>
      <Reveal delay={0.15}><img src="/img/blueberry.svg" alt="Blueberry cake" loading="lazy" className="mx-auto w-full max-w-lg rounded-full bg-gradient-to-br from-[#e3f6f6] to-sky-soft p-6" /></Reveal>
    </section>
  );
}

function Shelf({ kicker, title, query }) {
  const [list, setList] = useState(null);
  useEffect(() => { api(`/api/products?${query}=1&limit=8`).then(setList).catch(() => setList([])); }, [query]);
  return (
    <div className="mb-16 last:mb-0">
      <Heading kicker={kicker} title={title} />
      {!list ? <GridSkeleton /> : list.length ? (
        <div className={grid}>{list.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      ) : <Empty title="Fresh cakes coming soon" href="/all-products" action="See all cakes" />}
    </div>
  );
}

export const Featured = () => (
  <section className={wrap}>
    <Shelf kicker="Sweet picks" title={`Trending in ${REGION}`} query="trending" />
    <Shelf kicker="Just out of the oven" title="New Arrivals" query="newArrival" />
  </section>
);

const steps = [
  ['1. Ingredients', 'We measure flour, butter, eggs, cream and fruit for your order.'],
  ['2. Mixing', 'The batter is whisked until smooth and airy, in small batches.'],
  ['3. Baking', 'Sponges bake low and steady, then cool completely.'],
  ['4. Decorating', 'We layer, frost, add your message and box it up.'],
];

export function Process() {
  const step = ([title, text], i) => (
    <Reveal key={title} delay={i * 0.1} className="text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white font-display text-xl font-bold text-rose-brand shadow">{title[0]}</span>
      <h3 className="mt-3 font-display text-lg font-semibold text-navy">{title.slice(3)}</h3>
      <p className="mx-auto mt-1 max-w-[240px] text-sm text-ink/70">{text}</p>
    </Reveal>
  );
  return (
    <section className="bg-sky-soft">
      <div className={wrap}>
        <Heading kicker="We love what we do" title="How We Bake Our Cakes" />
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr_1fr]">
          <div className="order-2 grid gap-10 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">{steps.slice(0, 2).map(step)}</div>
          <Reveal className="order-1 lg:order-2"><img src="/img/chocolate.svg" alt="Chocolate cake" loading="lazy" className="mx-auto w-full max-w-md" /></Reveal>
          <div className="order-3 grid gap-10 sm:grid-cols-2 lg:grid-cols-1">{steps.slice(2).map(step)}</div>
        </div>
      </div>
    </section>
  );
}

export function DeliveryBanner() {
  const { settings } = useStore();
  const items = [
    ['truck', 'Home Delivery', `Free on your first order, then Tk ${settings.deliveryFee ?? 80} per order.`],
    ['shield', 'Online Payment Offer', `${settings.onlineDiscount ?? 10}% off when you pay online.`],
    ['swap', 'Easy Replacement', 'Damaged or wrong cake? Tell us at the door and we will replace it.'],
    ['phone', 'Order Ahead', 'Place your order at least one day before delivery.'],
  ];
  return (
    <section id="delivery" className="scroll-mt-40 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([icon, title, text], i) => (
          <Reveal key={title} delay={i * 0.08} className="flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-rose-brand"><Icon name={icon} className="h-6 w-6" /></span>
            <div><h3 className="font-display text-lg font-semibold">{title}</h3><p className="text-sm text-white/75">{text}</p></div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Articles() {
  return (
    <section className={wrap}>
      <Heading kicker="Share sweet news" title="Our New Articles" />
      <div className="grid gap-6 md:grid-cols-3">
        {ARTICLES.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.1}>
            <Link href={`/articles/${a.slug}`} className="group block">
              <div className="relative overflow-hidden rounded-2xl bg-sky-soft">
                <img src={a.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-contain transition duration-500 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-rose-brand">{a.tag}</span>
              </div>
              <h3 className="mt-3 text-center font-display text-lg font-semibold text-navy group-hover:text-rose-brand">{a.title}</h3>
              <p className="mt-1 line-clamp-2 text-center text-sm text-ink/60">{a.body[0]}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
