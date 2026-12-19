import "@/styles/website/skeleton.css";

// Pure presentational (no hooks) so they work in loading.tsx and in client components.
const Bar = ({ w = "100%", h = 14, r }: { w?: number | string; h?: number; r?: number }) => (
  <span className="sk" style={{ width: w, height: h, ...(r ? { borderRadius: r } : {}) }} />
);

/** Same section class as the real menu hero, so height is identical (no CLS). */
export function HeroSkeleton({ className = "menusoup-hero" }: { className?: string }) {
  return (
    <section className={className} aria-hidden="true" style={{ alignItems: "center", justifyContent: "center" }}>
      <div className="sk-hero-content">
        <Bar w="70%" h={44} />
        <Bar w="90%" h={16} />
        <Bar w={160} h={46} r={30} />
      </div>
    </section>
  );
}

export function MenuCategorySkeleton({ count = 6 }: { count?: number }) {
  return (
    <section className="filter-section" aria-hidden="true">
      <div className="filter-container">
        {Array.from({ length: count }, (_, i) => <Bar key={i} w={100 + (i % 3) * 20} h={38} r={20} />)}
      </div>
    </section>
  );
}

export function MenuCardSkeleton({ reverse = false }: { reverse?: boolean }) {
  return (
    <div className={`menu-card-m${reverse ? " reverse" : ""}`} aria-hidden="true">
      <div className="menu-info sk-menu-info">
        <Bar w={120} h={18} />
        <Bar w="70%" h={34} />
        <Bar h={14} />
        <Bar w="85%" h={14} />
        <Bar w={180} h={44} r={24} />
      </div>
      <div className="menu-img-box"><span className="sk sk-menu-img" /></div>
    </div>
  );
}

export function MenuListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <section className="menu-parent" aria-label="Loading menu">
      <div className="menu-container">
        {Array.from({ length: count }, (_, i) => <MenuCardSkeleton key={i} reverse={i % 2 !== 0} />)}
      </div>
    </section>
  );
}

export function CartDrawerSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="sk-page" aria-label="Loading cart" role="status">
      {Array.from({ length: rows }, (_, i) => (
        <div className="sk-row" key={i}>
          <Bar w={72} h={72} r={10} />
          <div className="sk-stack"><Bar w="60%" h={16} /><Bar w="30%" h={14} /></div>
          <Bar w={80} h={32} r={16} />
        </div>
      ))}
      <Bar h={48} r={24} />
    </div>
  );
}

export function OrderTrackingSkeleton({ items = 2 }: { items?: number }) {
  return (
    <div className="sk-page" aria-label="Loading order" role="status">
      <Bar w="40%" h={24} />
      <div className="sk-row">{[0, 1, 2, 3].map(i => <Bar key={i} w="25%" h={10} />)}</div>
      {Array.from({ length: items }, (_, i) => (
        <div className="sk-row" key={i}>
          <Bar w={56} h={56} r={8} />
          <div className="sk-stack"><Bar w="55%" h={16} /><Bar w="25%" h={12} /></div>
          <Bar w={60} h={16} />
        </div>
      ))}
    </div>
  );
}
