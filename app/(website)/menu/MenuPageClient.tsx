"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import MenuClient from "./MenuClient";
import { useMenu } from "@/lib/useMenuData";
import { MenuCategorySkeleton, MenuListSkeleton } from "@/components/website/Skeletons";

type Table = { tableId: string; tableNumber: string; tableName?: string; token: string };

export function MenuHero({ table }: { table?: Table | null }) {
  return (
    <section className="menusoup-hero">
      <div className="souphero-overlay" />
      <div className="herosoup-content">
        {table ? (
          <>
            <h1 className="reveal-text">Welcome to Table {table.tableNumber}</h1>
            <p className="fade-in-text">Scan successful. Select your dishes and complete checkout to place orders directly to your table.</p>
          </>
        ) : (
          <>
            <h1 className="reveal-text">Our Delicious Menu</h1>
            <p className="fade-in-text">Explore a variety of flavors crafted with passion, freshness, and perfection.</p>
          </>
        )}
        <a href="#reservation" className="btn-booksoup floating">Book Your Seat</a>
      </div>
    </section>
  );
}

/** Prerendered into the static HTML: real hero text + skeletons sized like the real menu. */
export function MenuShell() {
  return (<><MenuHero /><MenuCategorySkeleton /><MenuListSkeleton /></>);
}

export default function MenuPageClient() {
  const params = useSearchParams();
  const token = params.get("t");
  const { categories, activeId, items, select, prefetch, error, itemsFailed } = useMenu(params.get("category") ?? undefined);
  const [table, setTable] = useState<Table | null>(null);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!token) return;
    let live = true;
    fetch(`/api/table-session?t=${encodeURIComponent(token)}`)
      .then(async r => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!live) return;
        if (ok && body.table) {
          const t = { ...body.table, token };
          setTable(t);
          sessionStorage.setItem("dinein_table", JSON.stringify(t));
          window.dispatchEvent(new Event("dinein-session-updated"));
        } else setInvalid(true);
      })
      .catch(() => { /* offline: leave the normal menu visible */ });
    return () => { live = false; };
  }, [token]);

  if (invalid) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#faf9f6", padding: "40px 20px" }}>
        <div style={{ maxWidth: 460, width: "100%", background: "#fff", border: "1.5px solid #fed7aa", padding: 40, borderRadius: 24, textAlign: "center", boxShadow: "0 10px 30px rgba(234, 88, 12, 0.05)" }}>
          <div style={{ fontSize: 64, marginBottom: 15 }}>⚠️</div>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: "1.6rem", fontWeight: 800, color: "#111827", marginBottom: 10 }}>Invalid QR Code</h2>
          <p style={{ fontFamily: "DM Sans, sans-serif", fontSize: "0.95rem", color: "#4b5563", lineHeight: 1.6, marginBottom: 25 }}>
            This table QR code link is expired, regenerated, or invalid. Please ask our restaurant staff/waiter for assistance.
          </p>
          <a href="/menu" style={{ display: "inline-block", background: "linear-gradient(135deg, #f97316, #ea580c)", color: "#fff", textDecoration: "none", padding: "12px 28px", borderRadius: 30, fontSize: "0.9rem", fontWeight: 600, boxShadow: "0 4px 15px rgba(249, 115, 22, 0.25)" }}>
            Browse Menu Anyway
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <MenuHero table={table} />
      {categories ? (
        <MenuClient categories={categories} activeCategoryId={activeId} items={items} itemsFailed={itemsFailed} onSelect={select} onPrefetch={prefetch} />
      ) : error ? (
        <p style={{ textAlign: "center", padding: "60px 20px", fontFamily: "Poppins, sans-serif", color: "#666" }}>
          Couldn&apos;t load the menu. <a href="/menu" style={{ color: "#e67e22" }}>Try again</a>
        </p>
      ) : (
        <><MenuCategorySkeleton /><MenuListSkeleton /></>
      )}
    </>
  );
}
