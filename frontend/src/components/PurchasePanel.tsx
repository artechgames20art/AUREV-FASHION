"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { ArrowRight, BagIcon, BoltIcon, CheckIcon, MinusIcon, PlusIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export type PanelProduct = {
  id: number;
  slug: string;
  name: string;
  image: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
};

export default function PurchasePanel({ product }: { product: PanelProduct }) {
  const { add } = useCart();
  const router = useRouter();
  const sizes = product.sizes.length ? product.sizes : ["M"];
  const colors = product.colors.length ? product.colors : [{ name: "Midnight Black", hex: "#121212" }];
  const [size, setSize] = useState(sizes[Math.min(1, sizes.length - 1)]);
  const [color, setColor] = useState(colors[0].name);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const payload = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    size,
    color,
    quantity: qty,
  };

  const onAdd = () => {
    add(payload);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const onApply = () => {
    add(payload);
    router.push("/checkout");
  };

  return (
    <div className="space-y-7">
      {/* colours */}
      <div>
        <p className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-gold-300">
          Colour — <span className="text-cream">{color}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {colors.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColor(c.name)}
              aria-label={c.name}
              className={`grid h-11 w-11 place-items-center rounded-full border transition-all ${
                color === c.name
                  ? "border-gold-300 shadow-[0_0_0_3px_rgba(201,162,39,0.25)]"
                  : "border-gold-500/25 hover:border-gold-400/60"
              }`}
            >
              <span className="h-7 w-7 rounded-full border border-white/10" style={{ backgroundColor: c.hex }} />
            </button>
          ))}
        </div>
      </div>

      {/* sizes */}
      <div>
        <div className="flex items-center justify-between">
          <p className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-gold-300">
            Select Size
          </p>
          <span className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">True to size</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`chip ${size === s ? "is-active" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* quantity */}
      <div>
        <p className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-gold-300">Quantity</p>
        <div className="mt-3 inline-flex items-center gap-1 rounded-full border border-gold-500/25 bg-ink-950/60 p-1">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid h-9 w-9 place-items-center rounded-full text-cream/80 transition-colors hover:bg-gold-500/15 hover:text-gold-200"
          >
            <MinusIcon className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center font-display text-base font-bold text-cream">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            className="grid h-9 w-9 place-items-center rounded-full text-cream/80 transition-colors hover:bg-gold-500/15 hover:text-gold-200"
          >
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onAdd} className="btn-gold w-full py-4">
          {added ? <CheckIcon className="h-4 w-4" /> : <BagIcon className="h-4 w-4" />}
          {added ? "Added to Cart" : "Add to Cart"}
        </button>
        <button type="button" onClick={onApply} className="btn-outline w-full py-4">
          Apply for Purchase <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="panel-soft grid gap-4 p-5 text-xs text-muted sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <TruckIcon className="h-5 w-5 shrink-0 text-gold-300" />
          <span>
            <span className="block font-semibold text-cream">Cash on Delivery 🚚</span>
            or Advance Payment 💳
          </span>
        </div>
        <div className="flex items-start gap-3">
          <BoltIcon className="h-5 w-5 shrink-0 text-gold-300" />
          <span>
            <span className="block font-semibold text-cream">Fast Delivery</span>
            dispatched nationwide
          </span>
        </div>
        <div className="flex items-start gap-3">
          <ShieldIcon className="h-5 w-5 shrink-0 text-gold-300" />
          <span>
            <span className="block font-semibold text-cream">Private Pricing</span>
            amount shared on confirmation
          </span>
        </div>
      </div>
    </div>
  );
}
