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
