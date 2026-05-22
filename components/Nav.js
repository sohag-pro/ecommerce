'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cartCount } from '@/lib/cart';
import { getCurrentUser, clearCurrentUser } from '@/lib/auth';

export default function Nav() {
  const [count, setCount] = useState(0);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const refresh = () => {
      setCount(cartCount());
      setUser(getCurrentUser());
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('cart:changed', refresh);
    window.addEventListener('auth:changed', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('cart:changed', refresh);
      window.removeEventListener('auth:changed', refresh);
    };
  }, []);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-indigo-700">Gadgetly</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-indigo-700">Shop</Link>
          <Link href="/orders" className="hover:text-indigo-700">Orders</Link>
          <Link href="/admin" className="hover:text-indigo-700">Admin</Link>
          <Link href="/cart" className="relative hover:text-indigo-700">
            Cart
            {count > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-indigo-600 text-white text-xs">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link href="/profile" className="hover:text-indigo-700">{user.email}</Link>
              <button onClick={() => clearCurrentUser()} className="text-slate-500 hover:text-slate-900">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-indigo-700">Login</Link>
              <Link href="/register" className="hover:text-indigo-700">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
