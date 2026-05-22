# CLAUDE.md

Guidance for Claude Code when working in this repo.

## Project

**Gadgetly** — a teaching ecommerce demo. Originally a flat HTML + vanilla JS site that used `localStorage` as a fake database. Being converted to **Next.js 14+ App Router (JavaScript)** with static JSON files under `data/` and **no real database**.

The old static site is preserved under `legacy/` for reference. New work happens in `app/`, `components/`, `lib/`, `data/`.

## Conversion status

See `docs/superpowers/specs/2026-05-22-nextjs-conversion-design.md` for the full design.

- Spec written and approved: 2026-05-22.
- Implementation plan: not yet written.
- Code conversion: not yet started.

When asked to continue this conversion, read the spec first.

## Architecture (target state)

```
app/                 Next.js App Router pages + API routes
  layout.js          root layout with <Nav/> + <Footer/>
  page.js            home (server, reads products via lib/db.js)
  product/[id]/      product detail (server)
  cart/              client, localStorage cart
  checkout/          client, POSTs to /api/orders
  login/, register/, profile/, orders/, admin/
  api/products/      GET, POST, /[id] GET PUT DELETE
  api/orders/        GET (?email=), POST, /[id] PATCH
components/          UI components (server + 'use client')
lib/
  db.js              server: fs read/write JSON in data/, with seed fallback + write mutex
  cart.js            client: localStorage cart helpers
  auth.js            client: localStorage currentUser helpers
  orders-client.js   client: fetch wrappers for /api/orders
  format.js          currency + date helpers
data/
  products.json      seed + admin edits (mutated by API routes)
  orders.json        appended on checkout, status updated by admin
legacy/              archived original HTML + JS site
```

## Conventions

- **JavaScript only** — no TypeScript. Match the original demo's tone.
- **Tailwind via npm + PostCSS** — no CDN script. Classes ported verbatim from old HTML.
- **Server components by default**; mark client islands with `'use client'` only when they touch `localStorage`, forms, or browser events.
- **No real auth.** `currentUser` lives in `localStorage`; pages do not gate access (same as original demo).
- **Cart stays client-only** in `localStorage`. Only orders and products hit the JSON files via API routes.
- **Mutations go through API routes**, never directly from a page to `lib/db.js` on the client. Server components may import `lib/db.js` directly for reads.
- **Write serialization**: `lib/db.js` uses an in-process promise chain to avoid interleaved read-modify-write on the JSON files.

## Constraints to remember

- API routes that write to `data/*.json` work in **dev and on Node hosts only**. They will not persist on Vercel / serverless (read-only filesystem). This is acceptable for the demo. Mention this to the user if they bring up deployment.
- Don't add features outside the spec without asking. Stick to the conversion mapping in spec §13.
- Don't introduce a real database, real auth, real payments, or static export — explicitly out of scope.

## Running (after conversion)

```sh
npm install
npm run dev    # http://localhost:3000
```

Currently (pre-conversion) the legacy site runs with `python3 -m http.server 8000` against the repo root or `legacy/`.

## When asked to extend the spec or change scope

Update `docs/superpowers/specs/2026-05-22-nextjs-conversion-design.md` rather than starting a new doc. Keep this CLAUDE.md aligned with the spec.
