/* ============================================================
   cart.js
   ------------------------------------------------------------
   Shopping cart, stored as an array of { id, qty } objects in
   localStorage.cart. The actual product details (name, price,
   image) are looked up from products.js at render time — the
   cart only stores ids + quantities.

   Reads/Writes: localStorage.cart
   ============================================================ */

const CART_KEY = 'cart';
const TAX_RATE = 0.10;       // 10% flat tax
const SHIPPING_FLAT = 5;     // $5 flat shipping

/** Return the cart array, or [] if nothing is stored. */
function getCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** Overwrite the cart with a new array. Internal helper. */
function setCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

/** Add `qty` of product `id` to the cart, or bump the qty if already present. */
function addToCart(id, qty = 1) {
  const items = getCart();
  const existing = items.find((it) => it.id === Number(id));
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({ id: Number(id), qty });
  }
  setCart(items);
}

/** Set the qty of a specific line. Removes the line if qty <= 0. */
function updateCartQty(id, qty) {
  let items = getCart();
  if (qty <= 0) {
    items = items.filter((it) => it.id !== Number(id));
  } else {
    const line = items.find((it) => it.id === Number(id));
    if (line) line.qty = qty;
  }
  setCart(items);
}

/** Remove a line entirely. */
function removeFromCart(id) {
  setCart(getCart().filter((it) => it.id !== Number(id)));
}

/** Empty the cart. Called after a successful checkout. */
function clearCart() {
  localStorage.removeItem(CART_KEY);
}

/** Total number of items (sum of quantities). Used for the nav badge. */
function getCartItemCount() {
  return getCart().reduce((sum, it) => sum + it.qty, 0);
}

/**
 * Return cart lines joined with product details:
 * [{ id, qty, product, lineTotal }]
 * Skips lines whose product no longer exists.
 */
function getCartLines() {
  return getCart()
    .map((line) => {
      const product = getProductById(line.id);
      if (!product) return null;
      return {
        id: line.id,
        qty: line.qty,
        product,
        lineTotal: product.price * line.qty,
      };
    })
    .filter(Boolean);
}

/**
 * Compute totals from the current cart.
 * Returns { subtotal, tax, shipping, total }.
 * Shipping is free when the cart is empty.
 */
function getCartTotals() {
  const subtotal = getCartLines().reduce((sum, l) => sum + l.lineTotal, 0);
  const shipping = subtotal > 0 ? SHIPPING_FLAT : 0;
  const tax = +(subtotal * TAX_RATE).toFixed(2);
  const total = +(subtotal + tax + shipping).toFixed(2);
  return { subtotal, tax, shipping, total };
}
