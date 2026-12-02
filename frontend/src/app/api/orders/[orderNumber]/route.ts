import { NextRequest, NextResponse } from "next/server";
import { decodeStoredOrder, orderCookieName } from "@/lib/orderStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND = process.env.AUREV_BACKEND;

type Params = { params: Promise<{ orderNumber: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { orderNumber } = await params;

  if (BACKEND) {
    try {
      const response = await fetch(`${BACKEND}/api/orders/${encodeURIComponent(orderNumber)}`, {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const text = await response.text();
      return new NextResponse(text, {
        status: response.status,
        headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
      });
    } catch {
      // Fall through to the browser-held receipt when the local backend is off.
    }
  }

  const stored = decodeStoredOrder(request.cookies.get(orderCookieName(orderNumber))?.value);
  if (!stored) {
    return NextResponse.json({ ok: false, error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, ...stored });
}
