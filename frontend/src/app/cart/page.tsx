import type { Metadata } from "next";
import CartView from "@/components/CartView";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-32 sm:px-8">
      <Reveal>
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Your Selection</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h1 className="mt-3 font-display text-4xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-5xl">
          Shopping <span className="gold-text">Cart</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Review your pieces, adjust sizes and quantities, then apply for purchase — your receipt is generated the
          moment you confirm.
        </p>
      </Reveal>
      <div className="mt-10">
        <CartView />
      </div>
    </div>
  );
}
