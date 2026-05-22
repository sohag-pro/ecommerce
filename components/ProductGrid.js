'use client';

import { useState, useMemo } from 'react';
import ProductCard from './ProductCard';
import SearchBar from './SearchBar';

export default function ProductGrid({ products }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(needle) || p.category.toLowerCase().includes(needle)
    );
  }, [q, products]);

  return (
    <div>
      <div className="mb-6 max-w-md">
        <SearchBar value={q} onChange={setQ} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="text-slate-500 text-sm">No products match "{q}".</p>
      )}
    </div>
  );
}
