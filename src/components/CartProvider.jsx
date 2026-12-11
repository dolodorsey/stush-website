'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartTotals } from '@/lib/stush-sale';

// STUSH bag (2026-12-11): customers add pieces without leaving the site.
// The bag lives in this browser; checkout hands the whole bag to Shopify in one
// step, where the Winter Sale discounts apply automatically.

const STORAGE_KEY = 'stush-bag-v1';
const MAX_QTY = 10;
const CartContext = createContext(null);

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(line => line && line.variantId && line.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    setLines(readStored());
    setReady(true);
    const sync = event => { if (event.key === STORAGE_KEY) setLines(readStored()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* private mode */ }
  }, [lines, ready]);

  useEffect(() => {
    document.documentElement.classList.toggle('stush-bag-open', open);
    if (!open) return undefined;
    const onKey = event => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const add = useCallback((item, { openBag = true } = {}) => {
    if (!item?.variantId) return;
    setLines(current => {
      const id = String(item.variantId);
      const existing = current.find(line => String(line.variantId) === id);
      if (existing) {
        return current.map(line => String(line.variantId) === id
          ? { ...line, quantity: Math.min(MAX_QTY, line.quantity + (item.quantity || 1)) }
          : line);
      }
      return [...current, { ...item, variantId: id, quantity: Math.min(MAX_QTY, item.quantity || 1) }];
    });
    setLastAdded(String(item.variantId));
    if (openBag) setOpen(true);
  }, []);

  const setQuantity = useCallback((variantId, quantity) => {
    const id = String(variantId);
    setLines(current => quantity <= 0
      ? current.filter(line => String(line.variantId) !== id)
      : current.map(line => String(line.variantId) === id ? { ...line, quantity: Math.min(MAX_QTY, quantity) } : line));
  }, []);

  const remove = useCallback(variantId => setQuantity(variantId, 0), [setQuantity]);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    return { lines, count, totals: cartTotals(lines), ready, open, setOpen, add, setQuantity, remove, clear, lastAdded };
  }, [lines, ready, open, add, setQuantity, remove, clear, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}

export async function startCheckout(lines) {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lines: lines.map(line => ({ productHandle: line.handle, variantId: line.variantId, quantity: line.quantity })),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.checkoutUrl) {
    const error = new Error(data.message || 'Checkout is unavailable. Please try again.');
    error.unavailable = data.unavailable || [];
    throw error;
  }
  return data.checkoutUrl;
}
