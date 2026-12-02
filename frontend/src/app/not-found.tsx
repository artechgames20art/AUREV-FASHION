import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 pt-24 text-center">
      <p className="eyebrow font-display text-[0.68rem] font-semibold text-gold-300">Error 404</p>
      <h1 className="mt-4 font-display text-5xl font-black uppercase italic leading-none tracking-tight text-cream sm:text-6xl">
        Piece <span className="gold-text">Not Found</span>
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
        This page slipped out of the collection. Head back to the rack and find something that speaks before you do.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/collection/all" className="btn-gold">
          Browse Collection
        </Link>
        <Link href="/" className="btn-outline">
          Back Home
        </Link>
      </div>
    </div>
  );
}
