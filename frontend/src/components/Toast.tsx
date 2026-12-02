"use client";

import { useCart } from "@/lib/cart";
import { CheckIcon } from "@/components/Icons";

export default function Toast() {
  const { notice } = useCart();
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 transition-all duration-300 ${
        notice ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      {notice ? (
        <div className="gold-ring flex items-center gap-3 rounded-full bg-ink-900/95 px-5 py-3 text-sm text-gold-100 shadow-2xl backdrop-blur">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 text-ink-900">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <span className="max-w-[78vw] truncate font-medium">{notice}</span>
        </div>
      ) : null}
    </div>
  );
}
