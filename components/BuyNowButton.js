'use client';

import { useRouter } from 'next/navigation';
import { addToCart } from '@/lib/cart';

export default function BuyNowButton({ id, qty = 1 }) {
  const router = useRouter();
  function onClick() {
    addToCart(id, qty);
    router.push('/checkout');
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-medium hover:bg-slate-700"
    >
      Buy now
    </button>
  );
}
