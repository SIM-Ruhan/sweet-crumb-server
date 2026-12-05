'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from './Providers';
import Icon from './Icon';

export default function BottomNav() {
  const { user, me, count, setDrawer } = useStore();
  const path = usePathname();
  const dash = me?.isAdmin ? '/admin' : '/dashboard';
  const cls = (on) => `relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${on ? 'text-rose-brand' : 'text-navy'}`;
  const link = (href, icon, label) => <Link href={href} className={cls(path === href.split('?')[0])}><Icon name={icon} />{label}</Link>;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-sky-mist bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {link('/', 'home', 'Home')}
      {link('/all-products', 'grid', 'Categories')}
      <button onClick={() => setDrawer(true)} className={cls(false)}>
        <Icon name="cart" />Cart
        {count > 0 && <span className="absolute right-1/4 top-1 rounded-full bg-rose-brand px-1.5 text-[10px] text-white">{count}</span>}
      </button>
      <Link href={user ? (me?.isAdmin ? '/admin?tab=orders' : '/dashboard?tab=orders') : '/signin?next=/dashboard'} className={cls(false)}><Icon name="box" />Orders</Link>
      {link(user ? dash : '/signin', 'user', 'Account')}
    </nav>
  );
}
