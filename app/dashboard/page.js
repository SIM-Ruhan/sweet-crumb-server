'use client';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { tk } from '@/lib/config';
import { useStore } from '@/components/Providers';
import CartList from '@/components/CartList';
import DashShell from '@/components/DashShell';
import useData from '@/components/useData';
import { btnPink, card, Empty, input, Skeleton } from '@/components/ui';

function MyCart() {
  const { items, subtotal } = useStore();
  if (!items.length) return <Empty title="Your cart is empty" href="/all-products" action="Browse cakes" />;
  return (
    <div className={card}>
      <CartList />
      <div className="flex items-center justify-between border-t border-sky-mist pt-4">
        <b className="text-navy">Subtotal: {tk(subtotal)}</b>
        <Link href="/checkout" className={btnPink}>Checkout</Link>
      </div>
    </div>
  );
}

function Orders() {
  const { data, error } = useData('/api/orders/mine');
  if (error) return <Empty title="Could not load orders" text={error} />;
  if (!data) return <Skeleton />;
  if (!data.length) return <Empty title="No orders yet" href="/all-products" action="Order a cake" />;
  return (
    <ul className="space-y-3">
      {data.map((o) => (
        <li key={o._id} className={card}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-navy">{o.orderId}</b>
            <span className="rounded-full bg-sky-mist px-3 py-1 text-xs font-bold text-navy">{o.status}</span>
          </div>
          <p className="text-xs text-ink/60">{new Date(o.createdAt).toLocaleDateString()} · Delivery {o.shipping.deliveryDate} · {o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'} · {o.paymentStatus}</p>
          <ul className="my-2 text-sm">{o.items.map((i, n) => <li key={n}>{i.qty} × {i.name} {i.variant}</li>)}</ul>
          <b className="text-rose-brand">{tk(o.total)}</b>
        </li>
      ))}
    </ul>
  );
}

function ReviewForm({ item, orderId, onDone }) {
  const { toast } = useStore();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/reviews', { method: 'POST', auth: true, body: { orderId, productId: item.productId, rating, comment } });
      toast('Thanks for your review');
      onDone();
    } catch (err) { toast(err.message, 'error'); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className={card}>
      <b className="text-navy">{item.name}</b>
      <div className="my-2 text-2xl">
        {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className={n <= rating ? 'text-amber-400' : 'text-gray-300'}>★</button>)}
      </div>
      <textarea className={input} rows={2} placeholder="How was the cake?" aria-label="Review" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button disabled={busy} className={btnPink + ' mt-3'}>Submit review</button>
    </form>
  );
}

function Reviews() {
  const { data, error, reload } = useData('/api/orders/mine');
  if (error) return <Empty title="Could not load" text={error} />;
  if (!data) return <Skeleton />;
  const seen = new Set();
  const pending = data.filter((o) => o.status === 'Delivered').flatMap((o) => o.items.filter((i) => {
    const key = `${o.orderId}|${i.productId}`;
    if (o.reviewed.includes(i.productId) || seen.has(key)) return false;
    return seen.add(key);
  }).map((item) => ({ item, orderId: o.orderId })));
  if (!pending.length) return <Empty title="Nothing waiting for review" text="Delivered cakes will show up here." />;
  return <div className="grid gap-3 lg:grid-cols-2">{pending.map((p) => <ReviewForm key={p.orderId + p.item.productId} {...p} onDone={reload} />)}</div>;
}

function Dashboard() {
  const { user, isPending } = useStore();
  const router = useRouter();
  useEffect(() => { if (!isPending && !user) router.replace('/signin?next=/dashboard'); }, [isPending, user, router]);
  if (!user) return <div className="mx-auto max-w-7xl px-4 py-8"><Skeleton className="h-96" /></div>;
  return (
    <DashShell title="My Account" tabs={[['cart', 'My Cart'], ['orders', 'My Orders'], ['review', 'Waiting for Review']]}>
      {(tab) => (tab === 'cart' ? <MyCart /> : tab === 'orders' ? <Orders /> : <Reviews />)}
    </DashShell>
  );
}

export default function Page() {
  return <Suspense><Dashboard /></Suspense>;
}
