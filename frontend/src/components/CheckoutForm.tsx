"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/lib/site";
import { CheckIcon, ShieldIcon } from "@/components/Icons";

type FormState = {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

export default function CheckoutForm() {
  const { items, clear, ready, count } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    customerName: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const [payment, setPayment] = useState<PaymentMethodId>("cod");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const summary = useMemo(
    () => items.map((i) => ({ name: i.name, meta: `${i.size} · ${i.color}`, qty: i.quantity })),
    [items],
  );

  if (!ready) {
    return <div className="panel-soft p-10 text-center text-muted">Loading checkout…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="panel-soft mx-auto max-w-xl p-12 text-center">
        <h2 className="font-display text-2xl font-black uppercase italic text-cream">Nothing to apply for yet</h2>
        <p className="mt-3 text-sm text-muted">Add pieces to your cart first — then apply for purchase here.</p>
        <Link href="/collection/all" className="btn-gold mt-8">
          Browse Collection
        </Link>
      </div>
    );
  }

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.customerName.trim().length < 3) next.customerName = "Please enter your full name.";
    if (!/^(\+?92|0)?3\d{2}[- ]?\d{7}$/.test(form.phone.replace(/\s/g, "")))
      next.phone = "Enter a valid Pakistani mobile number, e.g. 0300 1234567.";
    if (form.address.trim().length < 8) next.address = "Enter your complete delivery address.";
    if (form.city.trim().length < 2) next.city = "Enter your city.";
    return next;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          paymentMethod: payment,
          items: items.map((i) => ({
            productId: i.productId,
            productName: i.name,
            productSlug: i.slug,
            image: i.image,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSubmitError(data?.error ?? "Could not confirm the order. Please try again.");
        setSubmitting(false);
        return;
      }
      clear();
      try {
        window.open(data.whatsapp, "_blank", "noopener");
      } catch {
        /* popup blocked — receipt page still offers the button */
      }
      router.push(`/orders/${data.orderNumber}?sent=1`);
    } catch {
      setSubmitError("Network error — please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1.5fr_1fr]" noValidate>
      <div className="space-y-6">
        <section className="panel-soft p-6 sm:p-7">
          <h2 className="font-display text-sm font-black uppercase tracking-[0.24em] text-gold-300">
            01 · Customer Details
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Full Name *
              </span>
              <input className="field" value={form.customerName} onChange={set("customerName")} placeholder="e.g. Ahmed Raza" />
              {errors.customerName ? <span className="mt-1 block text-xs text-red-300">{errors.customerName}</span> : null}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Phone / WhatsApp *
              </span>
              <input className="field" value={form.phone} onChange={set("phone")} placeholder="03XX XXXXXXX" inputMode="tel" />
              {errors.phone ? <span className="mt-1 block text-xs text-red-300">{errors.phone}</span> : null}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">City *</span>
              <input className="field" value={form.city} onChange={set("city")} placeholder="e.g. Lahore" />
              {errors.city ? <span className="mt-1 block text-xs text-red-300">{errors.city}</span> : null}
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Delivery Address *
              </span>
              <textarea
                className="field min-h-24 resize-y"
                value={form.address}
                onChange={set("address")}
                placeholder="House / street / area / landmark"
              />
              {errors.address ? <span className="mt-1 block text-xs text-red-300">{errors.address}</span> : null}
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Order Notes (optional)
              </span>
              <input className="field" value={form.notes} onChange={set("notes")} placeholder="Gift wrap, delivery time, size help…" />
            </label>
          </div>
        </section>

        <section className="panel-soft p-6 sm:p-7">
          <h2 className="font-display text-sm font-black uppercase tracking-[0.24em] text-gold-300">
            02 · Payment Method
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPayment(m.id)}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  payment === m.id
                    ? "border-gold-300 bg-gold-500/10 shadow-[0_0_0_3px_rgba(201,162,39,0.18)]"
                    : "border-gold-500/20 bg-ink-950/40 hover:border-gold-400/50"
                }`}
              >
                <span className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-cream">
                    {m.emoji} {m.title}
                  </span>
                  {payment === m.id ? <CheckIcon className="h-5 w-5 text-gold-300" /> : null}
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-muted">{m.copy}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside className="panel-soft h-max p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-sm font-black uppercase tracking-[0.24em] text-gold-300">
          03 · Confirm Order
        </h2>
        <div className="hairline my-5" />
        <ul className="space-y-3">
          {summary.map((s, i) => (
            <li key={`${s.name}-${i}`} className="flex items-start justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-semibold text-cream">{s.name}</span>
                <span className="block text-xs uppercase tracking-[0.14em] text-muted">{s.meta}</span>
              </span>
              <span className="shrink-0 font-display text-sm font-bold text-gold-200">× {s.qty}</span>
            </li>
          ))}
        </ul>
        <div className="hairline my-5" />
        <div className="flex justify-between text-sm">
          <span className="text-muted">Total pieces</span>
          <span className="font-display font-bold text-cream">{count}</span>
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-gold-500/20 bg-ink-950/50 p-3 text-xs leading-relaxed text-muted">
          <ShieldIcon className="h-4 w-4 shrink-0 text-gold-300" />
          On confirm, your full receipt (order no, items, sizes, colours, address, payment method) is generated and
          sent to the AUREV WhatsApp line instantly.
        </p>
        {submitError ? (
          <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-200">{submitError}</p>
        ) : null}
        <button type="submit" disabled={submitting} className="btn-gold mt-6 w-full py-4 disabled:opacity-70">
          {submitting ? "Confirming…" : "Confirm Order & Get Receipt"}
        </button>
        <Link href="/cart" className="btn-outline mt-3 w-full">
          Back to Cart
        </Link>
      </aside>
    </form>
  );
}
