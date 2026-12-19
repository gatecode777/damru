"use client";
import { useEffect, useState } from "react";

export type MenuCategory = { _id: string; name: string; slug: string; description: string; sortOrder: number };
export type MenuItem = {
  _id: string; name: string; description: string; image?: string; basePrice: number;
  variantType: string; variants: { label: string; price: number }[]; isVeg: boolean;
  category: string; sortOrder: number;
  rewardBadge?: { damru: number; basis: string; label: string; shortLabel?: string; detailLabel?: string } | null;
};
type Menu = { categories: MenuCategory[]; items: MenuItem[] };

// Tiny stale-while-revalidate cache (memory + sessionStorage): repeat visits render the menu
// instantly from cache and refresh in the background once older than STALE_MS. Chosen over
// adding SWR/React Query for a single endpoint.
const KEY = "damru:menu:v1";
const STALE_MS = 5 * 60_000;
let mem: { data: Menu; at: number } | null = null;
let inflight: Promise<Menu> | null = null;

function load(): Promise<Menu> {
  inflight ??= fetch("/api/menu")
    .then(r => { if (!r.ok) throw new Error(`menu ${r.status}`); return r.json() as Promise<Menu>; })
    .then(data => {
      mem = { data, at: Date.now() };
      try { sessionStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* quota/private mode */ }
      return data;
    })
    .finally(() => { inflight = null; });
  return inflight;
}

export function useMenuData() {
  const [data, setData] = useState<Menu | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    if (!mem) { try { mem = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { mem = null; } }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cache is client-only; reading it during render would break hydration
    if (mem) setData(mem.data);
    if (!mem || Date.now() - mem.at > STALE_MS) {
      load().then(d => live && setData(d)).catch(() => live && !mem && setError(true));
    }
    return () => { live = false; };
  }, []);

  return { data, error };
}
