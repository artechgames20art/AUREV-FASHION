"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { BRAND, NAV_LINKS } from "@/lib/site";
import { BagIcon, CloseIcon, MenuIcon, Monogram, SearchIcon, WhatsAppIcon } from "@/components/Icons";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group flex items-center gap-3 ${className}`}>
      <Monogram className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[8deg]" />
      <span className="h-8 w-px bg-gradient-to-b from-transparent via-gold-400/70 to-transparent" />
      <span className="font-display text-2xl font-extrabold tracking-[0.14em] text-cream">
        {BRAND.name}
      </span>
    </Link>
  );
}

export function NavLinks({ onNavigate, className = "" }: { onNavigate?: () => void; className?: string }) {
  return (
    <nav className={`flex items-center gap-6 lg:gap-8 ${className}`}>
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className="font-display text-[0.7rem] font-bold uppercase tracking-[0.22em] text-cream/85 transition-colors hover:text-gold-200 lg:text-[0.78rem]"
        >
          {link.label}
        </Link>
      ))}
      <span className="hidden h-px w-8 bg-gold-400/60 sm:block" />
      <Link
        href="/collection/all"
        onClick={onNavigate}
        className="font-display text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold-200 transition-colors hover:text-gold-100 lg:text-[0.78rem]"
      >
        Fashion
      </Link>
    </nav>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [homeScrolled, setHomeScrolled] = useState(false);
  const [menu, setMenu] = useState<{ pathname: string | null; open: boolean }>({
    pathname,
    open: false,
  });
  const { count, ready } = useCart();

  // The fixed header is always visible away from home; on home it appears
  // after the hero. Deriving the route part avoids syncing state in an effect.
  const scrolled = !isHome || homeScrolled;
  // Closing the mobile menu on navigation is derived from the path stored
  // with the menu state, so no route-change effect is needed either.
  const open = menu.pathname === pathname && menu.open;
  const setOpen = (value: boolean) => setMenu({ pathname, open: value });

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setHomeScrolled(window.scrollY > 380);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-all duration-500 ${
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"
        }`}
      >
        <div className="border-b border-gold-500/25 bg-ink-900/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Wordmark />
            <NavLinks className="hidden xl:flex" />
            <div className="flex items-center gap-2 text-cream/85">
              <Link
                href="/search"
                aria-label="Search products"
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25 transition-colors hover:border-gold-400/70 hover:text-gold-200"
              >
                <SearchIcon className="h-[18px] w-[18px]" />
              </Link>
              <Link
                href="/cart"
                aria-label="Open cart"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-gold-500/25 transition-colors hover:border-gold-400/70 hover:text-gold-200"
              >
                <BagIcon className="h-[18px] w-[18px]" />
                <span
                  className={`absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 px-1 text-[0.62rem] font-extrabold text-ink-900 transition-opacity ${
                    ready && count > 0 ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {count}
                </span>
              </Link>
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25 transition-colors hover:border-gold-400/70 hover:text-gold-200 xl:hidden"
              >
                <MenuIcon className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-[80] transition-opacity duration-300 xl:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute inset-0 bg-ink-950/85 backdrop-blur-md" onClick={() => setOpen(false)} />
        <div
          className={`absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col gap-8 border-l border-gold-500/25 bg-ink-900 px-7 py-7 transition-transform duration-400 ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Wordmark />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25 text-cream"
            >
              <CloseIcon />
            </button>
          </div>
          <nav className="flex flex-col gap-5">
            {[...NAV_LINKS, { label: "Fashion", href: "/collection/all" }].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-display text-xl font-extrabold uppercase tracking-[0.2em] text-cream transition-colors hover:text-gold-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hairline" />
          <div className="flex flex-col gap-3">
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="btn-outline w-full"
            >
              <BagIcon className="h-4 w-4" /> Cart ({count})
            </Link>
            <Link
              href="/search"
              onClick={() => setOpen(false)}
              className="btn-outline w-full"
            >
              <SearchIcon className="h-4 w-4" /> Search
            </Link>
            <Link href="/#apply" onClick={() => setOpen(false)} className="btn-gold w-full">
              Apply for Purchase
            </Link>
          </div>
          <div className="mt-auto flex items-center gap-2 text-xs text-muted">
            <WhatsAppIcon className="h-4 w-4 text-gold-300" />
            {BRAND.whatsappDisplay}
          </div>
        </div>
      </div>
    </>
  );
}
