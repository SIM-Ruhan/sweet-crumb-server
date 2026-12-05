'use client';
import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/Providers';
import DashShell from '@/components/DashShell';
import ProductForm from '@/components/admin/ProductForm';
import { HomeContent, Landing, Orders, Overview, Products, Users } from '@/components/admin/Panels';
import { Empty, Skeleton } from '@/components/ui';

const tabs = [['overview', 'Overview'], ['products', 'All Products'], ['add', 'Add Product'], ['users', 'All Users'], ['orders', 'Orders'], ['landing', 'Landing Pages'], ['home', 'Home Page']];

function Admin() {
  const { user, me, isPending } = useStore();
  const router = useRouter();
  useEffect(() => { if (!isPending && !user) router.replace('/signin?next=/admin'); }, [isPending, user, router]);
  if (!user || !me) return <div className="mx-auto max-w-7xl px-4 py-8"><Skeleton className="h-96" /></div>;
  if (!me.isAdmin) return <div className="mx-auto max-w-xl px-4 py-16"><Empty title="Admins only" text="This account does not have admin access." href="/dashboard" action="My dashboard" /></div>;
  return (
    <DashShell title="Admin" tabs={tabs}>
      {(tab, go) => ({
        overview: <Overview />, products: <Products />, add: <ProductForm onSaved={() => go('products')} />,
        users: <Users />, orders: <Orders />, landing: <Landing />, home: <HomeContent />,
      })[tab]}
    </DashShell>
  );
}

export default function Page() {
  return <Suspense><Admin /></Suspense>;
}
