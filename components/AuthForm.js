'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { safeNext } from '@/lib/config';
import { useStore } from './Providers';
import { btnLine, btnPink, input } from './ui';

export default function AuthForm({ mode }) {
  const signup = mode === 'signup';
  const { toast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState('/');
  useEffect(() => setNext(safeNext(new URLSearchParams(window.location.search).get('next'))), []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { error } = signup ? await authClient.signUp.email(form) : await authClient.signIn.email({ email: form.email, password: form.password });
    if (error) { toast(error.message || 'Could not sign you in', 'error'); setBusy(false); return; }
    window.location.href = next;
  };
  const google = async () => {
    const { error } = await authClient.signIn.social({ provider: 'google', callbackURL: next });
    if (error) toast(error.message || 'Google sign in is not available', 'error');
  };
  const field = (key, label, type, extra = {}) => (
    <label className="block text-sm font-bold text-navy">{label}
      <input className={`${input} mt-1 font-normal`} type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...extra} />
    </label>
  );

  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-center font-display text-3xl font-semibold text-navy">{signup ? 'Create account' : 'Welcome back'}</h1>
      <button onClick={google} className={btnLine + ' mt-6 w-full'}>Continue with Google</button>
      <p className="my-4 text-center text-xs text-ink/50">or use email</p>
      <form onSubmit={submit} className="space-y-3">
        {signup && field('name', 'Name', 'text', { autoComplete: 'name' })}
        {field('email', 'Email', 'email', { autoComplete: 'email' })}
        {field('password', 'Password', 'password', { minLength: 8, autoComplete: signup ? 'new-password' : 'current-password' })}
        <button disabled={busy} className={btnPink + ' w-full'}>{busy ? 'Please wait...' : signup ? 'Sign Up' : 'Sign In'}</button>
      </form>
      <p className="mt-4 text-center text-sm">
        {signup ? 'Already have an account? ' : 'New here? '}
        <Link className="font-bold text-rose-brand" href={`${signup ? '/signin' : '/signup'}?next=${encodeURIComponent(next)}`}>{signup ? 'Sign In' : 'Create one'}</Link>
      </p>
    </div>
  );
}
