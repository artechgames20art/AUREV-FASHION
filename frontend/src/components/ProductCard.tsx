"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";

export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  image: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  featured: boolean;
  gender: string;
  category?: { name: string; slug: string } | null;
};

export default function ProductCard({ product, index = 0 }: { product: CardProduct; index?: number }) {
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const sizes = product.sizes.length ? product.sizes : ["M"];
  const colors = product.colors.length ? product.colors : [{ name: "Midnight Black", hex: "#121212" }];

  const quickAdd = () => {
    setBusy(true);
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      size: sizes[Math.min(1, sizes.length - 1)] ?? sizes[0],
      color: colors[0].name,
    });
    setTimeout(() => setBusy(false), 400);
  };

  return (
    <article className="group panel-soft card-hover flex flex-col overflow-hidden">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-ink-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          loading={index < 4 ? "eager" : "lazy"}
          className="zoom-img h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent" />
        {product.featured ? (
          <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-gold-200 to-gold-500 px-3 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.2em] text-ink-900">
            New Drop
          </span>
        ) : null}
        <span className="absolute bottom-4 left-4 font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-gold-200/90">
          {product.category?.name ?? "Fashion"} · {product.gender === "unisex" ? "Unisex" : product.gender}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-cream">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-gold-200">
            {product.name}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {sizes.map((s) => (
            <span key={s} className="rounded-md border border-gold-500/20 px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-wider text-muted">
              {s}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          {colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-4 w-4 rounded-full border border-gold-500/40"
              style={{ backgroundColor: c.hex }}
            />
          ))}
          <span className="text-[0.62rem] uppercase tracking-[0.18em] text-muted">{colors.length} colours</span>
        </div>

        <div className="mt-5 flex gap-2">
          <Link href={`/product/${product.slug}`} className="btn-outline flex-1 px-3 py-3 text-[0.64rem]">
            View
          </Link>
          <button type="button" onClick={quickAdd} disabled={busy} className="btn-gold flex-1 px-3 py-3 text-[0.64rem] disabled:opacity-70">
            {busy ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
