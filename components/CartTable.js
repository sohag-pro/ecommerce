'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCart, setQty, removeFromCart, clearCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/format';

export default function CartTable() {
  const [products, setProducts] = useState(null);
  const [cart, setCart] = useState([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error('fetch_products_failed');
        return r.json();
      })
      .then(setProducts)
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    const refresh = () => setCart(getCart());
    refresh();
    window.addEventListener('cart:changed', refresh);
    return () => window.removeEventListener('cart:changed', refresh);
  }, []);

  if (loadError) return <p className="text-red-600">Could not load products.</p>;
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
