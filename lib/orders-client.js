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
