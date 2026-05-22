# Next.js Conversion — Design Spec

**Date:** 2026-05-22
**Project:** Gadgetly — convert static HTML+vanilla JS ecommerce demo to Next.js (App Router, JavaScript) with static JSON files and no database.

---

## 1. Goals

- Preserve the existing demo's behavior end-to-end: browse products, cart, fake auth, checkout, orders, admin CRUD.
- Replace `localStorage` as the products/orders "database" with static JSON files under `data/`.
- Use Next.js 14+ App Router with JavaScript (no TypeScript).
- Use Tailwind via npm + PostCSS (no CDN).
- Keep mutations server-side via API routes that read/write the JSON files.
- Keep the cart and the fake `currentUser` purely client-side in `localStorage` (no auth backend).

## 2. Non-goals

- No real authentication, no payment integration, no production database.
- No static export (`next export`) — mutations require a Node server.
- No SSR caching strategies beyond defaults; correctness over performance.

## 3. Known constraints

- API routes writing to the local filesystem **work in dev and on Node hosts** only. They will **not** persist on serverless platforms (Vercel) because the filesystem is ephemeral/read-only. This is acceptable for the teaching demo. Document this in the README.

## 4. Repository layout

```
ecommerce/
├── legacy/                       # archived old static site
│   ├── index.html, product.html, cart.html, checkout.html,
│   ├── login.html, register.html, profile.html, orders.html, admin.html
│   ├── js/  (products.js, cart.js, auth.js, orders.js, layout.js)
│   └── partials/ (nav.html, footer.html)
├── app/
│   ├── layout.js                 # root layout: <Nav/>, <Footer/>, globals.css
│   ├── globals.css               # @tailwind base/components/utilities
│   ├── page.js                   # home + product grid (server)
│   ├── product/[id]/page.js      # product detail (server)
│   ├── cart/page.js              # 'use client'
│   ├── checkout/page.js          # 'use client'
│   ├── login/page.js             # 'use client'
│   ├── register/page.js          # 'use client'
│   ├── profile/page.js           # 'use client'
│   ├── orders/page.js            # 'use client' (reads via fetch /api/orders)
│   ├── admin/page.js             # 'use client' (tabs)
│   └── api/
│       ├── products/route.js          # GET, POST (replace all)
│       ├── products/[id]/route.js     # GET, PUT, DELETE
│       ├── orders/route.js            # GET (?email=), POST
│       └── orders/[id]/route.js       # PATCH (status update)
├── components/
│   ├── Nav.js                    # 'use client' (badge reads localStorage)
│   ├── Footer.js
│   ├── ProductCard.js
│   ├── ProductGrid.js            # 'use client' (search filter)
│   ├── SearchBar.js
│   ├── CartTable.js              # 'use client'
│   ├── CheckoutForm.js           # 'use client'
│   ├── AuthForm.js               # 'use client' (login + register)
│   ├── ProfileForm.js            # 'use client'
│   ├── OrderList.js              # 'use client'
│   └── admin/
│       ├── AdminTabs.js
│       ├── Dashboard.js
│       ├── ProductsAdmin.js
│       └── OrdersAdmin.js
├── lib/
│   ├── db.js                     # server-only: readProducts/writeProducts/readOrders/writeOrders
│   ├── cart.js                   # client-only: localStorage cart helpers
│   ├── auth.js                   # client-only: currentUser helpers
│   ├── orders-client.js          # client-only: fetch wrappers for /api/orders
│   └── format.js                 # currency, date helpers
├── data/
│   ├── products.json             # seed (6 items) + any admin edits
│   └── orders.json               # appended on checkout, status updated by admin
├── public/
│   └── (any static assets)
├── tailwind.config.js
├── postcss.config.js
├── next.config.js
├── package.json
├── README.md                     # updated for Next.js
└── docs/superpowers/specs/2026-05-22-nextjs-conversion-design.md
```

## 5. Data shapes

`data/products.json`:
```json
[
  {
    "id": 1,
    "name": "Wireless Noise-Cancelling Headphones",
    "price": 199,
    "category": "Audio",
    "image": "https://placehold.co/600x400?text=Headphones",
    "description": "...",
    "stock": 24,
    "rating": 4.7
  }
]
```

`data/orders.json`:
```json
[
  {
    "id": "ord_2026...",
    "email": "user@example.com",
    "date": "2026-05-22T12:34:56.000Z",
    "items": [{ "id": 1, "qty": 2, "name": "...", "price": 199 }],
    "total": 398,
    "status": "pending"
  }
]
```

Cart (localStorage `cart`): `[{ id, qty }]` — unchanged.
Auth (localStorage `currentUser`): `{ email, name?, phone?, address? }` — unchanged.

## 6. `lib/db.js` API (server)

```js
// All functions are async and use fs/promises.
// Files are created with defaults on first read if missing.
readProducts(): Promise<Product[]>
writeProducts(products: Product[]): Promise<void>
getProductById(id: number): Promise<Product | undefined>
updateProduct(id: number, patch: Partial<Product>): Promise<Product>
deleteProduct(id: number): Promise<void>
resetProducts(): Promise<void>          // restore seed

readOrders(): Promise<Order[]>
writeOrders(orders: Order[]): Promise<void>
createOrder(payload: { email, items, total }): Promise<Order>
updateOrderStatus(id: string, status: string): Promise<Order>
```

Implementation notes:
- Read JSON with `fs.readFile`, parse, return.
- Write JSON with `fs.writeFile` after `JSON.stringify(_, null, 2)`.
- A simple in-process mutex (a chained `Promise`) serializes writes to avoid interleaved read-modify-write.
- Seed is embedded as `SEED_PRODUCTS` constant in `lib/db.js`; if `data/products.json` is missing, write the seed and return it.

## 7. API routes

| Method | Path | Behavior |
|---|---|---|
| GET | `/api/products` | All products |
| POST | `/api/products` | Replace full list (body = array) |
| GET | `/api/products/[id]` | One product |
| PUT | `/api/products/[id]` | Patch product |
| DELETE | `/api/products/[id]` | Remove product |
| GET | `/api/orders?email=...` | Orders filtered by email; no `email` = all (admin) |
| POST | `/api/orders` | Create order; body `{ email, items, total }` |
| PATCH | `/api/orders/[id]` | Update `status` |

All routes return JSON. Errors return `{ error: string }` with appropriate status (400 invalid body, 404 not found, 500 fs error).

## 8. Pages — behavior summary

- **`/`** (server): reads products via `lib/db.js`, renders hero + `<ProductGrid products={...}/>`. Search/filter is client-side inside `ProductGrid`.
- **`/product/[id]`** (server): reads one product. Renders detail. "Add to cart" + "Buy now" buttons are inside a small client component that calls `lib/cart.js`.
- **`/cart`** (client): reads localStorage cart, joins against products fetched from `/api/products`, shows table + totals, links to `/checkout`.
- **`/checkout`** (client): shipping + payment form (fake fields). On submit: `POST /api/orders`, clear cart, redirect to `/orders`.
- **`/login`, `/register`** (client): sets `currentUser` in localStorage, redirects to `/profile`.
- **`/profile`** (client): view + edit `currentUser`, logout button.
- **`/orders`** (client): fetches `/api/orders?email=<currentUser.email>`, renders list.
- **`/admin`** (client): tabs.
  - Dashboard: small counts derived from `/api/products` and `/api/orders` (no auth guard — same as original demo).
  - Products: list, edit, delete, add, reset.
  - Orders: list, update status.

## 9. Nav and Footer

- Defined once in `app/layout.js` so every route gets them.
- `<Nav/>` is a client component because the cart badge reads `localStorage.cart`. Use a `storage` event listener to refresh the badge across tabs.

## 10. Styling

- `tailwind.config.js` content globs cover `./app/**/*.{js,jsx}` and `./components/**/*.{js,jsx}`.
- `postcss.config.js` with `tailwindcss` + `autoprefixer`.
- Port classes from each old HTML page directly into the corresponding component. No design changes.

## 11. Error handling

- Server routes: try/catch around fs ops, return `{ error }` + 5xx.
- Client fetches: surface a small inline error message on the page (no toast system).
- Form validation: minimal — required fields only. Same level as original demo.

## 12. Testing plan

Manual smoke (no automated tests in scope):
1. `npm run dev`, visit `/`, see 6 products from `data/products.json`.
2. Click product → detail loads → "Add to cart" → nav badge increments.
3. `/cart` shows item, totals correct.
4. `/register` with `a@b.com`, fill name → redirect `/profile`.
5. `/checkout` submit → `data/orders.json` gets new entry → redirect `/orders` shows it.
6. `/admin` → Products → edit a name → refresh `/` → name updated.
7. `/admin` → Orders → change status → `/orders` reflects.
8. Reset products in admin → seed restored in `data/products.json`.

## 13. Conversion mapping (old → new)

| Old | New |
|---|---|
| `js/products.js` `SEED_PRODUCTS` | `data/products.json` + `SEED_PRODUCTS` const in `lib/db.js` |
| `js/products.js` functions | `lib/db.js` (server) + `/api/products*` |
| `js/cart.js` | `lib/cart.js` (client, same API) |
| `js/auth.js` | `lib/auth.js` (client, same API) |
| `js/orders.js` | `lib/orders-client.js` (fetch wrappers) + `/api/orders*` |
| `partials/nav.html` injected via fetch | `<Nav/>` in `app/layout.js` |
| `partials/footer.html` injected via fetch | `<Footer/>` in `app/layout.js` |
| Tailwind CDN `<script>` | `globals.css` with `@tailwind` directives |
| `*.html` per route | `app/<route>/page.js` |

## 14. Out of scope

- Real auth, real payments, real DB.
- Image hosting (continue using `placehold.co` URLs).
- Static export, PWA, i18n, accessibility audit.
- Automated test suite.

## 15. Risks

- **Filesystem persistence on serverless**: documented limitation; user is aware. Acceptable for local-teaching demo.
- **Concurrent writes**: in-process mutex in `lib/db.js` handles dev; multi-process production hosting would need a real DB.
- **Hydration mismatches**: client-only state (cart badge, currentUser) must be read inside `useEffect`, not during SSR.

## 16. Deliverable

A working `npm run dev` Next.js project at the repo root, with the legacy site archived under `legacy/`, README updated, and all routes from §8 functional per §12 smoke tests.
