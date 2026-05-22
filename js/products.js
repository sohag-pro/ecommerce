/* ============================================================
   products.js
   ------------------------------------------------------------
   The "database" of products. In a real app this would be a
   REST call (e.g. GET /api/products) — here it's just an array.

   Reads:  localStorage.productsOverride  (so admin edits stick)
   Writes: nothing
   ============================================================ */

// The canonical seed list. Six products, electronics/gadgets.
const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Noise-Cancelling Headphones',
    price: 199,
    category: 'Audio',
    image: 'https://placehold.co/600x400?text=Headphones',
    description:
      'Studio-grade 40mm drivers, hybrid active noise cancellation, and 30 hours of battery life. Multipoint Bluetooth lets you pair with your laptop and phone at the same time.',
    stock: 24,
    rating: 4.7,
  },
  {
    id: 2,
    name: 'Smart Fitness Watch',
    price: 149,
    category: 'Wearables',
    image: 'https://placehold.co/600x400?text=Fitness+Watch',
    description:
      'Continuous heart rate, SpO₂, sleep stages, and 50+ workout modes. Always-on AMOLED display with a 7-day battery under normal use.',
    stock: 60,
    rating: 4.4,
  },
  {
    id: 3,
    name: 'Portable Bluetooth Speaker',
    price: 79,
    category: 'Audio',
    image: 'https://placehold.co/600x400?text=Speaker',
    description:
      'IP67 waterproof, 16 hours of playback, and pairable in stereo with a second unit. Slim enough to drop in a backpack, loud enough for a backyard.',
    stock: 38,
    rating: 4.5,
  },
  {
    id: 4,
    name: 'Mechanical Keyboard (RGB)',
    price: 129,
    category: 'Peripherals',
    image: 'https://placehold.co/600x400?text=Keyboard',
    description:
      'Hot-swappable switches, doubleshot PBT keycaps, per-key RGB, and a programmable rotary knob. Wired USB-C plus 2.4 GHz wireless.',
    stock: 18,
    rating: 4.8,
  },
  {
    id: 5,
    name: 'Wireless Ergonomic Mouse',
    price: 49,
    category: 'Peripherals',
    image: 'https://placehold.co/600x400?text=Mouse',
    description:
      'Sculpted for a natural handshake grip, with a silent scroll wheel and 4,000 DPI optical sensor. Charges over USB-C; one charge lasts about two months.',
    stock: 92,
    rating: 4.3,
  },
  {
    id: 6,
    name: 'USB-C 7-in-1 Hub',
    price: 59,
    category: 'Accessories',
    image: 'https://placehold.co/600x400?text=USB-C+Hub',
    description:
      'HDMI 4K@60Hz, two USB-A, one USB-C with 100W passthrough charging, SD + microSD, and Gigabit Ethernet — all in a single aluminum body.',
    stock: 47,
    rating: 4.6,
  },
];

/**
 * Returns all products, merged with any admin edits saved in localStorage.
 * Admin override wins so edits in admin.html show up everywhere.
 */
function getAllProducts() {
  const raw = localStorage.getItem('productsOverride');
  if (!raw) return SEED_PRODUCTS.slice();
  try {
    return JSON.parse(raw);
  } catch (err) {
    // If the override is corrupted, fall back to the seed list.
    console.warn('productsOverride is invalid JSON; using seed.', err);
    return SEED_PRODUCTS.slice();
  }
}

/** Find one product by numeric id. Returns undefined if not found. */
function getProductById(id) {
  const numId = Number(id);
  return getAllProducts().find((p) => p.id === numId);
}

/**
 * Save the admin-edited product list. Pass in the *full* array.
 * (We never partial-update; simpler to reason about.)
 */
function saveProducts(products) {
  localStorage.setItem('productsOverride', JSON.stringify(products));
}

/** Reset products back to the seed list. Used by the admin "Reset" button. */
function resetProducts() {
  localStorage.removeItem('productsOverride');
}
