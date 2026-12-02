import rawProducts from "@/lib/products.json";
import type { Category, Product, ProductWithCategory } from "@/lib/data";

type RawProduct = {
  slug: string;
  name: string;
  collection: string;
  gender?: string;
  image: string;
  sizes?: string[];
  colors?: { name: string; hex: string }[];
  availability?: string;
  featured?: boolean;
  description?: string;
  details?: string[];
};

const CATEGORIES: Category[] = [
  { id: "men", name: "Men", slug: "men", tagline: "", sortOrder: 1 },
  { id: "women", name: "Women", slug: "women", tagline: "", sortOrder: 2 },
  { id: "casual", name: "Casual", slug: "casual", tagline: "", sortOrder: 3 },
  { id: "winter", name: "Winter", slug: "winter", tagline: "", sortOrder: 4 },
];

const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((category) => [category.slug, category]));

// Keep the same stable numeric-id strategy as the Express API. The cart uses
// this number only as part of a product/size/colour key; the slug is identity.
function numericId(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  return (hash % 900000) + 100000;
}

function toProduct(product: RawProduct): ProductWithCategory {
  const category = CATEGORY_BY_SLUG.get(product.collection);
  return {
    id: numericId(product.slug),
    slug: product.slug,
    name: product.name,
    image: product.image,
    sizes: product.sizes ?? [],
    colors: product.colors ?? [],
    gender: product.gender ?? "unisex",
    featured: Boolean(product.featured),
    availability: product.availability ?? "available",
    description: product.description ?? "",
    details: product.details ?? [],
    collection: product.collection,
    category: category ? { name: category.name, slug: category.slug } : null,
  };
}

const PRODUCTS = (rawProducts as RawProduct[]).map(toProduct);

export function getLocalCategories(): Category[] {
  return CATEGORIES;
}

export function getLocalProducts(opts?: {
  categorySlug?: string;
  gender?: string;
  featuredOnly?: boolean;
  query?: string;
  limit?: number;
}): ProductWithCategory[] {
  let list = [...PRODUCTS];

  if (opts?.categorySlug && opts.categorySlug !== "all") {
    list = list.filter((product) => product.collection === opts.categorySlug);
  }
  if (opts?.featuredOnly) {
    list = list.filter((product) => product.featured);
  }
  if (opts?.query?.trim()) {
    const query = opts.query.trim().toLowerCase();
    list = list.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category?.name.toLowerCase().includes(query) ||
        product.collection?.toLowerCase().includes(query),
    );
  }
  if (opts?.gender && opts.gender !== "all") {
    list = list.filter((product) => product.gender === opts.gender || product.gender === "unisex");
  }

  list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  return opts?.limit ? list.slice(0, opts.limit) : list;
}

export function getLocalProduct(slug: string): ProductWithCategory | null {
  return PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export function getLocalRelated(product: Product, limit = 4): ProductWithCategory[] {
  if (!product.collection) return [];
  return PRODUCTS.filter((candidate) => candidate.collection === product.collection && candidate.slug !== product.slug).slice(0, limit);
}
