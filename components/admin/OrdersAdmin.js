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
