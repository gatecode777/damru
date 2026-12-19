"use client";

import MenuItemCard from "./MenuItemCard";
import { useCart } from "@/lib/CartContext";
import type { MenuCategory, MenuItem } from "@/lib/useMenuData";
import { MenuListSkeleton } from "@/components/website/Skeletons";
import Link from "next/link";

interface MenuClientProps {
  categories: MenuCategory[];
  activeCategoryId: string | null;
  /** Items of the active category; null while that category is still loading. */
  items: MenuItem[] | null;
  itemsFailed: boolean;
  onSelect: (categoryId: string) => void;
  onPrefetch: (categoryId: string) => void;
}

export default function MenuClient({ categories, activeCategoryId, items, itemsFailed, onSelect, onPrefetch }: MenuClientProps) {
  const { totalItems } = useCart();
  const activeCategory = categories.find(c => c._id === activeCategoryId) ?? null;
  const filteredItems = items ?? [];

  return (
    <>
      {/* ── Category filter bar ── */}
      <section className="filter-section">
        <div className="filter-container">
          {categories.length === 0 ? (
            <span style={{ fontFamily: "Poppins, sans-serif", fontSize: "0.85rem", color: "#aaa" }}>
              No categories available yet.
            </span>
          ) : (
            categories.map(cat => (
              <button
                type="button"
                key={cat._id}
                onPointerEnter={() => onPrefetch(cat._id)}
                onPointerDown={() => onPrefetch(cat._id)}
                onClick={() => cat._id !== activeCategoryId && onSelect(cat._id)}
                className={`filter-btn${activeCategory?._id === cat._id ? " active" : ""}`}
                style={{ fontFamily: "inherit" }}
              >
                {cat.name}
              </button>
            ))
          )}
        </div>
      </section>

      {/* ── Category title & description ── */}
      {activeCategory && (
        <div className="page-title-section">
          <h2 className="category-heading">{activeCategory.name}</h2>
          {activeCategory.description && (
            <p>{activeCategory.description}</p>
          )}
        </div>
      )}

      {/* ── Menu items ── */}
      {items === null ? (
        itemsFailed ? (
          <p style={{ textAlign: "center", padding: "60px 20px", fontFamily: "Poppins, sans-serif", color: "#666" }}>
            Couldn&apos;t load this category.{" "}
            <button type="button" onClick={() => activeCategoryId && onSelect(activeCategoryId)} style={{ color: "#e67e22", background: "none", border: 0, cursor: "pointer", font: "inherit" }}>Try again</button>
          </p>
        ) : <MenuListSkeleton />
      ) : filteredItems.length === 0 ? (
        <div className="menu-empty" style={{
          textAlign: "center",
          padding: "60px 20px",
          background: "#fff9f4",
          borderRadius: "16px",
          border: "1px dashed #e67e22",
          maxWidth: "600px",
          margin: "40px auto",
          boxShadow: "0 4px 20px rgba(230, 126, 34, 0.05)"
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "16px", color: "#e67e22" }}>🍽️</div>
          <h3 style={{
            fontFamily: "Playfair Display, Georgia, serif",
            fontSize: "1.5rem",
            color: "#333",
            marginBottom: "8px"
          }}>
            {activeCategory ? activeCategory.name : "Menu Items"} Coming Soon
          </h3>
          <p style={{
            fontFamily: "Inter, sans-serif",
            color: "#666",
            fontSize: "0.95rem",
            margin: 0
          }}>
            {activeCategory
              ? `We are currently crafting delicious items for ${activeCategory.name}. Check back soon!`
              : "No menu items available."}
          </p>
        </div>
      ) : (
        <section className="menu-parent">
          <div className="menu-container">
            {filteredItems.map((item, i) => (
              <MenuItemCard
                key={item._id}
                menuItemId={item._id}
                name={item.name}
                description={item.description}
                image={item.image}
                basePrice={item.basePrice}
                variantType={item.variantType}
                variants={item.variants}
                isVeg={item.isVeg}
                reverse={i % 2 !== 0}
                rewardBadge={item.rewardBadge}
              />
            ))}
          </div>
        </section>
      )}

      {totalItems > 0 && (
        <Link href="/cart" className="floating-cart-btn" aria-label="Go to cart">
          <i className="ri-shopping-cart-2-line" />
          <span className="floating-cart-badge">{totalItems}</span>
          <span className="floating-cart-tooltip">View Cart</span>
        </Link>
      )}
    </>
  );
}
