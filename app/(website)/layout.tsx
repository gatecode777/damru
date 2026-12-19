import type { Metadata } from "next";
import Script from "next/script";
import { getSettings } from "@/lib/getSettings";
import SiteHeader from "@/components/website/SiteHeader";
import SiteFooter from "@/components/website/SiteFooter";
import { CartProvider } from "@/lib/CartContext";
import { RewardsProvider } from "@/lib/rewards/RewardsProvider";
import TopNavigationProgress from "@/components/TopNavigationProgress";
import { Suspense } from "react";
import { WebsiteToastProvider } from "@/components/website/Toast";

import "@/styles/website/header.css";
import "@/styles/website/style.css";
import "@/styles/website/footer.css";

// ISR instead of force-dynamic: public pages are served from the static cache and refreshed
// at most every 5 minutes (same window as getSettings, so maintenance mode still propagates).
// Routes that read searchParams/cookies (menu, blog list, profile) remain dynamic on their own.
export const revalidate = 300;

const EXTERNAL_CSS = [
  "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Poppins:wght@300;400;500;600&display=swap",
  "https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css",
];

export const metadata: Metadata = {
  title: {
    default: "Damru By Namo | Restaurant & Banquet, Jaipur",
    template: "%s | Damru By Namo",
  },
  description:
    "Damru By Namo — Jaipur's finest restaurant and banquet hall. Authentic Indian cuisine, corporate events, weddings, and family celebrations across 3 locations.",
  keywords: ["restaurant Jaipur", "banquet hall Jaipur", "Damru By Namo", "Indian food Jaipur"],
  openGraph: {
    title: "Damru By Namo | Restaurant & Banquet, Jaipur",
    description: "Authentic Indian cuisine and banquet services in Jaipur.",
    type: "website",
  },
  icons: {
    icon: "/assets/images/favicon.png",
  },
};

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  // Maintenance mode — show message to all website visitors
  if (settings.maintenanceMode) {
    return (
      <html lang="en"><body>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, background: "#fff7ed", fontFamily: "Poppins,sans-serif" }}>
          <img src="/assets/images/damru.png" alt="Damru" style={{ width: 100, marginBottom: 8 }} />
          <h1 style={{ color: "#e67e22", fontSize: "2rem", fontWeight: 700, margin: 0 }}>Under Maintenance</h1>
          <p style={{ color: "#6b7280", fontSize: "1rem", maxWidth: 400, textAlign: "center", margin: 0 }}>{settings.maintenanceMsg || "We'll be back soon!"}</p>
          <p style={{ color: "#aaa", fontSize: "0.85rem" }}>— {settings.siteName} Team</p>
        </div>
      </body></html>
    );
  }

  return (
    <WebsiteToastProvider>
      <Suspense fallback={null}>
        <TopNavigationProgress />
      </Suspense>
      {/* Fonts & icon libraries: injected by script so they never block first paint
          (a <link rel="stylesheet"> here is render-blocking and chains to 3 CDNs). */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <script dangerouslySetInnerHTML={{ __html: `${JSON.stringify(EXTERNAL_CSS)}.forEach(function(h){var l=document.createElement("link");l.rel="stylesheet";l.href=h;document.head.appendChild(l)})` }} />
      <noscript>
        {EXTERNAL_CSS.map(href => <link key={href} rel="stylesheet" href={href} />)}
      </noscript>

      {/* Header */}
      <CartProvider>
        <RewardsProvider>
          <SiteHeader />

          {/* Page content */}
          <div className="damru-theme-wrapper">
            {children}
          </div>

          {/* Footer */}
          <SiteFooter />
        </RewardsProvider>
      </CartProvider>

      {/* JS for animations (wheel, sliders etc.) */}
      <Script src="/js/main.js" strategy="afterInteractive" />
    </WebsiteToastProvider>
  );
}
