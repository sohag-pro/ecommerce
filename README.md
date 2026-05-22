# Gadgetly — Next.js teaching demo

A small ecommerce demo built with Next.js 14+ (App Router, JavaScript). No real backend, no database — products and orders are stored as JSON files under `data/`. Cart and the fake `currentUser` live in the browser's `localStorage`.

The original plain-HTML version is preserved under `legacy/`.

## Running

```sh
npm install
npm run dev
```

Then visit http://localhost:3000.

## Structure

```
app/                Next.js routes (pages + /api)
components/         UI components (server + client)
lib/
  db.js             server: fs read/write JSON in data/
  cart.js, auth.js  client: localStorage helpers
  orders-client.js  client: fetch wrappers
  format.js         currency + date formatting
data/
  products.json     seed list, mutated by admin
  orders.json       written on checkout, status updated by admin
legacy/             archived original static site
docs/superpowers/   design spec + implementation plan
```

## Deployment caveat

API routes in this project write to the local filesystem (`data/*.json`). This works on a Node host (or `npm run dev`) but **will not persist on serverless platforms like Vercel**, where the filesystem is read-only. For a real deployment, swap `lib/db.js` for a database (Postgres, SQLite, etc.) — the route handlers stay the same.

## Spec + plan

- Design: `docs/superpowers/specs/2026-05-22-nextjs-conversion-design.md`
- Implementation plan: `docs/superpowers/plans/2026-05-22-nextjs-conversion.md`
