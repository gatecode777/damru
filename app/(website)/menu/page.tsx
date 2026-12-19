import type { Metadata } from "next";
import { Suspense } from "react";
import "@/styles/website/menu.css";
import ReservationForm from "../ReservationForm";
import MenuPageClient, { MenuShell } from "./MenuPageClient";

export const metadata: Metadata = {
  title: "Our Menu | Menu",
  description: "Explore Our Menu at Damru By Namo — fresh, authentic flavors crafted with passion.",
};

// Static shell. Menu data, ?category= and the table-QR token (?t=) are resolved client-side
// (/api/menu is CDN-cached, /api/table-session verifies the token), so no request waits on
// a cold serverless function + Atlas connection before first paint.
export default function MenuPage() {
  return (
    <main>
      <Suspense fallback={<MenuShell />}>
        <MenuPageClient />
      </Suspense>

      <section className="reservation-section" id="reservation">
        <div className="res-container">
          <div style={{ marginBottom: 28 }}>
            <h2 className="res-main-title">Make a Reservation</h2>
            <p className="res-sub-text">Get in touch with the restaurant</p>
          </div>
          <ReservationForm />
        </div>
      </section>
    </main>
  );
}
