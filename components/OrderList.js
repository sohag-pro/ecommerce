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
