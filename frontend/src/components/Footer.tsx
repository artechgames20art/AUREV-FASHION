import Link from "next/link";
import { BRAND, NAV_LINKS } from "@/lib/site";
import { Monogram, WhatsAppIcon, InstagramIcon, TruckIcon, CardIcon } from "@/components/Icons";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-gold-500/20 bg-ink-950/80">
      <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <Monogram className="h-10 w-10" />
              <span className="font-display text-2xl font-extrabold tracking-[0.14em] text-cream">{BRAND.name}</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {BRAND.claim}. Premium menswear & womenswear engineered like jewellery — wool, leather and gold
              hardware, cut for people who arrive before they speak.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href={`https://wa.me/${BRAND.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/30 text-gold-200 transition-colors hover:border-gold-300 hover:text-gold-100"
              >
                <WhatsAppIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/30 text-gold-200 transition-colors hover:border-gold-300 hover:text-gold-100"
              >
                <InstagramIcon className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.3em] text-gold-300">Shop</h4>
            <ul className="mt-5 space-y-3 text-sm text-muted">
              {[...NAV_LINKS, { label: "All Fashion", href: "/collection/all" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-gold-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.3em] text-gold-300">Service</h4>
            <ul className="mt-5 space-y-3 text-sm text-muted">
              <li>
                <Link href="/cart" className="transition-colors hover:text-gold-200">
                  Your Cart
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="transition-colors hover:text-gold-200">
                  Apply for Purchase
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition-colors hover:text-gold-200">
                  Order Receipts
                </Link>
              </li>
              <li>
                <Link href="/#apply" className="transition-colors hover:text-gold-200">
                  How Ordering Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.3em] text-gold-300">Payments & Contact</h4>
            <div className="mt-5 space-y-4 text-sm text-muted">
              <div className="flex items-start gap-3">
                <TruckIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                <span>
                  Cash on Delivery 🚚
                  <br />
                  <span className="text-xs">Pay when the parcel reaches you.</span>
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CardIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                <span>
                  Advance Payment 💳
                  <br />
                  <span className="text-xs">Bank / wallet details shared on WhatsApp.</span>
                </span>
              </div>
              <div className="flex items-start gap-3">
                <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                <span>
                  {BRAND.whatsappDisplay}
                  <br />
                  <span className="text-xs">{BRAND.hours}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="hairline mt-12" />

        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-xs text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name} Fashion. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Prices are shared privately by the AUREV team — never displayed online. Every confirmed order receipt is
            sent to {BRAND.whatsappDisplay}.
          </p>
        </div>
      </div>
    </footer>
  );
}
