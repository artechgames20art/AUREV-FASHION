"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BRAND, NAV_LINKS } from "@/lib/site";
import {
  BagIcon,
  BoltIcon,
  ChevronRight,
  HangerIcon,
  MenuIcon,
  SearchIcon,
  ShieldIcon,
  SnowIcon,
} from "@/components/Icons";
import { NavLinks, Wordmark } from "@/components/Navbar";

export default function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--px", `${(x * 20).toFixed(1)}px`);
      el.style.setProperty("--py", `${(y * 14).toFixed(1)}px`);
    };
    const reset = () => {
      el.style.setProperty("--px", "0px");
      el.style.setProperty("--py", "0px");
    };
    window.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <section className="relative z-10 px-3 pt-3 sm:px-5 sm:pt-5">
      <div className="panel overflow-hidden">
        {/* ---------- top bar (exactly like the reference) ---------- */}
        <div className="relative z-20 flex items-center justify-between gap-4 px-5 pt-6 sm:px-9 sm:pt-8">
          <Wordmark />
          <NavLinks className="absolute left-1/2 hidden -translate-x-1/2 lg:flex" />
          <div className="flex items-center gap-3 text-cream/90">
            <Link
              href="/search"
              aria-label="Search"
              className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:text-gold-200"
            >
              <SearchIcon className="h-5 w-5" />
            </Link>
            <div className="relative">
              <button
                type="button"
                aria-label="Menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:text-gold-200"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              {menuOpen ? (
                <div className="panel-soft absolute right-0 top-12 z-30 flex w-56 flex-col gap-1 p-3">
                  {[...NAV_LINKS, { label: "Fashion", href: "/collection/all" }].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-cream/85 transition-colors hover:bg-gold-500/10 hover:text-gold-200"
                    >
                      {l.label}
                    </Link>
                  ))}
                  <div className="hairline my-2" />
                  <Link
                    href="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-200"
                  >
                    Cart
                  </Link>
                  <Link
                    href="/#apply"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-200"
                  >
                    Apply for Purchase
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* ---------- body ---------- */}
        <div className="grid items-center gap-8 px-5 pb-8 pt-6 sm:px-9 lg:grid-cols-[1.02fr_1fr] lg:gap-2 lg:pb-10 lg:pt-2">
          {/* left copy */}
          <div className="relative z-10 max-w-xl">
            <div className="flex items-center gap-4">
              <span className="eyebrow font-display text-[0.68rem] font-semibold text-gold-200 sm:text-xs">
                {BRAND.collection}
              </span>
              <span className="h-px w-16 bg-gradient-to-r from-gold-300/80 to-transparent sm:w-28" />
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.7rem,7.2vw,5.8rem)] font-black italic leading-[0.94] tracking-tight">
              <span className="block text-cream drop-shadow-[0_6px_30px_rgba(0,0,0,0.6)]">ONLY FOR</span>
              <span className="gold-text block pb-2">MILLIONAIRES</span>
            </h1>

            <p className="mt-4 font-display text-sm font-medium uppercase tracking-[0.16em] text-cream/85 sm:text-lg">
              {BRAND.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#collections" className="btn-outline px-8 py-4 text-[0.82rem]">
                <BagIcon className="h-[18px] w-[18px]" />
                Shop Now
                <ChevronRight className="h-4 w-4" />
              </a>
              <Link href="/collection/winter" className="text-xs uppercase tracking-[0.3em] text-muted transition-colors hover:text-gold-200">
                Winter Drop ❄
              </Link>
            </div>

            {/* trust row */}
            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4 text-cream/85">
              <div className="flex items-center gap-3">
                <ShieldIcon className="h-8 w-8 text-gold-300" />
                <span className="font-display text-[0.62rem] font-bold uppercase leading-tight tracking-[0.18em]">
                  Premium
                  <br />
                  Quality
                </span>
              </div>
              <span className="hidden h-9 w-px bg-gold-500/30 sm:block" />
              <div className="flex items-center gap-3">
                <BoltIcon className="h-8 w-8 text-gold-300" />
                <span className="font-display text-[0.62rem] font-bold uppercase leading-tight tracking-[0.18em]">
                  Fast
                  <br />
                  Delivery
                </span>
              </div>
              <span className="hidden h-9 w-px bg-gold-500/30 sm:block" />
              <div className="flex items-center gap-3">
                <HangerIcon className="h-8 w-8 text-gold-300" />
                <span className="font-display text-[0.62rem] font-bold uppercase leading-tight tracking-[0.18em]">
                  Modern
                  <br />
                  Style
                </span>
              </div>
            </div>
          </div>

          {/* right — rotating jacket stage */}
          <div
            ref={stageRef}
            className="turntable relative mx-auto h-[380px] w-full max-w-[620px] select-none sm:h-[500px] lg:h-[600px]"
            style={{
              transform: "translate3d(var(--px, 0px), var(--py, 0px), 0)",
              transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            {/* ghost letter */}
            <div className="pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 font-display text-[15rem] font-black italic leading-none text-gold-500/10 lg:text-[21rem]">
              V
            </div>

            {/* rotating light rays */}
            <div
              className="rays pointer-events-none absolute left-1/2 top-[46%] h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 opacity-50 blur-[2px]"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, rgba(246,215,123,0.16) 14deg, transparent 30deg, transparent 90deg, rgba(233,198,90,0.12) 104deg, transparent 120deg, transparent 200deg, rgba(246,215,123,0.14) 214deg, transparent 230deg, transparent 300deg, rgba(233,198,90,0.1) 314deg, transparent 330deg)",
              }}
            />

            {/* golden orbit ring */}
            <svg
              className="orbit pointer-events-none absolute left-1/2 top-[56%] w-[96%] -translate-x-1/2 -translate-y-1/2"
              viewBox="0 0 600 260"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="orbitGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7a5c10" stopOpacity="0.1" />
                  <stop offset="35%" stopColor="#f6d77b" />
                  <stop offset="70%" stopColor="#c9a227" />
                  <stop offset="100%" stopColor="#fbf0ce" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <ellipse cx="300" cy="130" rx="292" ry="92" stroke="url(#orbitGold)" strokeWidth="3.2" />
              <ellipse cx="300" cy="130" rx="292" ry="92" stroke="#f6d77b" strokeWidth="10" opacity="0.12" />
              <circle cx="592" cy="130" r="7" fill="#fbf0ce" />
              <circle cx="592" cy="130" r="14" fill="#f6d77b" opacity="0.35" />
            </svg>

            {/* pedestal disc */}
            <div
              className="pedestal pointer-events-none absolute bottom-2 left-1/2 h-20 w-[72%] -translate-x-1/2 rounded-[50%] blur-[6px]"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(251,240,206,0.75) 0%, rgba(201,162,39,0.5) 32%, rgba(122,92,16,0.22) 58%, transparent 76%)",
              }}
            />
            <div className="pointer-events-none absolute bottom-6 left-1/2 h-10 w-[58%] -translate-x-1/2 rounded-[50%] border border-gold-300/40 bg-gradient-to-b from-gold-500/25 to-transparent" />

            {/* the jacket */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/varsity-bomber.jpg"
              alt="AUREV Varsity Royalty Bomber — black wool body with leather sleeves and gold rim light"
              className="jacket-turn fade-mask absolute inset-0 m-auto h-[94%] w-auto max-w-none object-contain"
              draggable={false}
            />

            {/* winter collection badge */}
            <div className="gold-ring absolute bottom-8 right-0 flex items-center gap-3 rounded-2xl bg-ink-900/75 px-4 py-3 backdrop-blur sm:right-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-gold-200 to-gold-500 text-ink-900">
                <SnowIcon className="h-5 w-5" />
              </span>
              <span className="font-display text-[0.6rem] font-bold uppercase leading-tight tracking-[0.18em] text-cream">
                Winter
                <br />
                Collection
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
