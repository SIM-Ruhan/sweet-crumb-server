import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-navy">Page not found</h1>
      <Link href="/" className="mt-4 inline-block font-bold text-rose-brand">Back to home →</Link>
    </div>
  );
}
