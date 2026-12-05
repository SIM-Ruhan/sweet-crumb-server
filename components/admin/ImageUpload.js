'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from '../Providers';

export default function ImageUpload({ onUpload, label = 'Upload image' }) {
  const { toast } = useStore();
  const [busy, setBusy] = useState(false);
  const change = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return toast('Image must be under 4 MB', 'error');
    setBusy(true);
    try {
      const body = new FormData();
      body.append('image', file);
      onUpload((await api('/api/admin/upload', { method: 'POST', body, auth: true })).url);
    } catch (err) { toast(err.message, 'error'); }
    setBusy(false);
  };
  return (
    <label className="inline-block cursor-pointer rounded-full border-2 border-dashed border-navy/30 px-4 py-2 text-xs font-bold text-navy focus-within:ring-2 focus-within:ring-rose-brand">
      {busy ? 'Uploading...' : label}
      <input type="file" accept="image/*" className="sr-only" onChange={change} disabled={busy} />
    </label>
  );
}
