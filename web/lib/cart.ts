'use client';

import { useSyncExternalStore } from 'react';

export interface CartItem {
  slug: string;
  size: string;
  qty: number;
}

const KEY = 'bg_cart';
const EMPTY: CartItem[] = [];
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function read(): CartItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    let items = EMPTY;
    try {
      const v = JSON.parse(raw ?? '[]');
      if (Array.isArray(v)) items = v;
    } catch {}
    cache = { raw, items };
  }
  return cache.items;
}

export function setCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items.filter((i) => i.qty > 0)));
  window.dispatchEvent(new Event('bg_cart'));
}

export function addToCart(slug: string, size: string) {
  const items = read().map((i) => ({ ...i }));
  const hit = items.find((i) => i.slug === slug && i.size === size);
  if (hit) hit.qty = Math.min(hit.qty + 1, 10);
  else items.push({ slug, size, qty: 1 });
  setCart(items);
}

function subscribe(cb: () => void) {
  window.addEventListener('bg_cart', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('bg_cart', cb);
    window.removeEventListener('storage', cb);
  };
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
