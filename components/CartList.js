'use client';
import { tk } from '@/lib/config';
import { lineKey, useStore } from './Providers';

export default function CartList() {
  const { items, setQty, remove } = useStore();
  return (
    <ul className="divide-y divide-sky-mist">
      {items.map((i) => {
        const key = lineKey(i);
        return (
          <li key={key} className="flex gap-3 py-3">
            <img src={i.image || '/img/vanilla.svg'} alt="" className="h-20 w-20 rounded-xl bg-sky-soft object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-navy">{i.name}</p>
              <p className="text-xs text-ink/60">{i.variant}{i.message && ` · "${i.message}"`}</p>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <button onClick={() => setQty(key, i.qty - 1)} className="h-7 w-7 rounded-full bg-sky-mist" aria-label="Decrease quantity">−</button>
                <span className="w-5 text-center">{i.qty}</span>
                <button onClick={() => setQty(key, i.qty + 1)} className="h-7 w-7 rounded-full bg-sky-mist" aria-label="Increase quantity">+</button>
                <button onClick={() => remove(key)} className="ml-2 text-xs text-red-600 underline">Remove</button>
              </div>
            </div>
            <p className="text-sm font-bold text-rose-brand">{tk(i.price * i.qty)}</p>
          </li>
        );
      })}
    </ul>
  );
}
