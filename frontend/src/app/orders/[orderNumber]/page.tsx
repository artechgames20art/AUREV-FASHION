import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReceiptActions from "@/components/ReceiptActions";
import Reveal from "@/components/Reveal";
import { getOrderByNumber } from "@/lib/data";
import { formatDate } from "@/lib/receipt";
import { formatPaymentMethod } from "@/lib/site";
import { Monogram, ShieldIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ sent?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Receipt ${orderNumber}` };
}

export default async function ReceiptPage({ params, searchParams }: Params) {
  const { orderNumber } = await params;
  const { sent } = await searchParams;
  const found = await getOrderByNumber(orderNumber);
  if (!found) notFound();

  const { order, items } = found;
  const receiptOrder = {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    city: order.city,
    notes: order.notes,
    paymentMethod: order.paymentMethod,
    itemCount: order.itemCount,
    status: order.status,
    createdAt: order.createdAt,
  };
  const receiptItems = items.map((i) => ({
    productName: i.productName,
    size: i.size,
    color: i.color,
    quantity: i.quantity,
    image: i.image,
  }));

  return (
    <div className="mx-auto max-w-[860px] px-5 pb-10 pt-32 sm:px-8">
      {sent === "1" ? (
        <Reveal>
          <div className="gold-ring mb-8 flex items-center gap-4 rounded-2xl bg-ink-900/80 p-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 text-ink-900">
              <ShieldIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-sm font-black uppercase tracking-[0.18em] text-gold-200">
                Order confirmed ✅
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Your receipt was generated and pushed to the AUREV WhatsApp line. If WhatsApp did not open
                automatically, use the button below.
              </p>
            </div>
          </div>
        </Reveal>
      ) : null}

      <Reveal>
        <article className="panel overflow-hidden">
          <header className="border-b border-gold-500/25 p-8 text-center sm:p-10">
            <div className="flex items-center justify-center gap-3">
              <Monogram className="h-10 w-10" />
              <span className="font-display text-2xl font-extrabold tracking-[0.16em] text-cream">AUREV</span>
            </div>
            <p className="eyebrow mt-3 font-display text-[0.62rem] font-semibold text-gold-300">Order Receipt</p>
            <p className="mt-4 font-display text-3xl font-black tracking-wide text-gold-200 sm:text-4xl">
              {order.orderNumber}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.22em] text-muted">
              {formatDate(receiptOrder.createdAt)} · {order.status}
            </p>
          </header>

          <div className="grid gap-8 p-8 sm:grid-cols-2 sm:p-10">
            <section>
              <h2 className="font-display text-[0.66rem] font-black uppercase tracking-[0.28em] text-gold-300">
                Customer
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-[0.18em] text-muted">Name</dt>
                  <dd className="font-medium text-cream">{order.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.18em] text-muted">Phone / WhatsApp</dt>
                  <dd className="font-medium text-cream">{order.phone}</dd>
                </div>
              </dl>
            </section>
            <section>
              <h2 className="font-display text-[0.66rem] font-black uppercase tracking-[0.28em] text-gold-300">
                Delivery
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-[0.18em] text-muted">Address</dt>
                  <dd className="font-medium text-cream">{order.address}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.18em] text-muted">City</dt>
                  <dd className="font-medium text-cream">{order.city}</dd>
                </div>
                {order.notes ? (
                  <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-muted">Notes</dt>
                    <dd className="font-medium text-cream">{order.notes}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          </div>

          <div className="px-8 pb-8 sm:px-10">
            <h2 className="font-display text-[0.66rem] font-black uppercase tracking-[0.28em] text-gold-300">
              Ordered Items ({items.length})
            </h2>
            <ul className="mt-4 divide-y divide-gold-500/15 overflow-hidden rounded-2xl border border-gold-500/20">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 bg-ink-950/40 p-4">
                  {i.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.image} alt="" className="h-16 w-14 shrink-0 rounded-lg border border-gold-500/20 object-cover" />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {i.productSlug ? (
                      <Link href={`/product/${i.productSlug}`} className="block truncate font-display text-sm font-bold text-cream hover:text-gold-200">
                        {i.productName}
                      </Link>
                    ) : (
                      <p className="truncate font-display text-sm font-bold text-cream">{i.productName}</p>
                    )}
                    <p className="mt-0.5 text-xs uppercase tracking-[0.14em] text-muted">
                      Size {i.size} · {i.color}
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-sm font-black text-gold-200">× {i.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          <footer className="border-t border-gold-500/25 p-8 sm:p-10">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted">Payment Method</p>
                <p className="mt-1.5 font-display text-sm font-bold text-cream">
                  {formatPaymentMethod(order.paymentMethod)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted">Total Pieces</p>
                <p className="mt-1.5 font-display text-sm font-bold text-cream">{order.itemCount}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted">Status</p>
                <p className="mt-1.5 font-display text-sm font-bold uppercase text-gold-200">{order.status} ✅</p>
              </div>
            </div>
            <p className="mt-6 rounded-xl border border-gold-500/20 bg-ink-950/50 p-4 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-gold-200">Private pricing:</span> the AUREV team shares the final
              amount on WhatsApp — no prices are ever shown online. This receipt carries every other detail of your
              order.
            </p>
          </footer>
        </article>
      </Reveal>

      <div className="mt-8">
        <ReceiptActions order={receiptOrder} items={receiptItems} autoSend={sent === "1"} />
      </div>

      <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/collection/all" className="btn-outline">
          Continue Shopping
        </Link>
        <Link href="/orders" className="btn-outline">
          All Receipts
        </Link>
      </div>
    </div>
  );
}
