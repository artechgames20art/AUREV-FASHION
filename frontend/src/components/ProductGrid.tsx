import Link from "next/link";
import ProductCard, { type CardProduct } from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { ChevronRight } from "@/components/Icons";

export default function ProductGrid({
  products,
  columns = 4,
}: {
  products: CardProduct[];
  columns?: 3 | 4;
}) {
  const grid =
    columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  return (
    <div className={`grid gap-5 sm:gap-6 ${grid}`}>
      {products.map((p, i) => (
        <Reveal key={p.slug} delay={Math.min(i, 6) * 70}>
          <ProductCard product={p} index={i} />
        </Reveal>
      ))}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  href,
  hrefLabel,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">{eyebrow}</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h2 className="mt-3 font-display text-3xl font-black italic uppercase leading-none tracking-tight text-cream sm:text-4xl lg:text-[2.9rem]">
          {title}
        </h2>
        {copy ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{copy}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.24em] text-gold-200 transition-colors hover:text-gold-100"
        >
          {hrefLabel ?? "View All"}
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}
