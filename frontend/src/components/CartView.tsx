"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { ArrowRight, BagIcon, CheckIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/Icons";
import Link from "next/link";

export default function CartView() {
  const { items, setQuantity, remove, clear, count, ready } = useCart();
  const router = useRouter();
  const [removing, setRemoving] = useState<string | null>(null);

  if (!ready) {
    return <div className="panel-soft p-10 text-center text-muted">Loading your cart…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="panel-soft mx-auto max-w-xl p-12 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold-500/30 text-gold-300">
          <BagIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-6 font-display text-2xl font-black uppercase italic tracking-tight text-cream">
          Your cart is empty
        </h2>
        <p className="mt-3 text-sm text-muted">
          Add a piece you love — every product page has sizes, colours, Add to Cart and Apply for Purchase.
        </p>
        <Link href="/collection/all" className="btn-gold mt-8">
          Browse the collection <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.key} className="panel-soft flex gap-4 p-4 sm:gap-5 sm:p-5">
            <Link
              href={`/product/${item.slug}`}
              className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-gold-500/20 bg-ink-950 sm:h-32 sm:w-28"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    className="block truncate font-display text-base font-bold text-cream transition-colors hover:text-gold-200"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted">
                    Size {item.size} · {item.color}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => {
                    setRemoving(item.key);
                    setTimeout(() => {
                      remove(item.key);
                      setRemoving(null);
                    }, 180);
                  }}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold-500/25 text-muted transition-all hover:border-gold-400/60 hover:text-gold-200 ${
                    removing === item.key ? "scale-75 opacity-40" : ""
                  }`}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                <div className="flex items-center gap-1 rounded-full border border-gold-500/25 bg-ink-950/60 p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity(item.key, item.quantity - 1)}
                    className="grid h-8 w-8 place-items-center rounded-full text-cream/80 transition-colors hover:bg-gold-500/15 hover:text-gold-200"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center font-display text-sm font-bold text-cream">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity(item.key, item.quantity + 1)}
                    className="grid h-8 w-8 place-items-center rounded-full text-cream/80 transition-colors hover:bg-gold-500/15 hover:text-gold-200"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-[0.68rem] uppercase tracking-[0.22em] text-muted">
                  Price on confirmation
                </span>
              </div>
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={clear}
            className="text-xs uppercase tracking-[0.24em] text-muted underline-offset-4 transition-colors hover:text-gold-200 hover:underline"
          >
            Clear cart
          </button>
        </li>
      </ul>

      <aside className="panel-soft h-max p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-lg font-black uppercase italic tracking-tight text-cream">Order Summary</h2>
        <div className="hairline my-5" />
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Pieces</dt>
            <dd className="font-display font-bold text-cream">{count}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Styles</dt>
            <dd className="font-display font-bold text-cream">{items.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className="font-display font-bold text-gold-200">Nationwide 🚚</dd>
          </div>
        </dl>
        <p className="mt-5 rounded-xl border border-gold-500/20 bg-ink-950/50 p-3 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-gold-200">No prices online.</span> The AUREV team shares the final
          amount with you on WhatsApp after you apply for purchase.
        </p>
        <button
          type="button"
          onClick={() => router.push("/checkout")}
          className="btn-gold mt-6 w-full"
        >
          <CheckIcon className="h-4 w-4" /> Apply for Purchase
        </button>
        <Link href="/collection/all" className="btn-outline mt-3 w-full">
          Continue Shopping
        </Link>
      </aside>
    </div>
  );
}
