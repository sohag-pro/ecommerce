import { readProducts } from '@/lib/db';
import ProductGrid from '@/components/ProductGrid';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await readProducts();
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            New arrivals
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">Modern gadgets, sensible prices.</h1>
          <p className="mt-2 text-slate-600 max-w-xl">A small demo catalog of electronics. Browse, add to cart, and check out — all backed by static JSON.</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
