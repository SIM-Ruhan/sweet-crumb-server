'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { tk } from '@/lib/config';
import { useStore } from '@/components/Providers';
import ProductCard, { grid } from '@/components/ProductCard';
import { btnPink, Empty, Heading, Reveal, Skeleton } from '@/components/ui';

export default function LandingPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { addToCart, settings } = useStore();
  const [page, setPage] = useState(null);
  const [missing, setMissing] = useState(false);
  const [variant, setVariant] = useState('');
  const [similar, setSimilar] = useState([]);

  useEffect(() => {
    api(`/api/landing/${slug}`).then((d) => { setPage(d); setVariant(d.product.variants?.[0]?.name || ''); }).catch(() => setMissing(true));
  }, [slug]);

  const category = page?.product.category;
  const productId = page?.product._id;
  useEffect(() => {
    if (!category) return;
    let live = true;
    api(`/api/products?${new URLSearchParams({ category, limit: 5 })}`)
      .then((list) => live && setSimilar(list.filter((x) => x._id !== productId).slice(0, 4)))
      .catch(() => live && setSimilar([]));
    return () => { live = false; };
  }, [category, productId]);

  if (missing) return <div className="mx-auto max-w-xl px-4 py-16"><Empty title="This offer is not available" href="/all-products" action="Browse cakes" /></div>;
  if (!page) return <div className="mx-auto max-w-4xl px-4 py-8"><Skeleton className="h-96" /></div>;
  const p = page.product;
  const price = p.variants?.find((v) => v.name === variant)?.price ?? p.price;
  const order = () => { addToCart(p, { variant }); router.push('/checkout'); };

  return (
    <>
      <div className="bg-gradient-to-b from-[#fde7ee] to-white px-4 py-10 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="font-script text-xl text-rose-brand">{settings.promo}</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-navy md:text-5xl">{page.title}</h1>
          <p className="mt-3 text-ink/70">{page.subtitle}</p>
          <Reveal><img src={page.image || p.images[0] || '/img/vanilla.svg'} alt={p.name} className="mx-auto mt-6 max-h-[460px] w-full rounded-3xl object-contain" /></Reveal>
          <h2 className="mt-6 font-display text-2xl font-semibold text-navy">{p.name}</h2>
          <p className="text-2xl font-bold text-rose-brand">{tk(price)}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {p.variants?.map((v) => <button key={v.name} onClick={() => setVariant(v.name)} aria-pressed={v.name === variant} className={`rounded-full border-2 px-4 py-2 text-sm font-bold ${v.name === variant ? 'border-rose-brand text-rose-brand' : 'border-navy/15 text-navy'}`}>{v.name}</button>)}
          </div>
          <button disabled={p.stock < 1} onClick={order} className={btnPink + ' mt-5 !px-10 !py-4'}>{p.stock < 1 ? 'Sold out' : 'Order Now'}</button>
          <ul className="mx-auto mt-8 grid max-w-xl gap-2 text-left sm:grid-cols-2">
            {page.points.map((t) => <li key={t} className="rounded-xl bg-white p-3 text-sm shadow-sm"><span className="mr-2 text-rose-brand">✓</span>{t}</li>)}
          </ul>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14">
          <Heading kicker="You may also like" title="Similar Cakes" />
          <div className={grid}>
            {similar.map((item) => <ProductCard key={item._id} p={item} />)}
          </div>
        </section>
      )}
    </>
  );
}