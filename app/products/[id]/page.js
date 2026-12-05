'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { tk } from '@/lib/config';
import { useStore } from '@/components/Providers';
import { btnNavy, btnPink, Empty, input, Skeleton } from '@/components/ui';

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useStore();
  const [p, setP] = useState(null);
  const [missing, setMissing] = useState(false);
  const [variant, setVariant] = useState('');
  const [message, setMessage] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);

  useEffect(() => {
    api(`/api/products/${id}`).then((d) => { setP(d); setVariant(d.variants?.[0]?.name || ''); }).catch(() => setMissing(true));
  }, [id]);

  if (missing) return <div className="mx-auto max-w-xl px-4 py-16"><Empty title="Cake not found" href="/all-products" action="Browse cakes" /></div>;
  if (!p) return <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2"><Skeleton className="aspect-square" /><Skeleton className="h-96" /></div>;

  const price = p.variants?.find((v) => v.name === variant)?.price ?? p.price;
  const sold = p.stock < 1;
  const add = () => addToCart(p, { variant, qty, message });
  const buy = () => { add(); router.push('/checkout'); };
  const rating = p.reviews.length ? (p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length).toFixed(1) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <img src={p.images[img] || '/img/vanilla.svg'} alt={p.name} className="aspect-square w-full rounded-3xl bg-sky-soft object-cover" />
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {p.images.map((src, i) => (
                <button key={src} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={`shrink-0 overflow-hidden rounded-xl border-2 ${i === img ? 'border-rose-brand' : 'border-transparent'}`}>
                  <img src={src} alt="" className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-bold uppercase text-rose-brand">{p.category}</p>
          <h1 className="font-display text-3xl font-semibold text-navy">{p.name}</h1>
          {rating && <p className="mt-1 text-sm text-ink/60"><span className="text-amber-500">★</span> {rating} ({p.reviews.length})</p>}
          <p className="mt-3 text-2xl font-bold text-rose-brand">{tk(price)}</p>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/75">{p.description}</p>
          {p.variants?.length > 0 && (
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-bold text-navy">Size</legend>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((v) => (
                  <button key={v.name} onClick={() => setVariant(v.name)} aria-pressed={v.name === variant}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-bold ${v.name === variant ? 'border-rose-brand bg-rose-brand/10 text-rose-brand' : 'border-sky-mist text-navy'}`}>{v.name}</button>
                ))}
              </div>
            </fieldset>
          )}
          <label className="mt-5 block text-sm font-bold text-navy">Message on cake (optional)
            <input className={`${input} mt-1 font-normal`} maxLength={60} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Happy Birthday, Nila" />
          </label>
          <div className="mt-5 flex items-center gap-3">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="h-9 w-9 rounded-full bg-sky-mist" aria-label="Decrease quantity">−</button>
            <span className="w-6 text-center font-bold">{qty}</span>
            <button onClick={() => setQty(Math.min(20, qty + 1))} className="h-9 w-9 rounded-full bg-sky-mist" aria-label="Increase quantity">+</button>
            <span className="text-sm text-ink/60">{sold ? 'Sold out' : `${p.stock} available`}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button disabled={sold} onClick={add} className={btnPink}>Add to Cart</button>
            <button disabled={sold} onClick={buy} className={btnNavy}>Buy Now</button>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-sky-soft p-4 text-sm">
            <dt className="text-ink/60">Category</dt><dd className="font-bold">{p.category}</dd>
            <dt className="text-ink/60">Sizes</dt><dd className="font-bold">{p.variants?.map((v) => v.name).join(', ') || 'One size'}</dd>
            <dt className="text-ink/60">Order notice</dt><dd className="font-bold">At least 1 day</dd>
          </dl>
        </div>
      </div>
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold text-navy">Reviews</h2>
        {!p.reviews.length && <p className="mt-2 text-sm text-ink/60">No reviews yet.</p>}
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {p.reviews.map((r) => (
            <li key={r._id} className="rounded-2xl border border-sky-mist p-4">
              <p className="font-bold text-navy">{r.name} <span className="text-amber-500">{'★'.repeat(r.rating)}</span></p>
              <p className="text-sm text-ink/70">{r.comment}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
