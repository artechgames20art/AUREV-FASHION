# AUREV Fashion — Master Build Prompt (Best Version)

> Ye prompt kisi bhi AI builder / developer ko dein — puri website isi se banegi.

---

**Brand:** AUREV Fashion — luxury clothing brand (jackets, hoodies, tees, winter wear).
**Theme:** Black + gold luxury (reference hero image ke exact jaisa). Puri website par yahi theme continue ho.

## 1. Hero Section (reference image ke EXACT jaisa)
- Full-width rounded panel, patli gold border, andar gold bokeh / blurred light background.
- Top bar: gold "A" monogram logo + "AUREV" wordmark (left) · nav center: `MEN · WOMEN · CASUAL · WINTER — FASHION` · right: search icon + hamburger menu.
- Left side: eyebrow `PREMIUM COLLECTION —` (gold line ke sath), bada headline **"ONLY FOR"** (white) + **"MILLIONAIRES"** (gold gradient, shimmer), tagline *"Style That Speaks Before You Do."*, gold outlined pill button **"SHOP NOW →"** (bag icon), neeche trust row: 🛡 Premium Quality · ⚡ Fast Delivery · 🧥 Modern Style.
- Right side: black varsity jacket (wool body, leather sleeves, cream "R" patch) **animated — hamesha ghoomti/float karti rahe**, uske charon taraf **rotating golden orbit ring**, neeche glowing gold pedestal disc, peeche ghost gold "V" letter, bottom-right badge **"WINTER ❄ COLLECTION"**.
- Jacket par mouse-move parallax ho.

## 2. Neeche store jaisa flow (scroll)
- Gold ticker strip (New Drop · Only For Millionaires · Fast Delivery…).
- "Shop by Category" — MEN / WOMEN / CASUAL / WINTER tiles.
- Product grid (featured + full rack). Har product card: image, naam, category, size chips, colour dots, **View** + **Add to Cart** buttons.
- "How AUREV Ordering Works" section (3 steps + sample receipt card).
- Brand promise row + footer (WhatsApp number, COD 🚚 / Advance 💳, no-price note).

## 3. Product page (har product ka apna page khule)
- Breadcrumb, badi image, naam, description, product details, size & fit.
- **Colours** (swatches) + **Sizes** (S–XXL chips) + **Quantity** selector.
- Do buttons: **ADD TO CART** (cart mein add) aur **APPLY FOR PURCHASE** (cart mein add karke seedha checkout par le jaye).
- **Price kahin bhi nahi likha ho** — price baad mein owner khud add karega.

## 4. Cart
- Items list: image, naam, size, colour, quantity +/- , remove.
- Summary panel + **"APPLY FOR PURCHASE →"** button jo checkout par le jaye.

## 5. Checkout (Apply for Purchase)
- Form: Customer Name, Phone/WhatsApp, Delivery Address, City, Notes.
- **Payment method:** 🚚 Cash on Delivery ya 💳 Advance Payment (bank details WhatsApp par share hone ka note).
- **Confirm Order** click karte hi order DB mein save ho aur receipt generate ho.

## 6. Receipt (order confirm hote hi)
- Receipt mein sab kuch ho: order number, date, status, customer name, phone, delivery address, city, notes, items (naam + size + colour + qty), payment method, total pieces.
- Receipt **automatically WhatsApp number `+923706949224` par send** ho (wa.me deep link pre-filled message ke sath) + receipt page par buttons: *Send to WhatsApp*, *Copy Receipt*, *Print / Save PDF*.
- `/orders` page par saare receipts ki list ho.

## 7. Products (PDF se)
- Jo product catalogue PDF di jaye: uska **pehla aur aakhri page completely ignore** karna hai.
- Beech ke pages par jo products hain unke **images + neeche likhe hue naam** utha kar catalogue mein add karna hai; **categories khud samajh kar** (Men/Women/Casual/Winter) assign karni hain. Prices PDF mein hon bhi to online **kabhi show nahi** karne.

## 8. Tech (jo implement hua hai)
- Next.js App Router + TypeScript + Tailwind v4, PostgreSQL + Drizzle ORM.
- Tables: `categories`, `products`, `orders`, `order_items`. Idempotent seed (8 products).
- WhatsApp: `https://wa.me/923706949224?text=<receipt>` — auto-open on confirm + manual button.
- Pages: `/`, `/collection/[slug]`, `/product/[slug]`, `/search`, `/cart`, `/checkout`, `/orders`, `/orders/[orderNumber]`.
- APIs: `GET/POST /api/orders`, `GET /api/products`, `GET /api/health`.
