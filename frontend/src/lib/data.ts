// AUREV FASHION — data layer for the Next.js frontend
// All data is served by the Express/SQLite backend via the JSON API (/api/*).
// The Next.js rewrites proxy /api/* to the backend, so these are relative fetches.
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
// The backend address is configured via AUREV_BACKEND, defaulting to the
// internal Express port. Rewrites handle the browser-facing path.
const BACKEND = process.env.AUREV_BACKEND || "http://127.0.0.1:3001";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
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
  try {
    const data = await api<{ product: ProductWithCategory }>(`/api/products/${slug}`);
    return data.product ?? null;
  } catch (error) {
    console.error("[data] getProduct", error);
    return null;
  }
}

export async function getRelated(product: ProductWithCategory, limit = 4): Promise<ProductWithCategory[]> {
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
  try {
    return await api(`/api/orders/${encodeURIComponent(orderNumber)}`);
  } catch (error) {
    console.error("[getOrderByNumber]", error);
    return null;
  }
}

export async function getRecentOrders(limit = 12): Promise<Order[]> {
  try {
    const data = await api<{ orders: Order[] }>(`/api/orders?limit=${limit}`);
    return data.orders;
  } catch (error) {
    console.error("[getRecentOrders]", error);
    return [] as Order[];
  }
}
