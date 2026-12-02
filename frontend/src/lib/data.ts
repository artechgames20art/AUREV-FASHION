// AUREV FASHION — data layer for the Next.js frontend
// Locally, data is served by the Express/SQLite backend via the JSON API.
// On Vercel (where no separate Express process exists), the same catalogue is
// bundled with the frontend and orders are kept in the shopper's browser, so
// the public storefront remains fully usable from its permanent URL.
import { cookies } from "next/headers";
import { getLocalCategories, getLocalProduct, getLocalProducts, getLocalRelated } from "@/lib/catalog";
import {
  createStoredOrder,
  decodeStoredOrder,
  isOrderCookieName,
  orderCookieName,
  type StandaloneOrderInput,
} from "@/lib/orderStore";
import type { CartLineInput } from "@/lib/types";

export type ProductColor = { name: string; hex: string };
export type Category = {
  id: string;
  name: string;
  slug: string;
  tagline?: string | null;
  sortOrder?: number;
};
export type Product = {
  id: number;
  slug: string;
  name: string;
  image: string;
  sizes: string[];
  colors: ProductColor[];
  gender: string;
  featured: boolean;
  availability?: string;
  description?: string;
  details?: string[];
  collection?: string | null;
  category?: { name: string; slug: string } | null;
};
export type ProductWithCategory = Product;
export type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  notes: string | null;
  paymentMethod: "cod" | "advance";
  itemCount: number;
  status: string;
  createdAt: string;
};
export type OrderItem = {
  id: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  image?: string | null;
  productSlug?: string | null;
};

// Server-side fetch needs an absolute URL (Node has no relative-URL base).
// AUREV_BACKEND is set for the local merged setup. It is intentionally not
// defaulted on Vercel: absence of the variable selects the bundled catalogue.
const BACKEND = process.env.AUREV_BACKEND;
const USE_BACKEND = Boolean(BACKEND);

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BACKEND) throw new Error("Express backend is not configured.");
  const url = path.startsWith("http") ? path : `${BACKEND}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({ ok: false, error: "Invalid response." }));
  if (!res.ok || data.ok === false) {
    const msg = (data as { error?: string }).error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function getCategories(): Promise<Category[]> {
  if (!USE_BACKEND) return getLocalCategories();
  try {
    const data = await api<{ categories: Category[] }>("/api/categories");
    return data.categories.map((c) => ({
      id: c.slug,
      name: c.name,
      slug: c.slug,
      tagline: c.tagline || "",
      sortOrder: c.sortOrder ?? 0,
    }));
  } catch (error) {
    console.error("[data] getCategories", error);
    return [] as Category[];
  }
}

export async function getProducts(opts?: {
  categorySlug?: string;
  gender?: string;
  featuredOnly?: boolean;
  query?: string;
  limit?: number;
}): Promise<ProductWithCategory[]> {
  if (!USE_BACKEND) return getLocalProducts(opts);
  try {
    const params = new URLSearchParams();
    const slug = opts?.categorySlug && opts.categorySlug !== "all" ? opts.categorySlug : undefined;
    if (slug) params.set("collection", slug);
    if (opts?.query && opts.query.trim()) params.set("q", opts.query.trim());
    if (opts?.featuredOnly) params.set("featured", "1");
    if (opts?.limit) params.set("limit", String(opts.limit));
    const qs = params.toString();
    const data = await api<{ products: Product[] }>(`/api/products${qs ? `?${qs}` : ""}`);
    let list = data.products.map((p) => ({ ...p, category: p.category ?? null }));
    if (opts?.gender && opts.gender !== "all") {
      list = list.filter((p) => p.gender === opts.gender || p.gender === "unisex");
    }
    return list;
  } catch (error) {
    console.error("[data] getProducts", error);
    return [] as ProductWithCategory[];
  }
}

export async function getProduct(slug: string): Promise<ProductWithCategory | null> {
  if (!USE_BACKEND) return getLocalProduct(slug);
  try {
    const data = await api<{ product: ProductWithCategory }>(`/api/products/${slug}`);
    return data.product ?? null;
  } catch (error) {
    console.error("[data] getProduct", error);
    return null;
  }
}

export async function getRelated(product: ProductWithCategory, limit = 4): Promise<ProductWithCategory[]> {
  if (!USE_BACKEND) return getLocalRelated(product, limit);
  try {
    const slug = product.collection || product.category?.slug;
    if (!slug) return [];
    const data = await api<{ products: Product[] }>(`/api/products?collection=${slug}&limit=20`);
    return data.products
      .filter((p) => p.slug !== product.slug)
      .map((p) => ({ ...p, category: p.category ?? null }))
      .slice(0, limit);
  } catch (error) {
    console.error("[data] getRelated", error);
    return [];
  }
}

export type NewOrderInput = {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string | null;
  paymentMethod: "cod" | "advance";
  items: CartLineInput[];
};

export async function createOrder(
  input: NewOrderInput,
): Promise<{ orderNumber: string; whatsapp: string; receipt: string } | null> {
  if (!USE_BACKEND) {
    const stored = createStoredOrder(input as StandaloneOrderInput);
    return { orderNumber: stored.order.orderNumber, whatsapp: stored.whatsapp, receipt: stored.receipt };
  }
  try {
    return await api<{ orderNumber: string; whatsapp: string; receipt: string }>("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        customerName: input.customerName,
        phone: input.phone,
        address: input.address,
        city: input.city,
        notes: input.notes ?? "",
        paymentMethod: input.paymentMethod,
        items: input.items.map((i) => ({
          productId: i.productId ?? null,
          productSlug: i.productSlug ?? null,
          productName: i.productName,
          image: i.image ?? null,
          size: i.size,
          color: i.color,
          quantity: i.quantity || 1,
        })),
      }),
    });
  } catch (error) {
    console.error("[createOrder]", error);
    return null;
  }
}

export async function getOrderByNumber(orderNumber: string): Promise<{ order: Order; items: OrderItem[]; whatsapp: string; receipt: string } | null> {
  if (!USE_BACKEND) {
    const store = await cookies();
    return decodeStoredOrder(store.get(orderCookieName(orderNumber))?.value);
  }
  try {
    return await api(`/api/orders/${encodeURIComponent(orderNumber)}`);
  } catch (error) {
    console.error("[getOrderByNumber]", error);
    return null;
  }
}

export async function getRecentOrders(limit = 12): Promise<Order[]> {
  if (!USE_BACKEND) {
    const store = await cookies();
    return store
      .getAll()
      .filter((cookie) => isOrderCookieName(cookie.name))
      .map((cookie) => decodeStoredOrder(cookie.value)?.order)
      .filter((order): order is Order => Boolean(order))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }
  try {
    const data = await api<{ orders: Order[] }>(`/api/orders?limit=${limit}`);
    return data.orders;
  } catch (error) {
    console.error("[getRecentOrders]", error);
    return [] as Order[];
  }
}
