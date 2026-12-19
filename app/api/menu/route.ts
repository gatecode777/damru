import { NextRequest, NextResponse } from "next/server";
import { getPublicMenu } from "@/lib/menuData";
import { buildRewardBadges, getBadgeRules } from "@/lib/rewards/earnRules";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};
// Short CDN window: the payload carries Damru reward badges, which follow
// admin rule changes. Menu data itself is still served from getPublicMenu's
// 5-minute server cache, so origin cost is unchanged.
const PUBLIC_CACHE = "public, s-maxage=60, stale-while-revalidate=300";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

// No query: full menu (mobile app). ?category=<id|slug|first>: all categories, but only that
// category's items (unknown key falls back to the first category); activeCategoryId says which.
export async function GET(req: NextRequest) {
  try {
    // Two independent Data Cache reads: run them together instead of back to back.
    const [{ categories, items }, rules] = await Promise.all([getPublicMenu(), getBadgeRules().catch(() => [])]);
    const key = req.nextUrl.searchParams.get("category");
    const active = key ? (categories.find(c => c._id === key || c.slug === key) ?? categories[0]) : undefined;
    const list = key ? items.filter(i => i.category === active?._id) : items;
    const badges = buildRewardBadges(rules, list);
    return NextResponse.json(
      {
        categories: categories.map(({ _id, name, slug, description, sortOrder }) => ({ _id, name, slug, description, sortOrder })),
        ...(key ? { activeCategoryId: active?._id ?? null } : {}),
        items: list.map(({ _id, name, description, image, price, hasVariants, category, isVeg, basePrice, variantType, variants, sortOrder }) => ({
          _id, name, description, image, price, hasVariants, category, isVeg,
          // Added for the website menu page, which renders from this endpoint client-side.
          basePrice, variantType, variants, sortOrder,
          rewardBadge: badges.get(_id) ?? null,
        })),
      },
      { headers: { ...CORS, "Cache-Control": PUBLIC_CACHE } }
    );
  } catch (error) {
    console.error("[/api/menu] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch menu data" },
      { status: 500, headers: { ...CORS, "Cache-Control": "no-store" } }
    );
  }
}
