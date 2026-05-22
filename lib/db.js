import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const SEED_PRODUCTS = [
  { id: 1, name: 'Wireless Noise-Cancelling Headphones', price: 199, category: 'Audio', image: 'https://placehold.co/600x400?text=Headphones', description: 'Studio-grade 40mm drivers, hybrid active noise cancellation, and 30 hours of battery life. Multipoint Bluetooth lets you pair with your laptop and phone at the same time.', stock: 24, rating: 4.7 },
  { id: 2, name: 'Smart Fitness Watch', price: 149, category: 'Wearables', image: 'https://placehold.co/600x400?text=Fitness+Watch', description: 'Continuous heart rate, SpO₂, sleep stages, and 50+ workout modes. Always-on AMOLED display with a 7-day battery under normal use.', stock: 60, rating: 4.4 },
  { id: 3, name: 'Portable Bluetooth Speaker', price: 79, category: 'Audio', image: 'https://placehold.co/600x400?text=Speaker', description: 'IP67 waterproof, 16 hours of playback, and pairable in stereo with a second unit. Slim enough to drop in a backpack, loud enough for a backyard.', stock: 38, rating: 4.5 },
  { id: 4, name: 'Mechanical Keyboard (RGB)', price: 129, category: 'Peripherals', image: 'https://placehold.co/600x400?text=Keyboard', description: 'Hot-swappable switches, doubleshot PBT keycaps, per-key RGB, and a programmable rotary knob. Wired USB-C plus 2.4 GHz wireless.', stock: 18, rating: 4.8 },
  { id: 5, name: 'Wireless Ergonomic Mouse', price: 49, category: 'Peripherals', image: 'https://placehold.co/600x400?text=Mouse', description: 'Sculpted for a natural handshake grip, with a silent scroll wheel and 4,000 DPI optical sensor. Charges over USB-C; one charge lasts about two months.', stock: 92, rating: 4.3 },
  { id: 6, name: 'USB-C 7-in-1 Hub', price: 59, category: 'Accessories', image: 'https://placehold.co/600x400?text=USB-C+Hub', description: 'HDMI 4K@60Hz, two USB-A, one USB-C with 100W passthrough charging, SD + microSD, and Gigabit Ethernet — all in a single aluminum body.', stock: 47, rating: 4.6 },
];

// In-process write mutex: chain writes so reads-modify-writes don't interleave.
let writeChain = Promise.resolve();
function serialize(task) {
  const next = writeChain.then(task, task);
  writeChain = next.catch(() => {});
  return next;
}

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(fallback, null, 2));
      return fallback;
    }
    throw err;
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2));
}

// Products
export async function readProducts() {
  return readJson(PRODUCTS_FILE, SEED_PRODUCTS);
}

export async function writeProducts(products) {
  return serialize(() => writeJson(PRODUCTS_FILE, products));
}

export async function getProductById(id) {
  const numId = Number(id);
  const all = await readProducts();
  return all.find((p) => p.id === numId);
}

export async function updateProduct(id, patch) {
  return serialize(async () => {
    const all = await readProducts();
    const idx = all.findIndex((p) => p.id === Number(id));
    if (idx === -1) throw new Error('not_found');
    all[idx] = { ...all[idx], ...patch, id: all[idx].id };
    await writeJson(PRODUCTS_FILE, all);
    return all[idx];
  });
}

export async function deleteProduct(id) {
  return serialize(async () => {
    const all = await readProducts();
    const next = all.filter((p) => p.id !== Number(id));
    await writeJson(PRODUCTS_FILE, next);
  });
}

export async function resetProducts() {
  return serialize(() => writeJson(PRODUCTS_FILE, SEED_PRODUCTS));
}

// Orders
export async function readOrders() {
  return readJson(ORDERS_FILE, []);
}

export async function writeOrders(orders) {
  return serialize(() => writeJson(ORDERS_FILE, orders));
}

export async function createOrder({ email, items, total }) {
  return serialize(async () => {
    const all = await readOrders();
    const order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      email,
      date: new Date().toISOString(),
      items,
      total,
      status: 'pending',
    };
    all.push(order);
    await writeJson(ORDERS_FILE, all);
    return order;
  });
}

export async function updateOrderStatus(id, status) {
  return serialize(async () => {
    const all = await readOrders();
    const idx = all.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('not_found');
    all[idx] = { ...all[idx], status };
    await writeJson(ORDERS_FILE, all);
    return all[idx];
  });
}
