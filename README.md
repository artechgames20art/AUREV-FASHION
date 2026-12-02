# AUREV FASHION — Premium Luxury E-Commerce Website

A complete, fully functional premium luxury fashion e-commerce website built with a
consistent **black-and-gold** design language, powered by the actual product catalogue
extracted from the supplied PDF catalogues.

**Tagline:** ONLY FOR MILLIONAIRES · *Style That Speaks Before You Do.*

## Architecture

This repository is a **merged** full-stack app:

- **Frontend** — the user-supplied **Next.js 16** app (React 19, Tailwind 4) in the `frontend/`
  directory. It is the storefront the visitor sees.
- **Backend** — the **Express 5 + SQLite** app in `src/` (EJS admin views + JSON API).
  It owns the database, products, orders, WhatsApp receipts and the admin panel.

The Next.js frontend calls the Express backend over a JSON API. Next.js **rewrites**
`/api/*` requests to the backend (default `http://127.0.0.1:3001`), while product images
are served by Next.js from `frontend/public/images/`.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4
- **Backend:** Node.js + Express 5, EJS + express-ejs-layouts (admin)
- **Database:** Node.js built-in SQLite (`node:sqlite`) — no native build required
- Zero native dependencies — runs with `npm install` on Node 22+

## Quick Start

The app runs as **two processes**: the backend (API + admin) and the frontend (storefront).

```bash
# 1. Backend — API, admin, database (port 3001)
npm install
npm run backend

# 2. Frontend — install, build, serve storefront (port 3000)
cd frontend
npm install
npm run build
AUREV_BACKEND=http://127.0.0.1:3001 npm run start -- -p 3000 -H 0.0.0.0
```

The storefront is at **http://localhost:3000**. The admin panel is at
**http://localhost:3001/admin**.

The SQLite database is created and seeded automatically on first backend run from
`data/products.json`.

> Root scripts also provided: `npm run frontend:install`, `npm run frontend:build`,
> `npm run frontend`.

### Permanent Vercel storefront

The public **AUREV** storefront is deployed on Vercel from the `frontend/` directory
(Next.js framework, `npm install`, `npm run build`). `AUREV_BACKEND` is deliberately
left unset there: the catalogue is bundled from `frontend/src/lib/products.json`, and
the built-in order route generates the receipt and WhatsApp link immediately while
keeping the shopper's receipt available in that browser. The local merged setup above
remains the full Express/SQLite + admin deployment; when `AUREV_BACKEND` is set, the
Next.js app uses that backend and its SQLite order database as before.

### Full website + admin on one live link (recommended for admin)

For the complete system — storefront, central SQLite orders and the admin panel on
the **same domain** — deploy the repository root as one Node 22 web service on a
platform such as Render or Railway:

- **Root Directory:** `.` (repository root)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start:full`
- **Persistent disk/volume:** mount it at `/var/data`
- **Environment:**
  - `DATABASE_PATH=/var/data/aurev.db`
  - `ADMIN_USER=admin`
  - `ADMIN_PASS=<choose-a-strong-password>`
  - `SESSION_SECRET=<long-random-secret>`

The launcher in `deploy/start-all.js` runs Express and Next.js internally behind one
public port, so the finished deployment is:

- Store: `https://your-live-link/`
- Admin: `https://your-live-link/admin`
- API: `https://your-live-link/api`

A ready-made Render blueprint is included in `render.yaml`; Railway settings are in
`railway.json`. A persistent disk is essential: without it, hosted containers can be
recreated and SQLite orders would be lost. Do not use the Vercel-only mode when the
central admin database is required.

#### Best free option: Railway Free

Railway's Free plan is the closest free fit for this project because it includes a
small volume. Deploy one service from this repository (branch `main`, root directory
`.`), then before sharing the link:

1. Add a **Volume** mounted at `/var/data` (the free 0.5 GB volume is enough for the
   SQLite order database).
2. Add variables: `DATABASE_PATH=/var/data/aurev.db`, `ADMIN_USER=admin`,
   `ADMIN_PASS=<your-own-strong-password>` and `SESSION_SECRET=<long-random-value>`.
3. In **Networking**, generate the free `*.up.railway.app` domain.

The storefront then has a small **Admin** side-button on every page. It opens a
password popup and signs in to `/admin` on the same domain. Free services can sleep
when idle, so the first visit after a quiet period may take a little longer, and the
monthly free usage credit still applies.

Render Free can also run the site and admin, but it cannot attach a persistent disk
and its local filesystem is reset when the service spins down/restarts/redeploys, so
SQLite orders can be lost there. Use the included `render.yaml` (paid persistent-disk
setup) when the order history must be dependable.

## Product Catalogue

All **144 products** were extracted from the two supplied PDFs:
- `8 Hoodies & Sweatshirt Catalog...pdf` — Round Neck Hoodies, Hooded Sweatshirt, Zip-up Hoodies, Trendy Sweatshirt
- `9 Jacket Catalog...pdf` — Baseball Jacket, Sports Jacket, Technical Jacket, Windbreaker Jacket

**First and last pages of every PDF were completely ignored** (cover, thank-you, about-us,
and contact pages). Only the product pages between them were used. Each product keeps its
exact PDF name and its corresponding image.

Collections align with the frontend nav:
`Men · Women · Casual · Winter` (+ an `All Fashion` view). All images are clothing items
only — no human figures.

## Features

- **Hero section** recreated to the reference image: logo, MEN/WOMEN/CASUAL/WINTER/FASHION
  nav, search + hamburger, PREMIUM COLLECTION label, ONLY FOR MILLIONAIRES headline,
  supporting tagline, gold SHOP NOW button, Premium Quality / Fast Delivery / Modern Style
  indicators, WINTER COLLECTION badge, and an animated rotating hero product on a golden
  podium with orbital glow and floating motion.
- **Homepage** — category cards, Featured Collection, the full 144-product rack,
  "How AUREV Ordering Works", brand promise.
- **Product cards** — real image, exact name, category label, size/colour chips,
  Quick View, View Product, Add to Cart.
- **Product detail pages** — image, name, description, colour & size selection,
  quantity selector, Add to Cart, Apply for Purchase, related products.
- **Persistent cart** — survives navigation & refresh (localStorage), live item count
  in the header, add/remove/update/clear.
- **Checkout** — full name, mobile, WhatsApp, address, city, notes, COD / Advance Payment
  (configurable instructions), order review.
- **Order receipt & WhatsApp** — unique order ID, professional receipt displayed on-site,
  complete order details prefilled and opened on WhatsApp at the official order number
  **+923706949224**. Orders are saved to the database regardless of the WhatsApp action,
  and status is clearly **Pending Confirmation** (WhatsApp opening ≠ order confirmed).
- **Admin dashboard** (`/admin` on the backend port) — add/edit/delete products & images,
  manage categories, manage orders & status (Pending → Confirmed → Processing → Dispatched →
  Delivered → Cancelled), manage payment & delivery settings, view receipts. Protected by
  authentication.
- **All pages** — Home, Men, Women, Casual, Winter, Fashion, All Products, product details,
  cart, checkout, order receipts, search, 404.
- **Responsive** — desktop, laptop, tablet, Android, iPhone, with a dedicated mobile menu.
- **No prices anywhere** — prices are left for the administrator to configure later.

## Admin

- Login: `http://localhost:3001/admin/login`
- Default credentials (change via `.env`): **admin / aurev-admin-2026**
- Set real credentials with `ADMIN_USER` / `ADMIN_PASS` in `.env` before deploying.

## Configuration Requirements (for the store owner)

1. **Admin password** — set `ADMIN_USER` / `ADMIN_PASS` in `.env` before deploying.
2. **Product prices** — none are displayed. Add prices per product in Admin → Products, or
   leave blank to keep them hidden.
3. **Payment instructions** — COD and Advance Payment instructions/details are configurable
   in Admin → Settings (no bank accounts are hardcoded).
4. **Delivery settings** — delivery note configurable in Admin → Settings.
5. **Sizes & colours** — configurable per product in Admin → Products; defaults in Settings.
6. **WhatsApp number** — the official order number `+923706949224` is set in `src/config.js`.

## Project Structure

```
frontend/                 Next.js storefront (the visitor-facing UI)
  src/app/                pages (home, collection, product, cart, checkout, orders, search)
  src/components/         Hero, Navbar, ProductCard, ProductGrid, PurchasePanel, etc.
  src/lib/                data.ts (API client), cart.tsx, receipt.ts, site.ts, types.ts
  public/images/          hero/category art + 144 product images

src/                      Express backend
  app.js                  Express app, session, layout, /api mount
  config.js               Brand, paths, WhatsApp, admin config
  db/index.js             SQLite schema, seeding, queries
  orders.js               Order ID, receipt, WhatsApp link
  routes/
    api.js                JSON API for the frontend (products, categories, orders, site)
    shop.js               storefront routes (EJS)
    cart.js, checkout.js  cart & checkout (EJS)
    admin.js              admin panel (EJS, protected)

views/                    EJS layout, partials, pages, admin
public/css/style.css      Black-and-gold design system (backend admin)
public/js/                app.js, admin.js
data/
  products.json           144 seeded products
  images/                 144 product images extracted from the PDFs
```
