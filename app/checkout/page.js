'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { tk } from '@/lib/config';
import { useStore } from '@/components/Providers';
import CartList from '@/components/CartList';
import { btnPink, card, Empty, input, Skeleton } from '@/components/ui';

const tomorrow = () => new Date(Date.now() + 30 * 3600e3).toISOString().slice(0, 10); // Dhaka tomorrow
const notices = { fail: 'Payment failed. Your cart is still saved.', cancel: 'Payment was cancelled. Your cart is still saved.', unverified: 'We could not verify the payment. If money was taken, please contact us.' };

export default function Checkout() {
  const router = useRouter();
  const { user, isPending, ready, items, clearCart, toast, settings } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: 'Dhaka', deliveryDate: '', note: '' });
  const [method, setMethod] = useState('online');
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setNotice(notices[new URLSearchParams(window.location.search).get('payment')] || '');
    setForm((f) => ({ ...f, deliveryDate: f.deliveryDate || tomorrow() }));
  }, []);
  useEffect(() => { if (!isPending && !user) router.replace('/signin?next=/checkout'); }, [isPending, user, router]);
  useEffect(() => { if (user) setForm((f) => ({ ...f, name: f.name || user.name || '' })); }, [user]);

  const phone = form.phone.replace(/\D/g, '').length >= 11 ? form.phone : '';
  useEffect(() => {
    if (!user || !ready || !items.length) return;
    let live = true;
    setQuote(null);
    const t = setTimeout(() => {
      api('/api/quote', { method: 'POST', auth: true, body: { items, paymentMethod: method, phone } })
        .then((q) => live && (setQuote(q), setError('')))
        .catch((e) => live && setError(e.message));
    }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [user, ready, items, method, phone]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api('/api/orders', { method: 'POST', auth: true, body: { items, shipping: form, paymentMethod: method } });
      if (r.url) { window.location.href = r.url; return; }
      setDone(true);
      clearCart();
      router.push(`/order/success?id=${r.orderId}`);
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  if (isPending || !user || !ready || done) return <div className="mx-auto max-w-5xl px-4 py-8"><Skeleton className="h-96" /></div>;
  if (!items.length) return <div className="mx-auto max-w-xl px-4 py-16"><Empty title="Your cart is empty" href="/all-products" action="Browse cakes" /></div>;

  const field = (key, label, props = {}) => (
    <label className={`block text-sm font-bold text-navy ${props.wide ? 'sm:col-span-2' : ''}`}>{label}
      <input className={`${input} mt-1 font-normal`} required type={props.type || 'text'} min={props.min} pattern={props.pattern} title={props.title} autoComplete={props.auto}
        value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  const row = (label, value, cls = '') => <p className={`flex justify-between ${cls}`}><span>{label}</span><span>{value}</span></p>;

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        {notice && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800" role="alert">{notice}</p>}
        <section className={card}>
          <h2 className="mb-4 font-display text-xl font-semibold text-navy">Shipping details</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {field('name', 'Full name', { auto: 'name' })}
            {field('phone', 'Mobile number', { type: 'tel', auto: 'tel', pattern: '(\\+?88)?01[0-9]{9}', title: '11-digit mobile number, e.g. 01712345678' })}
            {field('address', 'Address', { wide: true, auto: 'street-address' })}
            {field('city', 'City / Area')}
            {field('deliveryDate', 'Delivery date', { type: 'date', min: tomorrow() })}
            <label className="block text-sm font-bold text-navy sm:col-span-2">Note (optional)
              <textarea className={`${input} mt-1 font-normal`} rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </label>
          </div>
        </section>
        <section className={card}>
          <h2 className="mb-3 font-display text-xl font-semibold text-navy">Payment</h2>
          {[['online', 'Pay online (SSLCOMMERZ)', `Cards, bKash, Nagad and more. ${settings.onlineDiscount ?? 10}% off.`], ['cod', 'Cash on Delivery', 'Pay when your cake arrives.']].map(([v, title, text]) => (
            <label key={v} className={`mb-2 flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${method === v ? 'border-rose-brand bg-rose-brand/5' : 'border-sky-mist'}`}>
              <input type="radio" name="pay" checked={method === v} onChange={() => setMethod(v)} className="accent-rose-brand" />
              <span><b className="block text-sm text-navy">{title}</b><span className="text-xs text-ink/60">{text}</span></span>
            </label>
          ))}
        </section>
      </div>
      <aside className={`${card} h-fit lg:sticky lg:top-36`}>
        <h2 className="font-display text-xl font-semibold text-navy">Order summary</h2>
        <CartList />
        {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p> : !quote ? <Skeleton className="h-28" /> : (
          <div className="space-y-1.5 border-t border-sky-mist pt-3 text-sm">
            {row('Subtotal', tk(quote.subtotal))}
            {quote.discount > 0 && row('Online payment discount', `- ${tk(quote.discount)}`, 'text-green-700')}
            {row(quote.firstOrder ? 'Delivery (first order)' : 'Delivery', quote.delivery ? tk(quote.delivery) : 'Free', quote.delivery ? '' : 'text-green-700')}
            {row('Total', tk(quote.total), 'border-t border-sky-mist pt-2 text-lg font-bold text-navy')}
          </div>
        )}
        <button disabled={busy || !quote || !!error} className={btnPink + ' mt-4 w-full'}>{busy ? 'Please wait...' : method === 'cod' ? 'Place order' : 'Proceed to payment'}</button>
      </aside>
    </form>
  );
}
