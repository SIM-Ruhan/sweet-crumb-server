'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api';
import { CATEGORIES, CATEGORY_IMAGES, SLIDES, STATUSES, tk } from '@/lib/config';
import { useStore } from '../Providers';
import useData from '../useData';
import { btnLine, btnPink, card, Empty, input, Skeleton } from '../ui';
import ImageUpload from './ImageUpload';
import ProductForm from './ProductForm';

const guard = ({ data, error }) => (error ? <Empty title="Could not load" text={error} /> : !data ? <Skeleton /> : null);

function useAction(reload) {
  const { toast } = useStore();
  return async (path, options, done) => {
    try {
      await api(path, { ...options, auth: true });
      if (done) toast(done);
      await reload?.();
    } catch (e) { toast(e.message, 'error'); }
  };
}

export function Overview() {
  const state = useData('/api/admin/stats');
  const run = useAction(state.reload);
  if (guard(state)) return guard(state);
  const d = state.data;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Paid sales', tk(d.sales)], ['Orders', d.orders], ['Users', d.users], ['Cakes', d.products]].map(([label, v]) => (
          <div key={label} className={card}><p className="text-sm text-ink/60">{label}</p><p className="font-display text-2xl font-bold text-navy">{v}</p></div>
        ))}
      </div>
      {d.products === 0 && (
        <button className={btnPink + ' mt-5'} onClick={() => run('/api/admin/seed', { method: 'POST' }, 'Demo cakes added')}>Add 12 demo cakes</button>
      )}
    </>
  );
}

export function Products() {
  const state = useData('/api/products?limit=200');
  const run = useAction(state.reload);
  const [edit, setEdit] = useState(null);
  if (edit) return <ProductForm product={edit} onSaved={() => { setEdit(null); state.reload(); }} onCancel={() => setEdit(null)} />;
  if (guard(state)) return guard(state);
  if (!state.data.length) return <Empty title="No cakes yet" text="Add one, or load demo cakes from Overview." />;
  const toggle = (p, key) => run(`/api/admin/products/${p._id}`, { method: 'PUT', body: { ...p, [key]: !p[key] } });
  return (
    <ul className="space-y-2">
      {state.data.map((p) => (
        <li key={p._id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-sky-mist p-3">
          <img src={p.images[0] || '/img/vanilla.svg'} alt="" className="h-14 w-14 rounded-xl bg-sky-soft object-cover" />
          <div className="min-w-[140px] flex-1"><p className="font-bold text-navy">{p.name}</p><p className="text-xs text-ink/60">{p.category} · {tk(p.price)} · stock {p.stock}</p></div>
          {[['isTrending', 'Trending'], ['isNewArrival', 'New Arrival']].map(([k, label]) => (
            <button key={k} onClick={() => toggle(p, k)} aria-pressed={p[k]} className={`rounded-full px-3 py-1.5 text-xs font-bold ${p[k] ? 'bg-rose-brand text-white' : 'bg-sky-mist text-navy'}`}>{label}</button>
          ))}
          <button onClick={() => setEdit(p)} className="text-sm font-bold text-navy underline">Edit</button>
          <button onClick={() => confirm(`Delete ${p.name}?`) && run(`/api/admin/products/${p._id}`, { method: 'DELETE' }, 'Cake deleted')} className="text-sm font-bold text-red-600 underline">Delete</button>
        </li>
      ))}
    </ul>
  );
}

export function Users() {
  const state = useData('/api/admin/users');
  if (guard(state)) return guard(state);
  return (
    <div className="overflow-x-auto rounded-2xl border border-sky-mist">
      <table className="w-full min-w-[420px] text-left text-sm">
        <thead className="bg-sky-soft text-navy"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Joined</th></tr></thead>
        <tbody>{state.data.map((u) => <tr key={u._id} className="border-t border-sky-mist"><td className="p-3">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function Orders() {
  const [status, setStatus] = useState('');
  const state = useData(`/api/admin/orders?status=${status}`);
  const run = useAction(state.reload);
  return (
    <>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {['', ...STATUSES].map((s) => <button key={s} onClick={() => setStatus(s)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold ${status === s ? 'bg-navy text-white' : 'bg-sky-mist text-navy'}`}>{s || 'All'}</button>)}
      </div>
      {guard(state) || (!state.data.length ? <Empty title="No orders here" /> : (
        <ul className="space-y-3">
          {state.data.map((o) => (
            <li key={o._id} className={card}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-navy">{o.orderId} · {tk(o.total)}</b>
                <select aria-label={`Status of ${o.orderId}`} className="rounded-lg border border-navy/20 px-2 py-1.5 text-sm" value={o.status} onChange={(e) => run(`/api/admin/orders/${o._id}`, { method: 'PATCH', body: { status: e.target.value } }, 'Status updated')}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <p className="text-xs text-ink/60">{new Date(o.createdAt).toLocaleString()} · {o.paymentMethod === 'cod' ? 'COD' : 'Online'} · {o.paymentStatus}</p>
              <p className="mt-2 text-sm"><b>{o.shipping.name}</b> · {o.shipping.phone} · {o.email}<br />{o.shipping.address}, {o.shipping.city} · Deliver on {o.shipping.deliveryDate}</p>
              {o.shipping.note && <p className="text-sm text-ink/60">Note: {o.shipping.note}</p>}
              <ul className="mt-2 text-sm">{o.items.map((i, n) => <li key={n}>{i.qty} × {i.name} {i.variant}{i.message && ` — "${i.message}"`}</li>)}</ul>
              {o.stockIssue && <p className="mt-1 text-sm font-bold text-red-600">Stock ran out during payment. Please check.</p>}
            </li>
          ))}
        </ul>
      ))}
    </>
  );
}

export function Landing() {
  const pages = useData('/api/admin/landing');
  const products = useData('/api/products?limit=200');
  const { toast } = useStore();
  const run = useAction(pages.reload);
  const blank = { slug: '', title: '', subtitle: '', productId: '', image: '', points: '' };
  const [f, setF] = useState(blank);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await api('/api/admin/landing', { method: 'POST', auth: true, body: { ...f, points: f.points.split('\n') } });
      toast(`Published at /landing/${r.slug}`);
      setF(blank);
      pages.reload();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className={`${card} space-y-3`}>
        <h2 className="font-display text-xl font-semibold text-navy">Landing page builder</h2>
        <input className={input} required placeholder="Link name, e.g. eid-offer" aria-label="Link name" value={f.slug} onChange={set('slug')} />
        <input className={input} required placeholder="Headline" aria-label="Headline" value={f.title} onChange={set('title')} />
        <input className={input} placeholder="Subheadline" aria-label="Subheadline" value={f.subtitle} onChange={set('subtitle')} />
        <select className={input} required aria-label="Cake to promote" value={f.productId} onChange={set('productId')}>
          <option value="">Choose the cake to promote</option>
          {products.data?.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <textarea className={input} rows={4} placeholder="Selling points, one per line" aria-label="Selling points" value={f.points} onChange={set('points')} />
        <div className="flex items-center gap-3">
          {f.image && <img src={f.image} alt="" className="h-16 w-16 rounded-xl object-cover" />}
          <ImageUpload label="Upload banner (optional)" onUpload={(image) => setF((cur) => ({ ...cur, image }))} />
        </div>
        <button className={btnPink}>Publish</button>
        <p className="text-xs text-ink/60">Using an existing link name updates that page.</p>
      </form>
      {guard(pages) || pages.data.map((p) => (
        <div key={p._id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-sky-mist p-3">
          <div className="flex-1"><b className="text-navy">{p.title}</b><p className="text-xs text-ink/60">/landing/{p.slug}</p></div>
          <Link href={`/landing/${p.slug}`} target="_blank" className="text-sm font-bold underline">View</Link>
          <button className="text-sm font-bold underline" onClick={() => setF({ ...p, points: p.points.join('\n') })}>Edit</button>
          <button className="text-sm font-bold text-red-600 underline" onClick={() => confirm('Delete this page?') && run(`/api/admin/landing/${p._id}`, { method: 'DELETE' }, 'Page deleted')}>Delete</button>
        </div>
      ))}
    </div>
  );
}

function HomeForm({ settings, reload }) {
  const run = useAction(reload);
  const [f, setF] = useState({
    promo: settings.promo,
    slides: settings.slides?.length ? settings.slides : SLIDES,
    categoryImages: { ...CATEGORY_IMAGES, ...Object.fromEntries(Object.entries(settings.categoryImages || {}).filter(([, v]) => v)) },
  });
  const slide = (i, patch) => setF((cur) => ({ ...cur, slides: cur.slides.map((s, n) => (n === i ? { ...s, ...patch } : s)) }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); run('/api/admin/settings', { method: 'PUT', body: f }, 'Home page saved'); }} className="space-y-4">
      <label className={`${card} block text-sm font-bold text-navy`}>Promo ticker text
        <input className={`${input} mt-1 font-normal`} value={f.promo} onChange={(e) => setF({ ...f, promo: e.target.value })} />
      </label>
      {f.slides.map((s, i) => (
        <fieldset key={i} className={`${card} grid gap-2 sm:grid-cols-2`}>
          <legend className="px-1 text-sm font-bold text-navy">Banner {i + 1}</legend>
          {[['kicker', 'Small script line'], ['left', 'Big word 1'], ['right', 'Big word 2']].map(([k, label]) => <input key={k} className={input} placeholder={label} aria-label={label} value={s[k]} onChange={(e) => slide(i, { [k]: e.target.value })} />)}
          <select className={input} aria-label="Explore button category" value={s.category} onChange={(e) => slide(i, { category: e.target.value })}>
            <option value="">All cakes</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="flex items-center gap-3"><img src={s.image} alt="" className="h-16 w-16 rounded-xl bg-sky-soft object-cover" /><ImageUpload onUpload={(image) => slide(i, { image })} /></div>
        </fieldset>
      ))}
      <div className={`${card} grid grid-cols-2 gap-4 md:grid-cols-3`}>
        {CATEGORIES.map((c) => (
          <div key={c} className="text-center">
            <img src={f.categoryImages[c]} alt="" className="mx-auto mb-2 h-24 w-24 rounded-xl bg-sky-soft object-cover" />
            <ImageUpload label={c} onUpload={(url) => setF((cur) => ({ ...cur, categoryImages: { ...cur.categoryImages, [c]: url } }))} />
          </div>
        ))}
      </div>
      <button className={btnPink}>Save home page</button>
      <button type="button" className={btnLine + ' ml-3'} onClick={() => setF({ ...f, slides: SLIDES, categoryImages: CATEGORY_IMAGES })}>Reset images</button>
    </form>
  );
}

export function HomeContent() {
  const state = useData('/api/settings');
  const { loadSettings, settings } = useStore();
  if (guard(state)) return guard(state);
  return <HomeForm settings={{ ...state.data, promo: state.data.promo || settings.promo }} reload={loadSettings} />;
}
