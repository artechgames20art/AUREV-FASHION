# AUREV FASHION — Premium Luxury E-Commerce Website

A complete, fully functional premium luxury fashion e-commerce website built with a
consistent **black-and-gold** design language, powered by the actual product catalogue
extracted from the supplied PDF catalogues.

**Tagline:** ONLY FOR MILLIONAIRES · *Style That Speaks Before You Do.*

## Tech Stack
- **Node.js + Express 5** — server
- **Node.js built-in SQLite** (`node:sqlite`) — database (no native build required)
- **EJS + express-ejs-layouts** — server-rendered views
- **Vanilla JS** — client interactivity (cart, selectors, animations)
- Zero native dependencies — runs with `npm install` on Node 22+

## Quick Start
```bash
npm install
npm start          # serves on http://localhost:3000
```
The database is created and seeded automatically on first run from `data/products.json`.

## Product Catalogue
All **144 products** were extracted from the two supplied PDFs:
- `8 Hoodies & Sweatshirt Catalog...pdf` — Round Neck Hoodies, Hooded Sweatshirt, Zip-up Hoodies, Trendy Sweatshirt
- `9 Jacket Catalog...pdf` — Baseball Jacket, Sports Jacket, Technical Jacket, Windbreaker Jacket

**First and last pages of every PDF were completely ignored** (cover, thank-you, about-us,
and contact pages). Only the product pages between them were used. Each product keeps its
exact PDF name and its corresponding image.

Categories derived from the actual catalogue:
`Hoodies · Sweatshirts · Jackets · Varsity Jackets · Windbreaker Jackets`

## Features
- **Hero section** recreated to the reference image: logo, MEN/WOMEN/CASUAL/WINTER/FASHION
  nav, search + hamburger, PREMIUM COLLECTION label, ONLY FOR MILLIONAIRES headline,
  supporting tagline, gold SHOP NOW button, Premium Quality / Fast Delivery / Modern Style
  indicators, WINTER COLLECTION badge, and an animated rotating hero product on a golden
  podium with orbital glow and floating motion.
- **Homepage** — New Arrivals, Featured Collection, Men's, Winter, Hoodies, T-Shirts
  (Sweatshirts), Jackets, Best Sellers, Explore All Products.
- **Product cards** — real image, exact name, category label, size/colour chips,
  Quick View, View Product, Add to Cart.
- **Product detail pages** — gallery, name, description, colour & size selection,
  quantity selector, Add to Cart, Apply for Purchase, related products, back-to-collection.
- **Persistent cart** — survives navigation & refresh (server-side session), live item count
  in the header, add/remove/update/clear, continue shopping, proceed to checkout.
- **Checkout** — full name, mobile, WhatsApp, address, city, postal code, instructions,
  COD / Advance Payment (configurable instructions), order review.
- **Order receipt & WhatsApp** — unique order ID, professional receipt displayed on-site,
  complete order details prefilled and opened on WhatsApp at the official order number
  **+923706949224**. Orders are saved to the database regardless of the WhatsApp action,
  and status is clearly **Pending Confirmation** (WhatsApp opening ≠ order confirmed).
- **Admin dashboard** (`/admin`) — add/edit/delete products & images, manage categories,
  manage orders & status (Pending → Confirmed → Processing → Dispatched → Delivered →
  Cancelled), manage payment & delivery settings, view receipts. Protected by authentication.
- **All pages** — Home, Men, Women, Casual, Winter, Fashion, All Products, product details,
  cart, checkout, order receipt, About, Contact, Privacy, Terms.
- **Responsive** — desktop, laptop, tablet, Android, iPhone, with a dedicated mobile hero.
- **No prices anywhere** — prices are left for the administrator to configure later.

## Admin
- Login: `/admin/login`
- Default credentials (change via `.env`): **admin / aurev-admin-2026**
- Set real credentials with `ADMIN_USER` / `ADMIN_PASS` in `.env` before deploying.

## Configuration Requirements (for the store owner)
1. **Admin password** — set `ADMIN_USER` / `ADMIN_PASS` in `.env` (or via the admin panel).
2. **Product prices** — none are displayed. Add prices per product in Admin → Products, or
   leave blank to keep them hidden.
3. **Payment instructions** — COD and Advance Payment instructions/details are configurable
   in Admin → Settings (no bank accounts are hardcoded).
4. **Delivery settings** — delivery note configurable in Admin → Settings.
5. **Sizes & colours** — configurable per product in Admin → Products; defaults in Settings.
6. **WhatsApp number** — the official order number `+923706949224` is set in `src/config.js`.

## Project Structure
```
src/
  app.js            Express app, session, layout
  config.js         Brand, paths, WhatsApp, admin config
  db/index.js       SQLite schema, seeding, queries
  orders.js         Order ID, receipt, WhatsApp link
  routes/           shop, cart, checkout, admin
views/              EJS layout, partials, pages, admin
public/css/style.css   Black-and-gold design system
public/js/          app.js (storefront), admin.js
data/
  products.json     144 seeded products
  images/           144 product images extracted from the PDFs
```
