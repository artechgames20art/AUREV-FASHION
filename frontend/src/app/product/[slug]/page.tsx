import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PurchasePanel from "@/components/PurchasePanel";
import ProductGrid from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import { SectionHeading } from "@/components/ProductGrid";
import { getProduct, getRelated } from "@/lib/data";
import { ChevronRight, HangerIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description ?? `${product.name} — AUREV Fashion`,
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = (await getRelated(product, 4)).map((p) => ({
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
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-8">
      <nav className="flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.22em] text-muted">
        <Link href="/" className="transition-colors hover:text-gold-200">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/collection/${product.category?.slug ?? "all"}`} className="transition-colors hover:text-gold-200">
          {product.category?.name ?? "Fashion"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-gold-200">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* image */}
        <Reveal className="lg:sticky lg:top-28 lg:h-max">
          <div className="panel-soft group relative overflow-hidden">
            <div className="relative aspect-[4/5] bg-ink-950">
              <div
                className="rays pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 opacity-40 blur-[2px]"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0deg, rgba(246,215,123,0.18) 16deg, transparent 34deg, transparent 120deg, rgba(233,198,90,0.14) 136deg, transparent 154deg, transparent 240deg, rgba(246,215,123,0.16) 256deg, transparent 274deg)",
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image}
                alt={product.name}
                className="zoom-img relative h-full w-full object-cover"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink-950 to-transparent" />
            {product.featured ? (
              <span className="absolute left-5 top-5 rounded-full bg-gradient-to-r from-gold-200 to-gold-500 px-3 py-1.5 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink-900">
                New Drop
              </span>
            ) : null}
            <span className="absolute bottom-5 left-5 font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-gold-200/90">
              {product.category?.name ?? "Fashion"} · {product.gender === "unisex" ? "Unisex" : product.gender}
            </span>
          </div>
        </Reveal>

        {/* details */}
        <Reveal delay={80}>
          <div>
            <div className="flex items-center gap-4">
              <span className="eyebrow font-display text-[0.66rem] font-semibold text-gold-300">
                {product.category?.name ?? "Fashion"} Collection
              </span>
              <span className="h-px w-12 bg-gradient-to-r from-gold-300/80 to-transparent" />
            </div>
            <h1 className="mt-4 font-display text-4xl font-black uppercase italic leading-[0.98] tracking-tight text-cream sm:text-5xl">
              {product.name}
            </h1>
            {product.description ? (
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{product.description}</p>
            ) : null}

            <div className="hairline my-8" />

            <PurchasePanel
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                image: product.image,
                sizes: product.sizes,
                colors: product.colors,
              }}
            />

            <div className="hairline my-8" />

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-xs font-black uppercase tracking-[0.24em] text-gold-300">
                  Product Details
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {((product.details && product.details.length ? product.details : ["Premium AUREV craftsmanship"])).map((d) => (
                    <li key={d} className="flex gap-3 text-sm text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-xs font-black uppercase tracking-[0.24em] text-gold-300">
                  Size & Fit
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted">
                  <li className="flex gap-3">
                    <HangerIcon className="h-4.5 w-4.5 shrink-0 text-gold-300" />
                    True to size — size up for an oversized fit.
                  </li>
                  <li className="flex gap-3">
                    <ShieldIcon className="h-4.5 w-4.5 shrink-0 text-gold-300" />
                    Exchange support within 7 days.
                  </li>
                  <li className="flex gap-3">
                    <TruckIcon className="h-4.5 w-4.5 shrink-0 text-gold-300" />
                    Cash on Delivery 🚚 or Advance Payment 💳.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <SectionHeading eyebrow="Complete The Look" title="You May Also Like" href="/collection/all" hrefLabel="All Fashion" />
          <ProductGrid products={related} columns={4} />
        </section>
      ) : null}
    </div>
  );
}
