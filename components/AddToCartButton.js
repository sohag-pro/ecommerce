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
