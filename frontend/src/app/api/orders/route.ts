import { NextRequest, NextResponse } from "next/server";
import {
  createStoredOrder,
  decodeStoredOrder,
  encodeStoredOrder,
  isOrderCookieName,
  orderCookieName,
  validateStandaloneOrder,
  type StandaloneOrderInput,
} from "@/lib/orderStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND = process.env.AUREV_BACKEND;

async function proxyToBackend(request: NextRequest, body?: string): Promise<NextResponse | null> {
  if (!BACKEND) return null;
  try {
    const response = await fetch(`${BACKEND}/api/orders`, {
      method: request.method,
      headers: { "Content-Type": "application/json" },
      body: request.method === "POST" ? body : undefined,
      cache: "no-store",
    });
    const text = await response.text();
    return new NextResponse(text, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const proxied = await proxyToBackend(request, rawBody);
  if (proxied) return proxied;

  let input: StandaloneOrderInput = {};
  try {
    input = JSON.parse(rawBody) as StandaloneOrderInput;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid order details." }, { status: 400 });
  }

  const validationError = validateStandaloneOrder(input);
  if (validationError) {
    return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
  }

  const stored = createStoredOrder(input);
  const response = NextResponse.json({
    ok: true,
    orderNumber: stored.order.orderNumber,
    whatsapp: stored.whatsapp,
    receipt: stored.receipt,
    order: stored.order,
    items: stored.items,
  });

  // Vercel has no separate always-on database process in this deployment. Keep
  // the receipt on the shopper's own device so its receipt page and history
  // continue to work after checkout. The WhatsApp receipt is still generated
  // immediately and the local Express deployment continues to use SQLite.
  const encoded = encodeStoredOrder(stored);
  if (encoded) {
    response.cookies.set(orderCookieName(stored.order.orderNumber), encoded, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}

export async function GET(request: NextRequest) {
  const proxied = await proxyToBackend(request);
  if (proxied) return proxied;

  const orders = request.cookies
    .getAll()
    .filter((cookie) => isOrderCookieName(cookie.name))
    .map((cookie) => decodeStoredOrder(cookie.value)?.order)
    .filter((order): order is NonNullable<typeof order> => Boolean(order))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? 50);
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 50) : 50;
  return NextResponse.json({ ok: true, orders: orders.slice(0, limit) });
}
