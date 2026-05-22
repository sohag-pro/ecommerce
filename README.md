# Gadgetly — a teaching ecommerce demo

A deliberately small, **plain HTML + vanilla JS** ecommerce site. No build step, no framework, no backend. Everything is fake and lives in `localStorage` so you can read the code top-to-bottom and see how the pieces connect.

> Audience: junior developers learning how an ecommerce site is structured.

---

## What's where

```
/
├── index.html         home + product listing
├── product.html       product detail (reads ?id= from URL)
├── cart.html          shopping cart
├── checkout.html      shipping + payment form, places the order
├── login.html         fake login (email only)
├── register.html      fake signup (email only)
├── profile.html       current user + editable profile fields
├── orders.html        order history for the current user
├── admin.html         admin: dashboard, products CRUD, order status
│
├── partials/
│   ├── nav.html       top nav, loaded via fetch() into every page
│   └── footer.html    site footer, loaded the same way
│
├── js/
│   ├── products.js    PRODUCTS array — the "database" of products
│   ├── cart.js        cart CRUD on top of localStorage
│   ├── auth.js        currentUser get/set/clear
│   └── orders.js      order CRUD on top of localStorage
│
└── README.md          this file
```

### One-line per page

- **index.html** — product grid, hero, search box (filters the grid live)
- **product.html** — single product page; "Add to cart" and "Buy now"
- **cart.html** — line-item table + totals
- **checkout.html** — fake shipping + payment forms; on submit creates an order
- **login.html / register.html** — fake auth, sets `currentUser` in localStorage
- **profile.html** — view + edit profile, log out
- **orders.html** — read past orders for the current user
- **admin.html** — Dashboard / Products / Orders tabs, full CRUD

---

## How state flows through localStorage

There are exactly **four keys** in `localStorage`. That's the whole "database":

| Key              | Shape                                                | Written by                | Read by                              |
| ---------------- | ---------------------------------------------------- | ------------------------- | ------------------------------------ |
| `cart`           | `[{ id, qty }]`                                      | `cart.js`                 | cart.html, checkout.html, nav badge  |
| `currentUser`    | `{ email, name?, phone?, address? }` or `null`       | `auth.js`                 | nav, profile.html, checkout.html     |
| `orders`         | `[{ id, email, date, items, total, status }]`        | `orders.js`               | orders.html, admin.html              |
| `productsOverride` *(optional)* | array of products (if admin edited them) | admin.html                | `products.js` (merges on load)       |

Flow example — **"buy a thing":**

1. User clicks **Add to cart** on `product.html` → `cart.js :: addToCart(id, qty)` updates `localStorage.cart`.
2. Cart icon badge re-reads `localStorage.cart` on every page load.
3. `cart.html` reads `localStorage.cart`, joins each line against `PRODUCTS`, renders the table.
4. `checkout.html` submits the form → `orders.js :: createOrder(...)` pushes to `localStorage.orders`, then `cart.js :: clearCart()` wipes the cart, then redirects to `orders.html`.
5. `orders.html` reads `localStorage.orders`, filters by `currentUser.email`, renders the list.

There is **no network**. Every "save" is a synchronous write to `localStorage`. Every "load" is a synchronous read. That's the whole mental model.

---

## Where a real backend would plug in

Each JS module is structured so that replacing localStorage with `fetch` calls is a one-file change. The HTML pages don't know anything about how the data is stored.

| Module          | Today (demo)                                              | In production                                                  |
| --------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| `products.js`   | Hard-coded `PRODUCTS` array                               | `GET /api/products`, `GET /api/products/:id`                   |
| `cart.js`       | Reads/writes `localStorage.cart`                          | `GET/POST/DELETE /api/cart` (server-side cart, or stays client) |
| `auth.js`       | Stores email in `localStorage.currentUser`                | `POST /api/login` → JWT in httpOnly cookie; `GET /api/me`      |
| `orders.js`     | Reads/writes `localStorage.orders`                        | `POST /api/orders`, `GET /api/orders?user=...`                 |
| Admin actions   | Mutate `localStorage.productsOverride` / `orders`         | `PUT /api/products/:id`, `PATCH /api/orders/:id`               |
| Payments        | Form fields, ignored                                      | Stripe Elements → confirm on server with secret key            |

The point: every function exported by a JS module already has the right *shape* — `getCart()`, `createOrder(payload)`, etc. The body changes; the call sites do not.

---

## How to extend it

- **Real backend:** replace the bodies of functions in `js/*.js` with `fetch` calls. The HTML pages keep working.
- **Real auth:** swap `auth.js` for OAuth or username/password. Add a `requireAuth()` guard at the top of `checkout.html`, `profile.html`, `orders.html`, `admin.html`.
- **Real payments:** drop in Stripe Elements on `checkout.html` instead of the fake card inputs. The "place order" handler becomes `stripe.confirmCardPayment(...)` followed by your `POST /api/orders`.
- **More pages:** the partials pattern means `partials/nav.html` is the only place the nav is defined. Add a link there once, it appears everywhere.
- **State management:** if the app grows, the localStorage helpers in `cart.js`/`orders.js` already isolate reads/writes — wrap them in an event emitter and you have a tiny store.

---

## Running it

Open `index.html` through a local web server (the pages use `fetch()` to load `partials/nav.html` and `partials/footer.html`, which doesn't work over the `file://` protocol). Any of these will do:

```sh
# Python
python3 -m http.server 8000

# Node
npx serve .
```

Then visit `http://localhost:8000`.

---

## A note on code style

This codebase is intentionally:
- **Flat** — no folders beyond `js/` and `partials/`.
- **Repetitive** — every page imports the same scripts in the same order. You can read any page in isolation.
- **Commented** — every HTML file has a header comment explaining what it does and what data it touches. Inside the body, `<!-- Section comments -->` mark each chunk.
- **Function-named for readability** — `addToCart`, `getCartTotal`, `renderOrderList`, `updateOrderStatus`. If you can't tell what a function does from its name, it's named wrong.

Skim the JS files first (`js/products.js` → `js/cart.js` → `js/auth.js` → `js/orders.js`), then open `index.html` and follow the click trail. The whole thing should fit in your head in about 20 minutes.
