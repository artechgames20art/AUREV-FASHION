import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { getRecentOrders } from "@/lib/data";
import { formatPaymentMethod } from "@/lib/site";
import { ChevronRight } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Receipts" };

export default async function OrdersPage() {
  const orders = await getRecentOrders(12);

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-10 pt-32 sm:px-8">
      <Reveal>
        <div className="flex items-center gap-4">
          <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Order History</span>
          <span className="h-px w-14 bg-gradient-to-r from-gold-300/80 to-transparent" />
        </div>
        <h1 className="mt-3 font-display text-4xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-5xl">
          Your <span className="gold-text">Receipts</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Every confirmed order generates a receipt here and on the AUREV WhatsApp line. Open any order to view,
          copy, print or re-send it.
        </p>
      </Reveal>

      {orders.length > 0 ? (
        <ul className="mt-10 space-y-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.orderNumber}`}
                className="panel-soft card-hover flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <p className="font-display text-base font-black tracking-wide text-gold-200">{o.orderNumber}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">
                    {o.customerName} · {o.city} · {o.itemCount} piece{o.itemCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full border border-gold-500/25 px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                    {formatPaymentMethod(o.paymentMethod)}
                  </span>
                  <span className="rounded-full bg-gradient-to-r from-gold-200 to-gold-500 px-3 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.18em] text-ink-900">
                    {o.status}
                  </span>
                  <ChevronRight className="h-4 w-4 text-gold-300" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="panel-soft mt-10 p-14 text-center">
          <h2 className="font-display text-2xl font-black uppercase italic text-cream">No receipts yet</h2>
          <p className="mt-3 text-sm text-muted">
            When you confirm an order, its receipt appears here instantly.
          </p>
          <Link href="/collection/all" className="btn-gold mt-8">
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
}
