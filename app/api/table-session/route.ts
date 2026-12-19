import { NextRequest, NextResponse } from "next/server";
import { verifyTableToken } from "@/lib/tableAuth";

// Client-side replacement for the old server-side check in menu/page.tsx, so the menu page
// can be static. Never cached: an admin regenerating a QR must invalidate old tokens at once.
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t") ?? "";
  const table = token ? await verifyTableToken(token) : null;
  return NextResponse.json(table ? { table } : { table: null }, {
    status: table ? 200 : 404,
    headers: { "Cache-Control": "no-store" },
  });
}
