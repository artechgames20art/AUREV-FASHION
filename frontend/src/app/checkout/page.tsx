import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Apply for Purchase" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-32 sm:px-8">
      <Reveal>
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Private Checkout</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h1 className="mt-3 font-display text-4xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-5xl">
          Apply For <span className="gold-text">Purchase</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          No prices are shown online. Fill in your delivery details, choose Cash on Delivery 🚚 or Advance Payment 💳 —
          on confirm, a full receipt is generated and sent straight to the AUREV WhatsApp line.
        </p>
      </Reveal>
      <div className="mt-10">
        <CheckoutForm />
      </div>
    </div>
  );
}
