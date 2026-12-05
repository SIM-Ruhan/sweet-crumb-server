import Link from 'next/link';
import { ARTICLES, CATEGORIES, SHOP } from '@/lib/config';
import Icon from './Icon';

const Col = ({ title, children }) => (
  <div>
    <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-navy">{title}</h3>
    <ul className="space-y-2 text-sm text-ink/70">{children}</ul>
  </div>
);
const L = ({ href, children }) => <li><Link href={href} className="hover:text-rose-brand">{children}</Link></li>;

export default function Footer() {
  return (
    <footer className="border-t border-sky-mist bg-white pb-20 md:pb-0">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 lg:grid-cols-6">
        <div className="col-span-2">
          <Link href="/" className="font-script text-2xl text-navy md:text-3xl">Sweet<span className="text-rose-500">Crumbs</span></Link>
          <p className="mt-3 max-w-xs text-sm text-ink/70">Handmade cakes, baked to order for birthdays, weddings and every sweet moment in between.</p>
          {/* Replace with your real address and contacts */}
          <ul className="mt-4 space-y-1.5 text-sm text-ink/70">
            <li>Your street address, Dhaka</li>
            <li>Phone: 01XXX-XXXXXX</li>
            <li>Email: hello@yourbakery.com</li>
          </ul>
        </div>
        <Col title="Recent Posts">{ARTICLES.map((a) => <L key={a.slug} href={`/articles/${a.slug}`}>{a.title}</L>)}</Col>
        <Col title="Our Cakes">{CATEGORIES.map((c) => <L key={c} href={`/all-products?category=${c}`}>{c}</L>)}</Col>
        <Col title="Useful Links">
          <L href="/all-products">All Cakes</L>
          <L href="/#delivery">Delivery & Replacement</L>
          <L href="/dashboard?tab=orders">Track My Order</L>
          <L href="/dashboard?tab=review">Write a Review</L>
        </Col>
        <Col title="My Account">
          <L href="/signin">Sign In</L>
          <L href="/signup">Create Account</L>
          <L href="/dashboard">My Cart</L>
          <L href="/checkout">Checkout</L>
        </Col>
      </div>
      <div className="border-t border-sky-mist">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-ink/60 md:flex-row">
          <p>© {new Date().getFullYear()} {SHOP}. All rights reserved.</p>
          <p className="flex items-center gap-2"><Icon name="shield" className="h-4 w-4" /> Cash on Delivery · Secure online payment by SSLCOMMERZ</p>
        </div>
      </div>
    </footer>
  );
}
