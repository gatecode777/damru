"use client";
import { useCallback, useEffect, useState } from "react";

export type MenuCategory = { _id: string; name: string; slug: string; description: string; sortOrder: number };
export type MenuItem = {
  _id: string; name: string; description: string; image?: string; basePrice: number;
  variantType: string; variants: { label: string; price: number }[]; isVeg: boolean;
  category: string; sortOrder: number;
  rewardBadge?: { damru: number; basis: string; label: string; shortLabel?: string; detailLabel?: string } | null;
};
type Payload = { categories: MenuCategory[]; activeCategoryId: string | null; items: MenuItem[] };
type Store = { categories: MenuCategory[]; byCat: Record<string, { items: MenuItem[]; at: number }>; alias: Record<string, string> };

// Category-wise fetch with a tiny stale-while-revalidate cache (memory + sessionStorage): each
// category is requested once, repeat taps/visits render instantly, and entries older than
// STALE_MS refresh in the background. Chosen over SWR/React Query for a single endpoint.
const KEY = "damru:menu:v2";
const STALE_MS = 5 * 60_000;
let store: Store | null = null;
const inflight = new Map<string, Promise<Payload>>();

function readStore(): Store {
  if (!store) { try { store = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { store = null; } }
  return (store ??= { categories: [], byCat: {}, alias: {} });
}

function fetchCategory(key: string): Promise<Payload> {
  let p = inflight.get(key);
  if (!p) {
    p = fetch(`/api/menu?category=${encodeURIComponent(key)}`)
      .then(r => { if (!r.ok) throw new Error(`menu ${r.status}`); return r.json() as Promise<Payload>; })
      .then(d => {
        const s = readStore();
        s.categories = d.categories;
        if (d.activeCategoryId) { s.byCat[d.activeCategoryId] = { items: d.items, at: Date.now() }; s.alias[key] = d.activeCategoryId; }
        try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota/private mode */ }
        return d;
      })
      .finally(() => { inflight.delete(key); });
    inflight.set(key, p);
  }
  return p;
}

/** Categories + the items of the selected category only. `select` fetches a category on demand. */
export function useMenu(initialKey?: string) {
  const [categories, setCategories] = useState<MenuCategory[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [byCat, setByCat] = useState<Store["byCat"]>({});
  const [error, setError] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const select = useCallback((key: string, isInitial = false) => {
    setFailed(null);
    const s = readStore();
    const id = s.byCat[key] ? key : s.alias[key];
    if (id && s.byCat[id]) {
      setCategories(s.categories);
      setByCat({ ...s.byCat });
      setActiveId(prev => (isInitial ? prev ?? id : id));
      if (Date.now() - s.byCat[id].at < STALE_MS) return;
    } else if (!isInitial) setActiveId(key); // highlight at once; items show a skeleton until they arrive
    fetchCategory(key)
      .then(d => {
        setCategories(d.categories);
        setByCat({ ...readStore().byCat });
        setActiveId(prev => prev ?? d.activeCategoryId);
      })
      .catch(() => { if (readStore().categories.length) setFailed(key); else setError(true); });
  }, []);

  /** Warm a category's cache (hover/touch) so the tap that follows finds it ready. */
  const prefetch = useCallback((key: string) => {
    const e = readStore().byCat[key];
    if (!e || Date.now() - e.at >= STALE_MS) fetchCategory(key).catch(() => {});
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage cache is client-only; reading it during render would break hydration
  useEffect(() => { select(initialKey || "first", true); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { categories, activeId, items: activeId ? byCat[activeId]?.items ?? null : null, select, prefetch, error, itemsFailed: failed !== null && failed === activeId };
}
