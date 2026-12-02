const ITEMS = [
  "✦ New Drop — Winter Collection",
  "Only For Millionaires",
  "Premium Quality",
  "Fast Delivery 🚚",
  "Apply For Purchase",
  "Cash on Delivery Available",
  "Modern Style",
  "AUREV Fashion",
];

export default function Ticker() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative z-10 mt-6 overflow-hidden border-y border-gold-500/25 bg-ink-900/70 py-3.5">
      <div className="marquee-track">
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-6 whitespace-nowrap px-6 font-display text-[0.7rem] font-bold uppercase tracking-[0.3em] text-gold-200/90"
          >
            {item}
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400/70" />
          </span>
        ))}
      </div>
    </div>
  );
}
