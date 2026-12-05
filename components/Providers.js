'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { api, resetToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { PROMO } from '@/lib/config';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export const lineKey = (i) => `${i.productId}|${i.variant}|${i.message}`;
const merge = (...lists) => {
  const map = new Map();
  lists.flat().forEach((i) => {
    const old = map.get(lineKey(i));
    map.set(lineKey(i), old ? { ...i, qty: Math.max(old.qty, i.qty) } : i);
  });
  return [...map.values()];
};
const readGuest = () => { try { return JSON.parse(localStorage.getItem('guestCart')) || []; } catch { return []; } };
const writeGuest = (items) => { try { localStorage.setItem('guestCart', JSON.stringify(items)); } catch {} };

export default function Providers({ children }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;
  const userId = user?.id || null;
  const [me, setMe] = useState(null);
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [settings, setSettings] = useState({ promo: PROMO });
  const lastUser = useRef(null);

  const toast = useCallback((text, type = 'ok') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const loadSettings = useCallback(() => api('/api/settings').then((s) => setSettings({ ...s, promo: s.promo || PROMO })).catch(() => {}), []);
  useEffect(() => { loadSettings(); }, [loadSettings]);

  useEffect(() => {
    if (isPending) return;
    let live = true;
    setReady(false);
    if (lastUser.current && lastUser.current !== userId) { setItems([]); resetToken(); }
    lastUser.current = userId;
    if (!userId) {
      setMe(null);
      setItems((cur) => merge(readGuest(), cur));
      setReady(true);
      return;
    }
    api('/api/me', { auth: true }).then((m) => live && setMe(m)).catch(() => live && setMe({ isAdmin: false }));
    api('/api/cart', { auth: true })
      .then((server) => {
        if (!live) return;
        const guest = readGuest();
        setItems((cur) => merge(server, guest, cur));
        writeGuest([]);
        setReady(true);
      })
      .catch(() => live && toast('Could not load your saved cart', 'error'));
    return () => { live = false; };
  }, [userId, isPending, toast]);

  useEffect(() => {
    if (!ready) return;
    if (!userId) { writeGuest(items); return; }
    const t = setTimeout(() => api('/api/cart', { method: 'PUT', body: { items }, auth: true }).catch(() => {}), 300);
    return () => clearTimeout(t);
  }, [items, ready, userId]);

  const addToCart = (product, { variant, qty = 1, message = '' } = {}) => {
    const v = product.variants?.find((x) => x.name === variant) || product.variants?.[0];
    const line = { productId: product._id, name: product.name, image: product.images?.[0] || '', variant: v?.name || '', price: v?.price ?? product.price, message: message.trim(), qty };
    setItems((cur) => {
      const found = cur.find((i) => lineKey(i) === lineKey(line));
      return found ? cur.map((i) => (i === found ? { ...i, price: line.price, qty: Math.min(20, i.qty + qty) } : i)) : [...cur, line];
    });
    toast(`${product.name} added to cart`);
  };
  const setQty = (key, qty) => setItems((cur) => cur.map((i) => (lineKey(i) === key ? { ...i, qty: Math.min(20, Math.max(1, qty)) } : i)));
  const remove = (key) => setItems((cur) => cur.filter((i) => lineKey(i) !== key));
  const clearCart = () => setItems([]);
  const logout = async () => {
    await authClient.signOut();
    resetToken();
    setItems([]);
    writeGuest([]);
    window.location.href = '/';
  };

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ user, me, isPending, items, ready, count, subtotal, addToCart, setQty, remove, clearCart, drawer, setDrawer, toast, settings, loadSettings, logout }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg ${t.type === 'error' ? 'bg-red-600' : 'bg-navy'}`}>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
