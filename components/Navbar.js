'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CATEGORIES } from '@/lib/config';
import { useStore } from './Providers';
import Icon from './Icon';

export default function Navbar() {
  const { user, me, isPending, count, setDrawer, logout } = useStore();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const router = useRouter();
  const path = usePathname();
  useEffect(() => setMenu(false), [path]);

  const search = (e) => {
    e.preventDefault();
    router.push(`/all-products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  const dash = me?.isAdmin ? '/admin' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-sky-mist bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="font-script text-2xl text-navy md:text-3xl">Sweet<span className="text-rose-500">Crumbs</span></Link>
        <form onSubmit={search} className="relative order-last w-full md:order-none md:ml-6 md:w-auto md:flex-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cakes..." aria-label="Search cakes"
            className="w-full rounded-full bg-sky-soft py-2.5 pl-5 pr-12 text-sm outline-none focus:ring-2 focus:ring-rose-brand/30" />
          <button className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-rose-brand p-2 text-white" aria-label="Search"><Icon name="search" className="h-4 w-4" /></button>
        </form>
        <div className="ml-auto flex items-center gap-3">
          <button onClick={() => setDrawer(true)} className="relative rounded-full p-2 text-navy hover:bg-sky-soft" aria-label={`Cart, ${count} items`}>
            <Icon name="cart" className="h-6 w-6" />
            <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-brand px-1 text-[11px] font-bold text-white">{count}</span>
          </button>
          {isPending ? <div className="h-9 w-9 animate-pulse rounded-full bg-sky-mist" /> : user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-navy font-bold uppercase text-white" aria-label="Account menu" aria-expanded={menu}>
                {user.image ? <img src={user.image} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : user.name?.[0]}
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-sky-mist bg-white p-3 shadow-xl">
                  <p className="truncate font-bold text-navy">{user.name}</p>
                  <p className="truncate border-b border-sky-mist pb-2 text-xs text-ink/60">{user.email}</p>
                  <Link href={dash} onClick={() => setMenu(false)} className="mt-2 block rounded-lg px-2 py-2 text-sm hover:bg-sky-soft">Dashboard</Link>
                  <button onClick={logout} className="block w-full rounded-lg px-2 py-2 text-left text-sm text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-2 text-sm font-bold">
              <Link href="/signin" className="rounded-full px-3 py-2 text-navy hover:bg-sky-soft">Sign In</Link>
              <Link href="/signup" className="hidden rounded-full bg-navy px-4 py-2 text-white sm:block">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
      <nav className="hidden border-t border-sky-mist md:block">
        <ul className="mx-auto flex max-w-7xl justify-center gap-8 px-4 py-2.5 font-display text-sm font-medium uppercase tracking-wide text-navy">
          <li><Link href="/all-products" className="hover:text-rose-brand">All Cakes</Link></li>
          {CATEGORIES.map((c) => <li key={c}><Link href={`/all-products?category=${c}`} className="hover:text-rose-brand">{c}</Link></li>)}
        </ul>
      </nav>
    </header>
  );
}
