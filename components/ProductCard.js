import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
      <Link href={`/product/${product.id}`}>
        <img src={product.image} alt={product.name} className="w-full h-48 object-cover" />
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs text-slate-500">{product.category}</div>
        <Link href={`/product/${product.id}`} className="mt-1 font-medium hover:text-indigo-700">
          {product.name}
        </Link>
        <div className="mt-2 text-lg font-semibold">{formatCurrency(product.price)}</div>
        <div className="mt-auto pt-3">
          <AddToCartButton id={product.id} className="w-full" />
        </div>
      </div>
    </div>
  );
}
