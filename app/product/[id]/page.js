import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductById } from '@/lib/db';
import { formatCurrency } from '@/lib/format';
import AddToCartButton from '@/components/AddToCartButton';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }) {
  const product = await getProductById(params.id);
  if (!product) return notFound();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/" className="text-sm text-indigo-700 hover:underline">&larr; Back</Link>
      <div className="mt-4 grid lg:grid-cols-2 gap-10">
        <img src={product.image} alt={product.name} className="w-full rounded-lg border border-slate-200 bg-white" />
        <div>
          <div className="text-xs text-slate-500">{product.category}</div>
          <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
          <div className="mt-2 text-2xl font-semibold">{formatCurrency(product.price)}</div>
          <p className="mt-4 text-slate-700">{product.description}</p>
          <div className="mt-2 text-sm text-slate-500">In stock: {product.stock} &middot; Rating: {product.rating}</div>
          <div className="mt-6 flex gap-3">
            <AddToCartButton id={product.id} />
            <Link href="/checkout" className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-medium hover:bg-slate-700">
              Buy now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
