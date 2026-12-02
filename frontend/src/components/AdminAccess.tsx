"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CloseIcon, ShieldIcon } from "@/components/Icons";

export default function AdminAccess() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open ]);

  return (
    <>
      {/* Small side tab — visible on every storefront page. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open admin login"
        className="group fixed right-0 top-1/2 z-[85] flex -translate-y-1/2 items-center gap-2 rounded-l-2xl border border-r-0 border-gold-400/50 bg-ink-900/90 py-3 pl-2.5 pr-2 text-gold-200 shadow-[0_10px_35px_rgba(0,0,0,0.45)] backdrop-blur transition-all hover:bg-ink-800 hover:pr-3"
      >
        <ShieldIcon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
        <span className="font-display text-[0.58rem] font-black uppercase tracking-[0.28em] [writing-mode:vertical-rl]">
          Admin
        </span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[100] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Admin login">
          <button
            type="button"
            aria-label="Close admin login"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm"
          />
          <div className="panel relative w-full max-w-sm p-7 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-gold-500/25 text-cream/80 transition-colors hover:border-gold-300 hover:text-gold-200"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold-200 to-gold-500 text-ink-900">
              <ShieldIcon className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-black uppercase italic tracking-tight text-cream">
              Admin <span className="gold-text">Login</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Password daalo aur apna AUREV control panel kholo.
            </p>

            <form method="POST" action="/admin/login" className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Username
                </span>
                <input
                  name="username"
                  defaultValue="admin"
                  autoComplete="username"
                  className="field"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Admin Password
                </span>
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Apna admin password daalo"
                  className="field"
                  required
                  autoFocus
                />
              </label>
              <button type="submit" className="btn-gold w-full py-3.5">
                Login to Admin
              </button>
            </form>

            <div className="mt-5 text-center">
              <Link href="/admin" onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-gold-200">
                Already logged in? Open panel
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
