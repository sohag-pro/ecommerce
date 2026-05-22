# Next.js Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the Gadgetly static HTML + vanilla JS demo to a Next.js 14+ App Router (JavaScript) project backed by static JSON files in `data/`, preserving all behaviors of the original site.

**Architecture:** Next.js App Router (JS). Server components read products via `lib/db.js` (fs read of `data/products.json`); client components handle cart, fake auth, forms. Mutations go through `/api/products*` and `/api/orders*` which read/write `data/*.json` with an in-process write mutex. Cart and `currentUser` remain in `localStorage`.

**Tech Stack:** Next.js 14+, React 18, JavaScript (no TS), Tailwind CSS via PostCSS, Node `fs/promises`.

**Spec:** `docs/superpowers/specs/2026-05-22-nextjs-conversion-design.md`

**Verification:** Per spec §12, no automated tests. Each task ends with a manual smoke step (`npm run dev` and check route/behavior) and a commit.

---

## Task 1: Archive legacy site

**Files:**
- Create: `legacy/` (directory)
- Move: all root `*.html`, `js/`, `partials/` → `legacy/`

- [ ] **Step 1: Move files into `legacy/`**

```bash
mkdir -p legacy
git mv index.html product.html cart.html checkout.html login.html register.html profile.html orders.html admin.html legacy/
git mv js legacy/js
git mv partials legacy/partials
```

- [ ] **Step 2: Verify state**

```bash
ls legacy/
ls .
```

Expected: `legacy/` contains all 9 HTML files, `js/`, `partials/`. Root contains `CLAUDE.md`, `README.md`, `docs/`, `legacy/`, `.gitignore`, `.vscode/`.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: archive legacy static site under legacy/"
```

---

## Task 2: Scaffold Next.js project (manual, no create-next-app)

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `jsconfig.json`
- Create: `.gitignore` (append Next entries — already present, verify)

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "gadgetly",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "18.3.1",
    "react-dom": "18.3.1"
  },
  "devDependencies": {
    "autoprefixer": "10.4.19",
    "postcss": "8.4.39",
    "tailwindcss": "3.4.6"
  }
}
```

- [ ] **Step 2: Write `next.config.js`**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'placehold.co' }],
  },
};

module.exports = nextConfig;
```

- [ ] **Step 3: Write `jsconfig.json`**

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

- [ ] **Step 4: Verify `.gitignore` contains `node_modules/`, `.next/`, `out/`**

Read `.gitignore`. If missing any of those three entries, append them.

- [ ] **Step 5: Install dependencies**

```bash
npm install
```

Expected: `node_modules/` populated, `package-lock.json` created, no errors.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json next.config.js jsconfig.json .gitignore
git commit -m "chore: scaffold Next.js project"
```

---

## Task 3: Configure Tailwind + globals

**Files:**
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `app/globals.css`

- [ ] **Step 1: Write `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: { extend: {} },
  plugins: [],
};
```

- [ ] **Step 2: Write `postcss.config.js`**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 3: Write `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body { height: 100%; }
body { @apply bg-slate-50 text-slate-900 antialiased; }
```

- [ ] **Step 4: Commit**

```bash
git add tailwind.config.js postcss.config.js app/globals.css
git commit -m "chore: configure Tailwind + globals"
```

---

## Task 4: Create seed `data/products.json`

**Files:**
- Create: `data/products.json`
- Create: `data/.gitkeep` (so `orders.json` absence isn't a tracking issue)

- [ ] **Step 1: Write `data/products.json`**

```json
[
  {
    "id": 1,
    "name": "Wireless Noise-Cancelling Headphones",
    "price": 199,
    "category": "Audio",
    "image": "https://placehold.co/600x400?text=Headphones",
    "description": "Studio-grade 40mm drivers, hybrid active noise cancellation, and 30 hours of battery life. Multipoint Bluetooth lets you pair with your laptop and phone at the same time.",
    "stock": 24,
    "rating": 4.7
  },
  {
    "id": 2,
    "name": "Smart Fitness Watch",
    "price": 149,
    "category": "Wearables",
    "image": "https://placehold.co/600x400?text=Fitness+Watch",
    "description": "Continuous heart rate, SpO₂, sleep stages, and 50+ workout modes. Always-on AMOLED display with a 7-day battery under normal use.",
    "stock": 60,
    "rating": 4.4
  },
  {
    "id": 3,
    "name": "Portable Bluetooth Speaker",
    "price": 79,
    "category": "Audio",
    "image": "https://placehold.co/600x400?text=Speaker",
    "description": "IP67 waterproof, 16 hours of playback, and pairable in stereo with a second unit. Slim enough to drop in a backpack, loud enough for a backyard.",
    "stock": 38,
    "rating": 4.5
  },
  {
    "id": 4,
    "name": "Mechanical Keyboard (RGB)",
    "price": 129,
    "category": "Peripherals",
    "image": "https://placehold.co/600x400?text=Keyboard",
    "description": "Hot-swappable switches, doubleshot PBT keycaps, per-key RGB, and a programmable rotary knob. Wired USB-C plus 2.4 GHz wireless.",
    "stock": 18,
    "rating": 4.8
  },
  {
    "id": 5,
    "name": "Wireless Ergonomic Mouse",
    "price": 49,
    "category": "Peripherals",
    "image": "https://placehold.co/600x400?text=Mouse",
    "description": "Sculpted for a natural handshake grip, with a silent scroll wheel and 4,000 DPI optical sensor. Charges over USB-C; one charge lasts about two months.",
    "stock": 92,
    "rating": 4.3
  },
  {
    "id": 6,
    "name": "USB-C 7-in-1 Hub",
    "price": 59,
    "category": "Accessories",
    "image": "https://placehold.co/600x400?text=USB-C+Hub",
    "description": "HDMI 4K@60Hz, two USB-A, one USB-C with 100W passthrough charging, SD + microSD, and Gigabit Ethernet — all in a single aluminum body.",
    "stock": 47,
    "rating": 4.6
  }
]
```

- [ ] **Step 2: Create empty placeholder for orders (file created lazily by `lib/db.js`)**

```bash
touch data/.gitkeep
```

- [ ] **Step 3: Commit**

```bash
git add data/products.json data/.gitkeep
git commit -m "feat(data): seed products.json"
```

---

## Task 5: `lib/db.js` — server JSON read/write

**Files:**
- Create: `lib/db.js`

- [ ] **Step 1: Write `lib/db.js`**

```js
import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const SEED_PRODUCTS = [
  { id: 1, name: 'Wireless Noise-Cancelling Headphones', price: 199, category: 'Audio', image: 'https://placehold.co/600x400?text=Headphones', description: 'Studio-grade 40mm drivers, hybrid active noise cancellation, and 30 hours of battery life. Multipoint Bluetooth lets you pair with your laptop and phone at the same time.', stock: 24, rating: 4.7 },
  { id: 2, name: 'Smart Fitness Watch', price: 149, category: 'Wearables', image: 'https://placehold.co/600x400?text=Fitness+Watch', description: 'Continuous heart rate, SpO₂, sleep stages, and 50+ workout modes. Always-on AMOLED display with a 7-day battery under normal use.', stock: 60, rating: 4.4 },
  { id: 3, name: 'Portable Bluetooth Speaker', price: 79, category: 'Audio', image: 'https://placehold.co/600x400?text=Speaker', description: 'IP67 waterproof, 16 hours of playback, and pairable in stereo with a second unit. Slim enough to drop in a backpack, loud enough for a backyard.', stock: 38, rating: 4.5 },
  { id: 4, name: 'Mechanical Keyboard (RGB)', price: 129, category: 'Peripherals', image: 'https://placehold.co/600x400?text=Keyboard', description: 'Hot-swappable switches, doubleshot PBT keycaps, per-key RGB, and a programmable rotary knob. Wired USB-C plus 2.4 GHz wireless.', stock: 18, rating: 4.8 },
  { id: 5, name: 'Wireless Ergonomic Mouse', price: 49, category: 'Peripherals', image: 'https://placehold.co/600x400?text=Mouse', description: 'Sculpted for a natural handshake grip, with a silent scroll wheel and 4,000 DPI optical sensor. Charges over USB-C; one charge lasts about two months.', stock: 92, rating: 4.3 },
  { id: 6, name: 'USB-C 7-in-1 Hub', price: 59, category: 'Accessories', image: 'https://placehold.co/600x400?text=USB-C+Hub', description: 'HDMI 4K@60Hz, two USB-A, one USB-C with 100W passthrough charging, SD + microSD, and Gigabit Ethernet — all in a single aluminum body.', stock: 47, rating: 4.6 },
];

// In-process write mutex: chain writes so reads-modify-writes don't interleave.
let writeChain = Promise.resolve();
function serialize(task) {
  const next = writeChain.then(task, task);
  writeChain = next.catch(() => {});
  return next;
}

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(fallback, null, 2));
      return fallback;
    }
    throw err;
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2));
}

// Products
export async function readProducts() {
  return readJson(PRODUCTS_FILE, SEED_PRODUCTS);
}

export async function writeProducts(products) {
  return serialize(() => writeJson(PRODUCTS_FILE, products));
}

export async function getProductById(id) {
  const numId = Number(id);
  const all = await readProducts();
  return all.find((p) => p.id === numId);
}

export async function updateProduct(id, patch) {
  return serialize(async () => {
    const all = await readProducts();
    const idx = all.findIndex((p) => p.id === Number(id));
    if (idx === -1) throw new Error('not_found');
    all[idx] = { ...all[idx], ...patch, id: all[idx].id };
    await writeJson(PRODUCTS_FILE, all);
    return all[idx];
  });
}

export async function deleteProduct(id) {
  return serialize(async () => {
    const all = await readProducts();
    const next = all.filter((p) => p.id !== Number(id));
    await writeJson(PRODUCTS_FILE, next);
  });
}

export async function resetProducts() {
  return serialize(() => writeJson(PRODUCTS_FILE, SEED_PRODUCTS));
}

// Orders
export async function readOrders() {
  return readJson(ORDERS_FILE, []);
}

export async function writeOrders(orders) {
  return serialize(() => writeJson(ORDERS_FILE, orders));
}

export async function createOrder({ email, items, total }) {
  return serialize(async () => {
    const all = await readOrders();
    const order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      email,
      date: new Date().toISOString(),
      items,
      total,
      status: 'pending',
    };
    all.push(order);
    await writeJson(ORDERS_FILE, all);
    return order;
  });
}

export async function updateOrderStatus(id, status) {
  return serialize(async () => {
    const all = await readOrders();
    const idx = all.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('not_found');
    all[idx] = { ...all[idx], status };
    await writeJson(ORDERS_FILE, all);
    return all[idx];
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/db.js
git commit -m "feat(lib): db.js server helpers for products + orders JSON"
```

---

## Task 6: `lib/format.js`

**Files:**
- Create: `lib/format.js`

- [ ] **Step 1: Write `lib/format.js`**

```js
export function formatCurrency(n) {
  return `$${Number(n).toFixed(2)}`;
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/format.js
git commit -m "feat(lib): format helpers"
```

---

## Task 7: `lib/cart.js` (client)

**Files:**
- Create: `lib/cart.js`

- [ ] **Step 1: Write `lib/cart.js`**

```js
'use client';

const KEY = 'cart';

function read() {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function write(cart) {
  localStorage.setItem(KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event('cart:changed'));
}

export function getCart() {
  return read();
}

export function addToCart(id, qty = 1) {
  const cart = read();
  const line = cart.find((l) => l.id === Number(id));
  if (line) line.qty += qty;
  else cart.push({ id: Number(id), qty });
  write(cart);
}

export function setQty(id, qty) {
  let cart = read();
  if (qty <= 0) {
    cart = cart.filter((l) => l.id !== Number(id));
  } else {
    const line = cart.find((l) => l.id === Number(id));
    if (line) line.qty = qty;
  }
  write(cart);
}

export function removeFromCart(id) {
  setQty(id, 0);
}

export function clearCart() {
  write([]);
}

export function cartCount() {
  return read().reduce((n, l) => n + l.qty, 0);
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/cart.js
git commit -m "feat(lib): client cart helpers"
```

---

## Task 8: `lib/auth.js` (client)

**Files:**
- Create: `lib/auth.js`

- [ ] **Step 1: Write `lib/auth.js`**

```js
'use client';

const KEY = 'currentUser';

export function getCurrentUser() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth:changed'));
}

export function clearCurrentUser() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event('auth:changed'));
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/auth.js
git commit -m "feat(lib): client auth (currentUser) helpers"
```

---

## Task 9: `lib/orders-client.js`

**Files:**
- Create: `lib/orders-client.js`

- [ ] **Step 1: Write `lib/orders-client.js`**

```js
'use client';

export async function fetchOrders(email) {
  const url = email ? `/api/orders?email=${encodeURIComponent(email)}` : '/api/orders';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('fetch_orders_failed');
  return res.json();
}

export async function postOrder(payload) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('post_order_failed');
  return res.json();
}

export async function patchOrderStatus(id, status) {
  const res = await fetch(`/api/orders/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('patch_order_failed');
  return res.json();
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/orders-client.js
git commit -m "feat(lib): orders-client fetch wrappers"
```

---

## Task 10: API route `/api/products`

**Files:**
- Create: `app/api/products/route.js`

- [ ] **Step 1: Write `app/api/products/route.js`**

```js
import { NextResponse } from 'next/server';
import { readProducts, writeProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await readProducts();
    return NextResponse.json(products);
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'body must be an array' }, { status: 400 });
    }
    await writeProducts(body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/products/route.js
git commit -m "feat(api): /api/products GET + POST"
```

---

## Task 10b: API route `/api/products/reset`

**Files:**
- Create: `app/api/products/reset/route.js`

- [ ] **Step 1: Write `app/api/products/reset/route.js`**

```js
import { NextResponse } from 'next/server';
import { resetProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await resetProducts();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/products/reset/route.js
git commit -m "feat(api): /api/products/reset POST"
```

---

## Task 11: API route `/api/products/[id]`

**Files:**
- Create: `app/api/products/[id]/route.js`

- [ ] **Step 1: Write `app/api/products/[id]/route.js`**

```js
import { NextResponse } from 'next/server';
import { getProductById, updateProduct, deleteProduct } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  try {
    const product = await getProductById(params.id);
    if (!product) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const patch = await req.json();
    const updated = await updateProduct(params.id, patch);
    return NextResponse.json(updated);
  } catch (err) {
    if (err.message === 'not_found') return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    await deleteProduct(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/products/[id]/route.js
git commit -m "feat(api): /api/products/[id] GET PUT DELETE"
```

---

## Task 12: API route `/api/orders`

**Files:**
- Create: `app/api/orders/route.js`

- [ ] **Step 1: Write `app/api/orders/route.js`**

```js
import { NextResponse } from 'next/server';
import { readOrders, createOrder } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const all = await readOrders();
    const filtered = email ? all.filter((o) => o.email === email) : all;
    return NextResponse.json(filtered);
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, items, total } = body || {};
    if (!email || !Array.isArray(items) || typeof total !== 'number') {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
    const order = await createOrder({ email, items, total });
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/orders/route.js
git commit -m "feat(api): /api/orders GET + POST"
```

---

## Task 13: API route `/api/orders/[id]`

**Files:**
- Create: `app/api/orders/[id]/route.js`

- [ ] **Step 1: Write `app/api/orders/[id]/route.js`**

```js
import { NextResponse } from 'next/server';
import { updateOrderStatus } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(req, { params }) {
  try {
    const { status } = await req.json();
    if (!status) return NextResponse.json({ error: 'status required' }, { status: 400 });
    const updated = await updateOrderStatus(params.id, status);
    return NextResponse.json(updated);
  } catch (err) {
    if (err.message === 'not_found') return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/orders/[id]/route.js
git commit -m "feat(api): /api/orders/[id] PATCH"
```

---

## Task 14: Nav + Footer components

**Files:**
- Create: `components/Nav.js`
- Create: `components/Footer.js`

- [ ] **Step 1: Write `components/Nav.js`**

```jsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount } from '@/lib/cart';
import { getCurrentUser, clearCurrentUser } from '@/lib/auth';

export default function Nav() {
  const [count, setCount] = useState(0);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const refresh = () => {
      setCount(cartCount());
      setUser(getCurrentUser());
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('cart:changed', refresh);
    window.addEventListener('auth:changed', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('cart:changed', refresh);
      window.removeEventListener('auth:changed', refresh);
    };
  }, []);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-indigo-700">Gadgetly</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-indigo-700">Shop</Link>
          <Link href="/orders" className="hover:text-indigo-700">Orders</Link>
          <Link href="/admin" className="hover:text-indigo-700">Admin</Link>
          <Link href="/cart" className="relative hover:text-indigo-700">
            Cart
            {count > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-indigo-600 text-white text-xs">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link href="/profile" className="hover:text-indigo-700">{user.email}</Link>
              <button onClick={() => clearCurrentUser()} className="text-slate-500 hover:text-slate-900">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-indigo-700">Login</Link>
              <Link href="/register" className="hover:text-indigo-700">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Write `components/Footer.js`**

```jsx
export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-slate-500">
        &copy; {new Date().getFullYear()} Gadgetly. Demo only.
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add components/Nav.js components/Footer.js
git commit -m "feat(components): Nav + Footer"
```

---

## Task 15: Root layout

**Files:**
- Create: `app/layout.js`

- [ ] **Step 1: Write `app/layout.js`**

```jsx
import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Gadgetly — Modern gadgets, sensible prices',
  description: 'Teaching ecommerce demo',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="min-h-[calc(100vh-8rem)]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Smoke run**

```bash
npm run dev
```

Open `http://localhost:3000`. Expected: 404 page (no `app/page.js` yet) but Nav + Footer render and Tailwind classes apply. Stop dev server (Ctrl-C).

- [ ] **Step 3: Commit**

```bash
git add app/layout.js
git commit -m "feat(app): root layout with Nav + Footer"
```

---

## Task 16: ProductCard + ProductGrid + SearchBar

**Files:**
- Create: `components/ProductCard.js`
- Create: `components/SearchBar.js`
- Create: `components/ProductGrid.js`
- Create: `components/AddToCartButton.js`

- [ ] **Step 1: Write `components/AddToCartButton.js`**

```jsx
'use client';

import { addToCart } from '@/lib/cart';

export default function AddToCartButton({ id, qty = 1, className = '', children = 'Add to cart' }) {
  return (
    <button
      type="button"
      onClick={() => addToCart(id, qty)}
      className={`px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 ${className}`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Write `components/ProductCard.js`**

```jsx
import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
      <Link href={`/product/${product.id}`}>
        <img src={product.image} alt={product.name} className="w-full h-48 object-cover" />
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs text-slate-500">{product.category}</div>
        <Link href={`/product/${product.id}`} className="mt-1 font-medium hover:text-indigo-700">
          {product.name}
        </Link>
        <div className="mt-2 text-lg font-semibold">{formatCurrency(product.price)}</div>
        <div className="mt-auto pt-3">
          <AddToCartButton id={product.id} className="w-full" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write `components/SearchBar.js`**

```jsx
'use client';

export default function SearchBar({ value, onChange }) {
  return (
    <input
      type="search"
      placeholder="Search products..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
  );
}
```

- [ ] **Step 4: Write `components/ProductGrid.js`**

```jsx
'use client';

import { useState, useMemo } from 'react';
import ProductCard from './ProductCard';
import SearchBar from './SearchBar';

export default function ProductGrid({ products }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(needle) || p.category.toLowerCase().includes(needle)
    );
  }, [q, products]);

  return (
    <div>
      <div className="mb-6 max-w-md">
        <SearchBar value={q} onChange={setQ} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="text-slate-500 text-sm">No products match "{q}".</p>
      )}
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add components/AddToCartButton.js components/ProductCard.js components/SearchBar.js components/ProductGrid.js
git commit -m "feat(components): product grid, card, search, add-to-cart"
```

---

## Task 17: Home page

**Files:**
- Create: `app/page.js`

- [ ] **Step 1: Write `app/page.js`**

```jsx
import { readProducts } from '@/lib/db';
import ProductGrid from '@/components/ProductGrid';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await readProducts();
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            New arrivals
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Modern gadgets, sensible prices.</h1>
          <p className="mt-2 text-slate-600 max-w-xl">A small demo catalog of electronics. Browse, add to cart, and check out — all backed by static JSON.</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Smoke run**

```bash
npm run dev
```

Open `http://localhost:3000`. Expected: hero + 6 product cards. Search box filters live. "Add to cart" increments nav badge. Ctrl-C.

- [ ] **Step 3: Commit**

```bash
git add app/page.js
git commit -m "feat(app): home page with hero + product grid"
```

---

## Task 18: Product detail page

**Files:**
- Create: `app/product/[id]/page.js`

- [ ] **Step 1: Write `app/product/[id]/page.js`**

```jsx
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductById } from '@/lib/db';
import { formatCurrency } from '@/lib/format';
import AddToCartButton from '@/components/AddToCartButton';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }) {
  const product = await getProductById(params.id);
  if (!product) return notFound();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="text-sm text-indigo-700 hover:underline">&larr; Back</Link>
      <div className="mt-4 grid lg:grid-cols-2 gap-10">
        <img src={product.image} alt={product.name} className="w-full rounded-lg border border-slate-200 bg-white" />
        <div>
          <div className="text-xs text-slate-500">{product.category}</div>
          <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
          <div className="mt-2 text-2xl font-semibold">{formatCurrency(product.price)}</div>
          <p className="mt-4 text-slate-700">{product.description}</p>
          <div className="mt-2 text-sm text-slate-500">In stock: {product.stock} &middot; Rating: {product.rating}</div>
          <div className="mt-6 flex gap-3">
            <AddToCartButton id={product.id} />
            <Link href="/checkout" className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-medium hover:bg-slate-700">
              Buy now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Smoke run**

```bash
npm run dev
```

Visit `http://localhost:3000/product/1`. Expected: detail page with image, price, description, "Add to cart" + "Buy now". Ctrl-C.

- [ ] **Step 3: Commit**

```bash
git add app/product/[id]/page.js
git commit -m "feat(app): product detail page"
```

---

## Task 19: Cart page + CartTable

**Files:**
- Create: `components/CartTable.js`
- Create: `app/cart/page.js`

- [ ] **Step 1: Write `components/CartTable.js`**

```jsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCart, setQty, removeFromCart, clearCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/format';

export default function CartTable() {
  const [products, setProducts] = useState(null);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setProducts);
  }, []);

  useEffect(() => {
    const refresh = () => setCart(getCart());
    refresh();
    window.addEventListener('cart:changed', refresh);
    return () => window.removeEventListener('cart:changed', refresh);
  }, []);

  if (!products) return <p className="text-slate-500">Loading...</p>;

  const lines = cart
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.id) }))
    .filter((l) => l.product);

  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  if (lines.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-600">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block text-indigo-700 hover:underline">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div>
      <table className="w-full text-sm">
        <thead className="text-left text-slate-500 border-b border-slate-200">
          <tr><th className="py-2">Item</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.id} className="border-b border-slate-100">
              <td className="py-3">{l.product.name}</td>
              <td>{formatCurrency(l.product.price)}</td>
              <td>
                <input
                  type="number"
                  min="0"
                  value={l.qty}
                  onChange={(e) => setQty(l.id, Number(e.target.value))}
                  className="w-16 px-2 py-1 border border-slate-300 rounded"
                />
              </td>
              <td>{formatCurrency(l.product.price * l.qty)}</td>
              <td>
                <button onClick={() => removeFromCart(l.id)} className="text-red-600 hover:underline">Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan="3" className="py-3 text-right font-medium">Total</td><td className="font-semibold">{formatCurrency(total)}</td><td></td></tr>
        </tfoot>
      </table>
      <div className="mt-6 flex justify-between">
        <button onClick={() => clearCart()} className="text-sm text-slate-500 hover:text-slate-900">Clear cart</button>
        <Link href="/checkout" className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
          Checkout
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write `app/cart/page.js`**

```jsx
import CartTable from '@/components/CartTable';

export default function CartPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Cart</h1>
      <CartTable />
    </div>
  );
}
```

- [ ] **Step 3: Smoke run**

```bash
npm run dev
```

Add a product from home, visit `/cart`. Expected: row with qty + subtotal, total updates when qty changes. Ctrl-C.

- [ ] **Step 4: Commit**

```bash
git add components/CartTable.js app/cart/page.js
git commit -m "feat(app): cart page"
```

---

## Task 20: Checkout page + CheckoutForm

**Files:**
- Create: `components/CheckoutForm.js`
- Create: `app/checkout/page.js`

- [ ] **Step 1: Write `components/CheckoutForm.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCart, clearCart } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { postOrder } from '@/lib/orders-client';
import { formatCurrency } from '@/lib/format';

export default function CheckoutForm() {
  const router = useRouter();
  const [products, setProducts] = useState(null);
  const [cart, setCart] = useState([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [card, setCard] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' }).then((r) => r.json()).then(setProducts);
    setCart(getCart());
    const u = getCurrentUser();
    if (u) {
      setEmail(u.email || '');
      setName(u.name || '');
      setAddress(u.address || '');
    }
  }, []);

  if (!products) return <p className="text-slate-500">Loading...</p>;

  const lines = cart
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.id) }))
    .filter((l) => l.product);
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (lines.length === 0) {
      setError('Cart is empty.');
      return;
    }
    if (!email) {
      setError('Email is required.');
      return;
    }
    setSubmitting(true);
    try {
      const items = lines.map((l) => ({ id: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty }));
      await postOrder({ email, items, total });
      clearCart();
      router.push('/orders');
    } catch (err) {
      setError('Could not place order.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid lg:grid-cols-2 gap-10">
      <div className="space-y-4">
        <h2 className="font-semibold">Shipping</h2>
        <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <h2 className="font-semibold mt-6">Payment (fake)</h2>
        <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Card number" value={card} onChange={(e) => setCard(e.target.value)} />
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="font-semibold mb-4">Summary</h2>
        <ul className="space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between">
              <span>{l.product.name} &times; {l.qty}</span>
              <span>{formatCurrency(l.product.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-slate-200 mt-4 pt-4 flex justify-between font-semibold">
          <span>Total</span><span>{formatCurrency(total)}</span>
        </div>
        {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}
        <button type="submit" disabled={submitting} className="mt-6 w-full px-4 py-2 rounded-md bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">
          {submitting ? 'Placing order...' : 'Place order'}
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Write `app/checkout/page.js`**

```jsx
import CheckoutForm from '@/components/CheckoutForm';

export default function CheckoutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
```

- [ ] **Step 3: Smoke run**

```bash
npm run dev
```

Add item, visit `/checkout`, fill email + submit. Expected: redirect to `/orders`. Inspect `data/orders.json`: contains new order. Ctrl-C.

- [ ] **Step 4: Commit**

```bash
git add components/CheckoutForm.js app/checkout/page.js
git commit -m "feat(app): checkout page that posts orders"
```

---

## Task 21: Login + Register pages + AuthForm

**Files:**
- Create: `components/AuthForm.js`
- Create: `app/login/page.js`
- Create: `app/register/page.js`

- [ ] **Step 1: Write `components/AuthForm.js`**

```jsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setCurrentUser } from '@/lib/auth';

export default function AuthForm({ mode }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    if (!email) {
      setError('Email is required.');
      return;
    }
    setCurrentUser(mode === 'register' ? { email, name } : { email });
    router.push('/profile');
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm space-y-4">
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      {mode === 'register' && (
        <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
        {mode === 'register' ? 'Create account' : 'Log in'}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Write `app/login/page.js`**

```jsx
import AuthForm from '@/components/AuthForm';

export default function LoginPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Log in</h1>
      <AuthForm mode="login" />
    </div>
  );
}
```

- [ ] **Step 3: Write `app/register/page.js`**

```jsx
import AuthForm from '@/components/AuthForm';

export default function RegisterPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Register</h1>
      <AuthForm mode="register" />
    </div>
  );
}
```

- [ ] **Step 4: Smoke run**

```bash
npm run dev
```

`/register`, enter email + name → land on `/profile`. Nav shows email + Logout. Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add components/AuthForm.js app/login/page.js app/register/page.js
git commit -m "feat(app): login + register"
```

---

## Task 22: Profile page + ProfileForm

**Files:**
- Create: `components/ProfileForm.js`
- Create: `app/profile/page.js`

- [ ] **Step 1: Write `components/ProfileForm.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, setCurrentUser, clearCurrentUser } from '@/lib/auth';

export default function ProfileForm() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ email: '', name: '', phone: '', address: '' });

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) {
      router.push('/login');
      return;
    }
    setUser(u);
    setForm({ email: u.email || '', name: u.name || '', phone: u.phone || '', address: u.address || '' });
  }, [router]);

  if (!user) return null;

  function save(e) {
    e.preventDefault();
    setCurrentUser(form);
    setUser(form);
  }

  function logout() {
    clearCurrentUser();
    router.push('/');
  }

  return (
    <form onSubmit={save} className="max-w-md space-y-4">
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <textarea className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <div className="flex gap-3">
        <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Save</button>
        <button type="button" onClick={logout} className="px-4 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Log out</button>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Write `app/profile/page.js`**

```jsx
import ProfileForm from '@/components/ProfileForm';

export default function ProfilePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>
      <ProfileForm />
    </div>
  );
}
```

- [ ] **Step 3: Smoke run**

```bash
npm run dev
```

`/profile`. Expected: form pre-filled, Save persists, Logout clears + redirects. Ctrl-C.

- [ ] **Step 4: Commit**

```bash
git add components/ProfileForm.js app/profile/page.js
git commit -m "feat(app): profile page"
```

---

## Task 23: Orders page + OrderList

**Files:**
- Create: `components/OrderList.js`
- Create: `app/orders/page.js`

- [ ] **Step 1: Write `components/OrderList.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { fetchOrders } from '@/lib/orders-client';
import { formatCurrency, formatDate } from '@/lib/format';

export default function OrderList() {
  const [orders, setOrders] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    if (!u) {
      setOrders([]);
      return;
    }
    fetchOrders(u.email)
      .then(setOrders)
      .catch(() => setError('Could not load orders.'));
  }, []);

  if (orders === null) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  if (!user) {
    return (
      <p className="text-slate-600">
        Please <Link href="/login" className="text-indigo-700 hover:underline">log in</Link> to see your orders.
      </p>
    );
  }

  if (orders.length === 0) {
    return <p className="text-slate-600">No orders yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o.id} className="border border-slate-200 rounded-lg bg-white p-4">
          <div className="flex justify-between text-sm">
            <span className="font-mono text-slate-500">{o.id}</span>
            <span className="text-slate-500">{formatDate(o.date)}</span>
          </div>
          <ul className="mt-2 text-sm">
            {o.items.map((it, i) => (
              <li key={i} className="flex justify-between">
                <span>{it.name} &times; {it.qty}</span>
                <span>{formatCurrency(it.price * it.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between text-sm font-semibold">
            <span>Status: <span className="font-normal text-slate-600">{o.status}</span></span>
            <span>{formatCurrency(o.total)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 2: Write `app/orders/page.js`**

```jsx
import OrderList from '@/components/OrderList';

export default function OrdersPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Orders</h1>
      <OrderList />
    </div>
  );
}
```

- [ ] **Step 3: Smoke run**

```bash
npm run dev
```

After checkout, `/orders`. Expected: prior order from Task 20 visible. Ctrl-C.

- [ ] **Step 4: Commit**

```bash
git add components/OrderList.js app/orders/page.js
git commit -m "feat(app): orders page"
```

---

## Task 24: Admin tabs + Dashboard

**Files:**
- Create: `components/admin/AdminTabs.js`
- Create: `components/admin/Dashboard.js`
- Create: `app/admin/page.js`

- [ ] **Step 1: Write `components/admin/AdminTabs.js`**

```jsx
'use client';

import { useState } from 'react';
import Dashboard from './Dashboard';
import ProductsAdmin from './ProductsAdmin';
import OrdersAdmin from './OrdersAdmin';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
];

export default function AdminTabs() {
  const [tab, setTab] = useState('dashboard');
  return (
    <div>
      <div className="flex gap-2 border-b border-slate-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm ${tab === t.id ? 'border-b-2 border-indigo-600 font-medium' : 'text-slate-500 hover:text-slate-900'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'dashboard' && <Dashboard />}
      {tab === 'products' && <ProductsAdmin />}
      {tab === 'orders' && <OrdersAdmin />}
    </div>
  );
}
```

- [ ] **Step 2: Write `components/admin/Dashboard.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import { fetchOrders } from '@/lib/orders-client';
import { formatCurrency } from '@/lib/format';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' }).then((r) => r.json()).then(setProducts);
    fetchOrders().then(setOrders).catch(() => {});
  }, []);

  const revenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="grid sm:grid-cols-3 gap-4">
      <Stat label="Products" value={products.length} />
      <Stat label="Orders" value={orders.length} />
      <Stat label="Revenue" value={formatCurrency(revenue)} />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="border border-slate-200 bg-white rounded-lg p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
```

- [ ] **Step 3: Write `app/admin/page.js`**

```jsx
import AdminTabs from '@/components/admin/AdminTabs';

export default function AdminPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Admin</h1>
      <AdminTabs />
    </div>
  );
}
```

- [ ] **Step 4: Commit (admin pages still need ProductsAdmin + OrdersAdmin; build will fail until next tasks)**

```bash
git add components/admin/AdminTabs.js components/admin/Dashboard.js app/admin/page.js
git commit -m "feat(admin): tabs + dashboard"
```

---

## Task 25: ProductsAdmin

**Files:**
- Create: `components/admin/ProductsAdmin.js`

- [ ] **Step 1: Write `components/admin/ProductsAdmin.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import { formatCurrency } from '@/lib/format';

const EMPTY = { name: '', price: 0, category: '', image: 'https://placehold.co/600x400', description: '', stock: 0, rating: 0 };

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null); // product or null
  const [adding, setAdding] = useState(null);   // EMPTY or null
  const [error, setError] = useState('');

  function load() {
    fetch('/api/products', { cache: 'no-store' }).then((r) => r.json()).then(setProducts);
  }

  useEffect(() => { load(); }, []);

  async function save(product) {
    setError('');
    const res = await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) { setError('Save failed.'); return; }
    setEditing(null);
    load();
  }

  async function remove(id) {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!res.ok) { setError('Delete failed.'); return; }
    load();
  }

  async function add(product) {
    const nextId = products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    const newList = [...products, { ...product, id: nextId }];
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newList),
    });
    if (!res.ok) { setError('Add failed.'); return; }
    setAdding(null);
    load();
  }

  async function reset() {
    if (!confirm('Reset products to seed?')) return;
    const res = await fetch('/api/products/reset', { method: 'POST' });
    if (!res.ok) { setError('Reset failed.'); return; }
    load();
  }

  return (
    <div>
      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}
      <div className="flex justify-between mb-4">
        <button onClick={() => setAdding({ ...EMPTY })} className="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">Add product</button>
        <button onClick={reset} className="px-3 py-1.5 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Reset to seed</button>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-slate-500 border-b border-slate-200">
          <tr><th className="py-2">Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b border-slate-100">
              <td className="py-2">{p.name}</td>
              <td>{p.category}</td>
              <td>{formatCurrency(p.price)}</td>
              <td>{p.stock}</td>
              <td className="text-right">
                <button onClick={() => setEditing(p)} className="text-indigo-700 hover:underline mr-3">Edit</button>
                <button onClick={() => remove(p.id)} className="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && <Editor title="Edit product" value={editing} onCancel={() => setEditing(null)} onSave={save} />}
      {adding && <Editor title="Add product" value={adding} onCancel={() => setAdding(null)} onSave={add} />}
    </div>
  );
}

function Editor({ title, value, onSave, onCancel }) {
  const [form, setForm] = useState(value);
  function update(k, v) { setForm({ ...form, [k]: v }); }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <h2 className="font-semibold mb-4">{title}</h2>
        <div className="space-y-3">
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Category" value={form.category} onChange={(e) => update('category', e.target.value)} />
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Image URL" value={form.image} onChange={(e) => update('image', e.target.value)} />
          <textarea className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Description" value={form.description} onChange={(e) => update('description', e.target.value)} />
          <div className="grid grid-cols-3 gap-3">
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" placeholder="Price" value={form.price} onChange={(e) => update('price', Number(e.target.value))} />
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" placeholder="Stock" value={form.stock} onChange={(e) => update('stock', Number(e.target.value))} />
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" step="0.1" placeholder="Rating" value={form.rating} onChange={(e) => update('rating', Number(e.target.value))} />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">Save</button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/ProductsAdmin.js
git commit -m "feat(admin): products CRUD"
```

---

## Task 26: OrdersAdmin

**Files:**
- Create: `components/admin/OrdersAdmin.js`

- [ ] **Step 1: Write `components/admin/OrdersAdmin.js`**

```jsx
'use client';

import { useEffect, useState } from 'react';
import { fetchOrders, patchOrderStatus } from '@/lib/orders-client';
import { formatCurrency, formatDate } from '@/lib/format';

const STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  function load() {
    fetchOrders().then(setOrders).catch(() => setError('Could not load orders.'));
  }

  useEffect(() => { load(); }, []);

  async function changeStatus(id, status) {
    setError('');
    try {
      await patchOrderStatus(id, status);
      load();
    } catch {
      setError('Update failed.');
    }
  }

  if (error) return <p className="text-red-600 text-sm">{error}</p>;
  if (orders.length === 0) return <p className="text-slate-600">No orders.</p>;

  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500 border-b border-slate-200">
        <tr><th className="py-2">Order</th><th>Email</th><th>Date</th><th>Total</th><th>Status</th></tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id} className="border-b border-slate-100">
            <td className="py-2 font-mono text-xs">{o.id}</td>
            <td>{o.email}</td>
            <td>{formatDate(o.date)}</td>
            <td>{formatCurrency(o.total)}</td>
            <td>
              <select
                value={o.status}
                onChange={(e) => changeStatus(o.id, e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 2: Smoke run (full admin flow)**

```bash
npm run dev
```

Visit `/admin`. Expected: Dashboard counts non-zero (after prior tasks). Products tab: edit name → home reflects. Orders tab: change status → `/orders` reflects. Ctrl-C.

- [ ] **Step 3: Commit**

```bash
git add components/admin/OrdersAdmin.js
git commit -m "feat(admin): order status updates"
```

---

## Task 27: README update

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Overwrite `README.md`**

```markdown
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
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: update README for Next.js version"
```

---

## Task 28: End-to-end smoke (per spec §12)

- [ ] **Step 1: Full dev run**

```bash
npm run dev
```

- [ ] **Step 2: Walk the checklist**

In a fresh browser (clear `localStorage` first):

1. `/` → 6 products from `data/products.json`.
2. Click a card → product detail → Add to cart → nav badge increments.
3. `/cart` → row + correct total; change qty; remove.
4. `/register` with `a@b.com`, name "A" → land on `/profile`.
5. `/checkout` → submit → `data/orders.json` has new entry; redirect `/orders` shows it.
6. `/admin` → Products → edit a name → refresh `/` → name updated.
7. `/admin` → Orders → change status → `/orders` reflects.
8. `/admin` → Products → "Reset to seed" → `/` shows original 6 products.

- [ ] **Step 3: Stop dev server, commit any fixes made during smoke**

```bash
git status
# if any changes:
git add -A
git commit -m "fix: smoke-test corrections"
```

---

## Done

All routes per spec §8 functional. Mutations land in `data/*.json`. Legacy site preserved under `legacy/`. CLAUDE.md and README.md aligned.
