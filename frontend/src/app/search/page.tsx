import type { Metadata } from "next";
import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import { getProducts } from "@/lib/data";
import type { CardProduct } from "@/components/ProductCard";
import { SearchIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const list = await getProducts({ query: q || undefined });
  const cards: CardProduct[] = list.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.image,
    sizes: p.sizes,
    colors: p.colors,
    featured: p.featured,
    gender: p.gender,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-32 sm:px-8">
      <Reveal>
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Search</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h1 className="mt-3 font-display text-4xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-5xl">
          Find Your <span className="gold-text">Piece</span>
        </h1>
        <form action="/search" className="mt-8 flex max-w-xl gap-3">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Jacket, hoodie, tee, winter…"
              className="field pl-11"
            />
          </div>
          <button type="submit" className="btn-gold px-7">
            Search
          </button>
        </form>
      </Reveal>

      <div className="hairline mt-10" />

      {cards.length > 0 ? (
        <div className="mt-10">
          <p className="mb-6 text-xs uppercase tracking-[0.24em] text-muted">
            {cards.length} result{cards.length === 1 ? "" : "s"}
            {q ? ` for “${q}”` : ""}
          </p>
          <ProductGrid products={cards} />
        </div>
      ) : (
        <div className="panel-soft mt-10 p-14 text-center">
          <h2 className="font-display text-2xl font-black uppercase italic text-cream">No matches</h2>
          <p className="mt-3 text-sm text-muted">Try “jacket”, “hoodie” or browse the full rack.</p>
          <Link href="/collection/all" className="btn-gold mt-8">
            Browse All Fashion
          </Link>
        </div>
      )}
    </div>
  );
}
