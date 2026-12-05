'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { CATEGORIES } from '@/lib/config';
import { useStore } from '../Providers';
import { btnLine, btnPink, card, input } from '../ui';
import ImageUpload from './ImageUpload';

const blank = { name: '', category: CATEGORIES[0], description: '', price: '', oldPrice: '', stock: 10, variants: [], images: [], isTrending: false, isNewArrival: true };

export default function ProductForm({ product, onSaved, onCancel }) {
  const { toast } = useStore();
  const [f, setF] = useState(product || blank);
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((cur) => ({ ...cur, ...patch }));
  const variant = (i, patch) => set({ variants: f.variants.map((v, n) => (n === i ? { ...v, ...patch } : v)) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/api/admin/products${product ? `/${product._id}` : ''}`, { method: product ? 'PUT' : 'POST', body: f, auth: true });
      toast(product ? 'Cake updated' : 'Cake added');
      onSaved();
    } catch (err) { toast(err.message, 'error'); }
    setBusy(false);
  };
  const field = (key, label, props) => (
    <label className="block text-sm font-bold text-navy">{label}
      <input className={`${input} mt-1 font-normal`} value={f[key] || (f[key] === 0 ? 0 : '')} onChange={(e) => set({ [key]: e.target.value })} {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className={`${card} space-y-4`}>
      <h2 className="font-display text-xl font-semibold text-navy">{product ? 'Edit cake' : 'Add cake'}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {field('name', 'Name', { required: true })}
        <label className="block text-sm font-bold text-navy">Category
          <select className={`${input} mt-1 font-normal`} value={f.category} onChange={(e) => set({ category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        {!f.variants.length && field('price', 'Price (Tk)', { type: 'number', min: 1, required: true })}
        {field('oldPrice', 'Old price (optional, shows discount)', { type: 'number', min: 0 })}
        {field('stock', 'Stock (cakes you can take orders for)', { type: 'number', min: 0, required: true })}
      </div>
      <label className="block text-sm font-bold text-navy">Description
        <textarea className={`${input} mt-1 font-normal`} rows={4} value={f.description} onChange={(e) => set({ description: e.target.value })} />
      </label>
      <div>
        <p className="mb-2 text-sm font-bold text-navy">Sizes (variants)</p>
        {f.variants.map((v, i) => (
          <div key={i} className="mb-2 flex gap-2">
            <input className={input} placeholder="Size, e.g. 1 lb" aria-label="Size name" required value={v.name} onChange={(e) => variant(i, { name: e.target.value })} />
            <input className={input} type="number" min="1" placeholder="Price" aria-label="Size price" required value={v.price} onChange={(e) => variant(i, { price: e.target.value })} />
            <button type="button" className="px-2 text-red-600" onClick={() => set({ variants: f.variants.filter((_, n) => n !== i) })} aria-label="Remove size">✕</button>
          </div>
        ))}
        <button type="button" className="text-sm font-bold text-rose-brand" onClick={() => set({ variants: [...f.variants, { name: '', price: '' }] })}>+ Add size</button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {f.images.map((src) => (
          <button type="button" key={src} onClick={() => set({ images: f.images.filter((x) => x !== src) })} className="relative" title="Remove image">
            <img src={src} alt="" className="h-20 w-20 rounded-xl bg-sky-soft object-cover" />
            <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">✕</span>
          </button>
        ))}
        <ImageUpload onUpload={(url) => setF((cur) => ({ ...cur, images: [...cur.images, url] }))} />
      </div>
      <div className="flex gap-5 text-sm">
        {[['isTrending', 'Trending'], ['isNewArrival', 'New Arrival']].map(([k, label]) => (
          <label key={k} className="flex items-center gap-2"><input type="checkbox" className="accent-rose-brand" checked={f[k]} onChange={(e) => set({ [k]: e.target.checked })} />{label}</label>
        ))}
      </div>
      <div className="flex gap-3">
        <button disabled={busy} className={btnPink}>{busy ? 'Saving...' : 'Save cake'}</button>
        {onCancel && <button type="button" onClick={onCancel} className={btnLine}>Cancel</button>}
      </div>
    </form>
  );
}
