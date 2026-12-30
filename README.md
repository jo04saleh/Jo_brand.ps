# Jo Brand · جو براند

Storefront and design studio for Jo Brand, a DTF printing and machine-embroidery atelier.

- **Ready designs**: catalog with filters, product page (gallery, sizes, size guide, quantity), cart.
- **Design studio**: photoreal garments (tee, hoodie, sweatshirt, scrub, lab coat, tote) recoloured in the browser; Arabic/English text in 14 fonts, image upload with a print-clarity (DPI) check, layers, undo, front/back, full-screen preview. The customer sends the design for pricing.
- **Accounts and orders**: sign up with mobile number, checkout with **cash on delivery**, order tracking, notifications.
- **Admin**: price requests (send price / ask for changes), orders and status, ready designs (add, price, hide), pieces and colours shown in the studio, delivery areas and fees, admin notifications.
- Arabic (RTL) and English, responsive from phone to desktop.

## Stack
Next.js 15 (App Router, React 19, TypeScript) · API route handlers · PostgreSQL with Drizzle ORM · fabric.js for the studio canvas · JWT session cookie (jose) · bcrypt.

> The requirements document named Prisma; this build uses Drizzle instead because it needs no native engine binaries, so it installs and runs anywhere (including serverless hosts). The schema is in `src/lib/server/schema.ts`.

## Run locally
```bash
npm install
cp .env.example .env      # optional: without DATABASE_URL a built-in Postgres (PGlite) is stored in ./.data
npm run dev               # http://localhost:3000
```
First admin account comes from `ADMIN_PHONE` / `ADMIN_PASSWORD` (defaults `0590000000` / `jobrand`, change them).

## Production
1. Create a PostgreSQL database (Supabase, Neon, Railway or your server) and set `DATABASE_URL`.
2. Set `AUTH_SECRET` (long random string), `ADMIN_PHONE`, `ADMIN_PASSWORD`.
3. `npm run build && npm start`, or import the repo on Vercel. Tables are created on first start.

## Static preview
`npm run build:demo` exports a server-less preview to `out/`, where accounts, orders and admin data live in the visitor's browser (demo admin: `0590000000` / `jobrand`). The workflow in `.github/workflows/pages.yml` publishes it to GitHub Pages on every push to `main`.

## Structure
```
src/app/            pages (home, designs, design, studio, checkout, thanks, account, admin) and api/
src/components/     app context (language, cart, user, notifications), nav, cart drawer, shared UI
src/lib/            dictionary, catalog, business rules, types, store (API client + browser demo)
src/lib/server/     database, schema, auth and helpers
src/studio/         the canvas engine
public/img/         photography, logo, garment shading/mask maps
```
