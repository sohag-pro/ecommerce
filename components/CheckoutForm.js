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
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error('fetch_products_failed');
        return r.json();
      })
      .then(setProducts)
      .catch(() => setLoadError(true));
    setCart(getCart());
    const u = getCurrentUser();
    if (u) {
      setEmail(u.email || '');
      setName(u.name || '');
      setAddress(u.address || '');
    }
  }, []);

  if (loadError) return <p className="text-red-600">Could not load products.</p>;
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
