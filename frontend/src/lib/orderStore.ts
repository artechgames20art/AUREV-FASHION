import type { Order, OrderItem } from "@/lib/data";
import { buildReceiptMessage, whatsappReceiptLink } from "@/lib/receipt";

export type StoredOrder = {
  order: Order;
  items: OrderItem[];
  whatsapp: string;
  receipt: string;
};

export type StandaloneOrderItemInput = {
  productId?: number | null;
  productSlug?: string | null;
  productName?: string;
  name?: string;
  image?: string | null;
  size?: string;
  color?: string;
  quantity?: number;
};

export type StandaloneOrderInput = {
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
  notes?: string | null;
  paymentMethod?: string;
  items?: StandaloneOrderItemInput[];
};

const ORDER_COOKIE_PREFIX = "aurev_order_";
const MAX_COOKIE_VALUE_LENGTH = 3800;

export function orderCookieName(orderNumber: string): string {
  return `${ORDER_COOKIE_PREFIX}${orderNumber.replace(/[^a-zA-Z0-9-]/g, "")}`;
}

export function isOrderCookieName(name: string): boolean {
  return name.startsWith(ORDER_COOKIE_PREFIX);
}

export function generateOrderNumber(now = new Date()): string {
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `AUREV-${ymd}-${random}`;
}

export function createStoredOrder(input: StandaloneOrderInput): StoredOrder {
  const items: OrderItem[] = (input.items ?? []).map((item, index) => ({
    id: index,
    productName: item.productName || item.name || "AUREV Piece",
    size: item.size || "M",
    color: item.color || "Midnight Black",
    quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
    image: item.image ?? null,
    productSlug: item.productSlug ?? null,
  }));

  const order: Order = {
    id: Date.now(),
    orderNumber: generateOrderNumber(),
    customerName: (input.customerName ?? "").trim(),
    phone: (input.phone ?? "").trim(),
    address: (input.address ?? "").trim(),
    city: (input.city ?? "").trim(),
    notes: input.notes?.trim() ? input.notes.trim() : null,
    paymentMethod: input.paymentMethod === "advance" ? "advance" : "cod",
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    status: "Pending Confirmation",
    createdAt: new Date().toISOString(),
  };

  return {
    order,
    items,
    whatsapp: whatsappReceiptLink(order, items),
    receipt: buildReceiptMessage(order, items),
  };
}

export function validateStandaloneOrder(input: StandaloneOrderInput): string | null {
  if (!input.customerName || input.customerName.trim().length < 3) return "Customer name is required.";
  if (!input.phone || input.phone.replace(/\D/g, "").length < 10) return "A valid phone number is required.";
  if (!input.address || input.address.trim().length < 8) return "Delivery address is required.";
  if (!input.city || input.city.trim().length < 2) return "City is required.";
  if (!Array.isArray(input.items) || input.items.length === 0) return "Your cart is empty.";
  return null;
}

export function encodeStoredOrder(stored: StoredOrder): string | null {
  try {
    // Keep cookies small: the WhatsApp link and receipt are deterministic and
    // are rebuilt on decode instead of being stored a second time.
    const encoded = encodeURIComponent(JSON.stringify({ order: stored.order, items: stored.items }));
    return encoded.length <= MAX_COOKIE_VALUE_LENGTH ? encoded : null;
  } catch {
    return null;
  }
}

export function decodeStoredOrder(value: string | undefined): StoredOrder | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Pick<StoredOrder, "order" | "items">;
    if (!parsed.order?.orderNumber || !Array.isArray(parsed.items)) return null;
    return {
      order: parsed.order,
      items: parsed.items,
      whatsapp: whatsappReceiptLink(parsed.order, parsed.items),
      receipt: buildReceiptMessage(parsed.order, parsed.items),
    };
  } catch {
    return null;
  }
}
