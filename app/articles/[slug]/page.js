import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARTICLES } from '@/lib/config';

export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

export default async function Article({ params }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <img src={a.image} alt="" className="aspect-video w-full rounded-2xl bg-sky-soft object-contain" />
      <h1 className="mt-6 font-display text-3xl font-semibold text-navy">{a.title}</h1>
      {a.body.map((p) => <p key={p} className="mt-4 leading-relaxed text-ink/80">{p}</p>)}
      <Link href="/all-products" className="mt-6 inline-block font-bold text-rose-brand">Browse cakes →</Link>
    </article>
  );
}
