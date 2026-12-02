import Link from "next/link";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import ProductGrid, { SectionHeading } from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import { getCategories, getProducts, type ProductWithCategory } from "@/lib/data";
import { BRAND } from "@/lib/site";
import type { CardProduct } from "@/components/ProductCard";
import {
  ArrowRight,
  BoltIcon,
  ChevronRight,
  HangerIcon,
  ShieldIcon,
  WhatsAppIcon,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

const CATEGORY_ART: Record<string, string> = {
  men: "/images/fleece-track.jpg",
  women: "/images/puffer-coat.jpg",
  casual: "/images/hoodie-gold.jpg",
  winter: "/images/varsity-bomber.jpg",
};

function toCard(p: ProductWithCategory): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.image,
    sizes: p.sizes,
    colors: p.colors,
    featured: p.featured,
    gender: p.gender,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
  };
}

export default async function HomePage() {
  const [cats, featured, all] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true }),
    getProducts({}),
  ]);

  const featuredCards = featured.map(toCard);
  const allCards = all.map(toCard);
  const showAll = allCards.filter((p) => !featuredCards.some((f) => f.slug === p.slug));

  return (
    <>
      <Hero />
      <Ticker />

      {/* ---------- categories ---------- */}
      <section id="collections" className="mx-auto max-w-[1400px] px-5 pt-20 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Curated Edits"
            title="Shop by Category"
            copy="Four worlds, one standard. Pick your lane — every piece opens on its own page with sizes, colours and purchase options."
            href="/collection/all"
            hrefLabel="All Fashion"
          />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((c, i) => (
            <Reveal key={c.slug} delay={i * 80}>
              <Link
                href={`/collection/${c.slug}`}
                className="panel-soft card-hover group relative block h-72 overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={CATEGORY_ART[c.slug] ?? "/images/tee-black.jpg"}
                  alt={c.name}
                  className="zoom-img absolute inset-0 h-full w-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="eyebrow font-display text-[0.6rem] font-semibold text-gold-300">
                    {String(i + 1).padStart(2, "0")} — Edit
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-black uppercase italic tracking-tight text-cream">
                    {c.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{c.tagline}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-display text-[0.65rem] font-bold uppercase tracking-[0.22em] text-gold-200">
                    Explore <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- featured ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Signature Pieces"
            title="Only For Millionaires"
            copy="The drops that define the house. Wool, leather, gold hardware — nothing louder than the fit itself."
            href="/collection/all"
            hrefLabel="View All"
          />
        </Reveal>
        <ProductGrid products={featuredCards} />
      </section>

      {/* ---------- how ordering works ---------- */}
      <section id="apply" className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8">
        <Reveal>
          <div className="panel grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <div className="flex items-center gap-4">
                <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">
                  Private Ordering
                </span>
                <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
              </div>
              <h2 className="mt-4 font-display text-3xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-4xl lg:text-[2.8rem]">
                How <span className="gold-text">AUREV</span> Ordering Works
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
                We never publish prices. You choose the piece, size and colour — we confirm everything personally and
                your receipt lands in the store&apos;s WhatsApp the second you confirm.
              </p>
              <ol className="mt-8 space-y-5">
                {[
                  {
                    t: "Choose your piece",
                    d: "Open any product, pick size & colour, then Add to Cart or hit Apply for Purchase.",
                  },
                  {
                    t: "Confirm your details",
                    d: "Name, phone, delivery address + payment method — Cash on Delivery 🚚 or Advance Payment 💳.",
                  },
                  {
                    t: "Receipt sent instantly",
                    d: `A full receipt (order no, items, address, payment) is generated and sent to ${BRAND.whatsappDisplay}.`,
                  },
                ].map((s, i) => (
                  <li key={s.t} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 font-display text-sm font-black text-ink-900">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-display text-sm font-bold uppercase tracking-[0.14em] text-cream">
                        {s.t}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted">{s.d}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <a
                href={`https://wa.me/${BRAND.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="btn-outline mt-8"
              >
                <WhatsAppIcon className="h-4 w-4" /> Chat on {BRAND.whatsappDisplay}
              </a>
            </div>

            <div className="relative">
              <div className="float-slow panel-soft p-6">
                <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.3em] text-gold-300">
                  Sample Receipt
                </p>
                <div className="hairline my-4" />
                <dl className="space-y-2.5 text-sm">
                  {[
                    ["Order No", "AUR-9K2X4-4821"],
                    ["Customer", "Ahmed Raza"],
                    ["Phone", "0300 1234567"],
                    ["Address", "House 12, Street 4, Gulberg III"],
                    ["City", "Lahore"],
                    ["Items", "Varsity Royalty Bomber · L · Midnight Black · ×1"],
                    ["Payment", "Cash on Delivery 🚚"],
                    ["Status", "Confirmed ✅"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="shrink-0 text-muted">{k}</dt>
                      <dd className="text-right font-medium text-cream">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 rounded-xl border border-gold-500/20 bg-ink-950/50 p-3 text-[0.7rem] leading-relaxed text-muted">
                  Prices are shared privately by the AUREV team — this receipt contains every other detail of your
                  order.
                </p>
              </div>
              <div className="pointer-events-none absolute -bottom-6 -right-4 hidden rotate-6 rounded-2xl border border-gold-500/30 bg-ink-900/90 px-4 py-3 font-display text-[0.6rem] font-bold uppercase tracking-[0.2em] text-gold-200 sm:block">
                Sent to WhatsApp ✓
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- full rack ---------- */}
      {showAll.length > 0 ? (
        <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The Full Rack"
              title="Every Piece In Store"
              copy="Hoodies, tees, jackets, vests — the complete AUREV catalogue. Tap any piece for its own page."
              href="/collection/all"
              hrefLabel="All Fashion"
            />
          </Reveal>
          <ProductGrid products={allCards} />
        </section>
      ) : null}

      {/* ---------- brand promise ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8">
        <Reveal>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { icon: ShieldIcon, t: "Premium Quality", d: "Wool melton, genuine leather, gold hardware — checked piece by piece." },
              { icon: BoltIcon, t: "Fast Delivery", d: "Nationwide dispatch with live updates on WhatsApp." },
              { icon: HangerIcon, t: "Modern Style", d: "Cuts built for today — quiet luxury with a golden edge." },
            ].map((f) => (
              <div key={f.t} className="panel-soft flex items-start gap-4 p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-gold-500/25 bg-gold-500/10 text-gold-300">
                  <f.icon className="h-6 w-6" />
                </span>
                <span>
                  <span className="block font-display text-sm font-black uppercase tracking-[0.16em] text-cream">
                    {f.t}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted">{f.d}</span>
                </span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal>
          <div className="panel mt-10 flex flex-col items-center gap-6 p-10 text-center sm:p-14">
            <h2 className="max-w-2xl font-display text-3xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-4xl">
              Ready when you are. <span className="gold-text">Apply for purchase.</span>
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              No checkout maze, no public price tags. Pick your pieces, confirm your details, and the AUREV team takes
              it from there.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/collection/all" className="btn-gold">
                Start Shopping <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/orders" className="btn-outline">
                My Receipts
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
