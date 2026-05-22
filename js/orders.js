/* ============================================================
   orders.js
   ------------------------------------------------------------
   Order history. Orders are created at checkout and read on
   orders.html / admin.html.

   Order shape:
   {
     id:     'ORD-1716412345678',         // unique-ish
     email:  'jane@example.com',          // owner
     date:   '2026-05-22T10:23:00.000Z',  // ISO string
     items:  [{ id, qty, name, price }],  // snapshot, not refs
     total:  234.10,
     status: 'Pending' | 'Shipped' | 'Delivered',
     shipping: { name, address, city, zip },
   }

   Reads/Writes: localStorage.orders
   ============================================================ */

const ORDERS_KEY = 'orders';
const ORDER_STATUSES = ['Pending', 'Shipped', 'Delivered'];

/** Return all orders ever (across all users). */
function getAllOrders() {
  const raw = localStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** Return orders belonging to a specific email. */
function getOrdersForUser(email) {
  return getAllOrders().filter((o) => o.email === email);
}

/**
 * Create a new order from a payload. We snapshot the line items
 * (name + price) so the order history doesn't change if a product
 * is later edited or deleted.
 *
 *   payload = { email, shipping }
 *
 * Returns the created order.
 */
function createOrder(payload) {
  const lines = getCartLines();
  const totals = getCartTotals();

  const order = {
    id: 'ORD-' + Date.now(),
    email: payload.email,
    date: new Date().toISOString(),
    items: lines.map((l) => ({
      id: l.id,
      qty: l.qty,
      name: l.product.name,
      price: l.product.price,
    })),
    total: totals.total,
    status: 'Pending',
    shipping: payload.shipping,
  };

  const orders = getAllOrders();
  orders.unshift(order); // newest first
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return order;
}

/** Update one order's status. Used by admin.html. */
function updateOrderStatus(id, status) {
  const orders = getAllOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return false;
  order.status = status;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return true;
}

/** Sum of order totals — for the admin revenue card. */
function getTotalRevenue() {
  return getAllOrders().reduce((sum, o) => sum + o.total, 0);
}
