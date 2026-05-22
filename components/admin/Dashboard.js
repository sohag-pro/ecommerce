'use client';

import { useEffect, useState } from 'react';
import { fetchOrders } from '@/lib/orders-client';
import { formatCurrency } from '@/lib/format';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => {});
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
