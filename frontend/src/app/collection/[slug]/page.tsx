import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGrid, { SectionHeading } from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import { getCategories, getProducts } from "@/lib/data";
import type { CardProduct } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const label = slug === "all" ? "All Fashion" : slug.charAt(0).toUpperCase() + slug.slice(1);
  return { title: `${label} Collection` };
}

export default async function CollectionPage({ params }: Params) {
  const { slug } = await params;
  const cats = await getCategories();
  const isAll = slug === "all";
  const cat = cats.find((c) => c.slug === slug);
  if (!isAll && !cat) notFound();

  const list = await getProducts({ categorySlug: slug });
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

  const tabs = [{ slug: "all", name: "Fashion" }, ...cats.map((c) => ({ slug: c.slug, name: c.name }))];

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-32 sm:px-8">
      <Reveal>
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Collection</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h1 className="mt-3 font-display text-4xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-5xl lg:text-6xl">
          {isAll ? "All " : ""}
          <span className="gold-text">{isAll ? "Fashion" : cat?.name}</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          {cat?.tagline ??
            "The complete AUREV rack — jackets, hoodies, tees and winter layers. Every piece opens on its own page with sizes, colours, Add to Cart and Apply for Purchase."}
        </p>
      </Reveal>

      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <Link
            key={t.slug}
            href={`/collection/${t.slug}`}
            className={`chip shrink-0 ${t.slug === slug ? "is-active" : ""}`}
          >
            {t.name}
          </Link>
        ))}
      </div>

      <div className="hairline mt-8" />

      {cards.length > 0 ? (
        <div className="mt-10">
          <ProductGrid products={cards} />
        </div>
      ) : (
        <div className="panel-soft mt-10 p-14 text-center">
          <h2 className="font-display text-2xl font-black uppercase italic text-cream">Nothing here yet</h2>
          <p className="mt-3 text-sm text-muted">This edit is being restocked. Check the full rack meanwhile.</p>
          <Link href="/collection/all" className="btn-gold mt-8">
            Browse All Fashion
          </Link>
        </div>
      )}

      {cards.length > 0 ? (
        <div className="mt-14">
          <SectionHeading
            eyebrow="Need a hand?"
            title="Apply For Purchase"
            copy="Add pieces to your cart, confirm your details, and your receipt is generated and sent to the store WhatsApp instantly — Cash on Delivery 🚚 or Advance Payment 💳."
            href="/checkout"
            hrefLabel="Go to checkout"
          />
        </div>
      ) : null}
    </div>
  );
}
