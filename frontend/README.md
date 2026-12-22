# BENCHMARK. — PC Hardware Retail Demo

Two separate apps in one project:
- **Storefront** (`/`) — what customers see. PC Builder, cart, wishlist.
- **Console** (`/admin/`) — owner-only admin. Built as its own bundle, so
  none of its code (including the charts library) ever ships to customers
  visiting the storefront.

React + Vite + Tailwind + Framer Motion + Recharts.

## Run it in Termux

```bash
pkg update && pkg upgrade -y
pkg install nodejs-lts -y

cd ~/benchmark-demo   # wherever you unzipped it — must be in Termux's
                      # own home dir, not the shared Downloads folder
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`).
- Storefront: `http://localhost:5173/`
- Owner console: `http://localhost:5173/admin/` (demo password: `admin123`)

Open from another device on the same Wi-Fi using your phone's LAN IP
(`ip addr show wlan0` to find it), e.g. `http://192.168.x.x:5173/admin/`.

## Real product data, no real images (yet)

Every product is a **real, current part** — actual names and headline specs
(RTX 4070 Super, Ryzen 7 7800X3D, Samsung 990 Pro, etc.), not placeholders.
Prices are reasonable estimates for the demo, not a live price feed — check
current listings before this goes near a real checkout.

**Images are intentionally left blank.** I can't legally scrape or embed
official manufacturer product photos (they're trademarked), and I don't have
a way to generate or download image files into this project from where I'm
running. Every product card and Quick View already has full image support
though — when `image` is empty, it falls back cleanly to the category icon
you see now. To add real photos:

1. Get real photos — either:
   - Free stock photography from [unsplash.com](https://unsplash.com) or
     [pexels.com](https://pexels.com) (free for commercial use), or
   - Official manufacturer press-kit / affiliate images once you're a
     registered reseller, or
   - Photos you take yourself once you're stocking real inventory
2. Drop the files in `public/images/products/` (create the folder)
3. In the owner console, edit each product and set its **Image URL** field
   to `/images/products/your-file.jpg` — or set it directly in
   `src/data/catalog.js` for the whole catalog at once
4. Done — no component code changes needed either way

## What's in this version

**Storefront**
- Animated hero, trust badges, category showcase
- Product grid with search, sort, category + saved filters
- Quick View modal with description, related parts, wishlist, quantity
- **PC Builder** — guided step-by-step configurator with a running total
- Cart drawer with a simulated checkout flow
- Testimonials, newsletter section, full footer

**Owner console** (`/admin/`, separate app)
- Stat cards, stock-by-category chart, in/out-of-stock chart
- Recent-activity feed
- Product table: inline edit (including description + image URL), bulk
  select + delete, CSV export
- Password-gated demo login (see below for what that actually means)

## What's simulated vs. real — read this before pitching it as "live"

- **Storage:** plain browser `localStorage`. The storefront and console stay
  in sync *only* because they share an origin in this dev/demo setup — no
  real backend or database yet.
- **Checkout:** shows a confirmation screen and clears the cart. No payment
  provider is wired up and nothing ships.
- **Owner login:** a client-side password check (`admin123`), not real
  authentication — anyone who reads the source code can bypass it. Fine for
  a client demo, not fine for a live store.
- Reviews, ratings, and "builds shipped" stats are placeholder marketing copy.
- Product specs are headline figures for demo purposes — verify against
  current manufacturer datasheets before publishing them anywhere real.

## Project structure

```
index.html             storefront entry (served at "/")
admin/index.html        console entry (served at "/admin/", separate bundle)
src/
  main.jsx / App.jsx           storefront app root
  admin-main.jsx / AdminApp.jsx   console app root
  data/catalog.js         real product data + copy
  lib/                     storage + style helpers
  hooks/                   theme, cart, wishlist, toast, inventory
  components/              header, footer, cart drawer, quick view, ProductVisual
  storefront/              hero, grid, PC builder, testimonials, etc.
  dashboard/               console: stats, charts, activity, product table
```

## Building for real deployment

```bash
npm run build
```
Outputs both bundles into `dist/` (`dist/index.html` +
`dist/admin/index.html`). Deploy `dist/` to any static host — most
(Netlify, Vercel, GitHub Pages) will correctly serve `/admin/` as its own
route automatically.

For genuinely separate domains (e.g. `store.yoursite.com` and
`admin.yoursite.com`) instead of one domain with an `/admin/` path, you'd
need a real backend so both apps read/write the same data — localStorage
can't cross domains. That's the natural next step below.

## Turning this into a real product

- A real backend (e.g. Supabase, or Node/Express + Postgres) so inventory,
  cart, and orders sync across devices and domains
- Real authentication for the console (not the client-side password check)
- A real payment provider wired into checkout
- Real product photography, sourced as described above
- Hosting for the frontend(s) + API/DB

Happy to build any of these next — just say which piece.
