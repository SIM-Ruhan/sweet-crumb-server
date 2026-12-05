'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useStore } from './Providers';

export default function DashShell({ title, tabs, children }) {
  const { logout, user } = useStore();
  const router = useRouter();
  const path = usePathname();
  const param = useSearchParams().get('tab');
  const tab = tabs.some(([k]) => k === param) ? param : tabs[0][0];
  const go = (k) => router.replace(`${path}?tab=${k}`, { scroll: false });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="flex shrink-0 flex-col rounded-2xl bg-sky-soft p-3 md:sticky md:top-32 md:h-[calc(100vh-9rem)] md:w-56 md:self-start md:overflow-y-auto">
        <p className="px-3 py-2 font-display text-lg font-semibold text-navy">{title}</p>
        <p className="hidden truncate px-3 pb-2 text-xs text-ink/60 md:block">{user.email}</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => go(k)} className={`shrink-0 rounded-xl px-3 py-2 text-left text-sm font-bold ${tab === k ? 'bg-rose-brand text-white' : 'text-navy hover:bg-white'}`}>{label}</button>
          ))}
        </nav>
        <button onClick={logout} className="mt-3 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-bold text-red-600 md:mt-auto">Logout</button>
      </aside>
      <section className="min-w-0 flex-1">{children(tab, go)}</section>
    </div>
  );
}
