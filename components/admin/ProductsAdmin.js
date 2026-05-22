'use client';

import { useEffect, useState } from 'react';
import { formatCurrency } from '@/lib/format';

const EMPTY = { name: '', price: 0, category: '', image: 'https://placehold.co/600x400', description: '', stock: 0, rating: 0 };

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(null);
  const [error, setError] = useState('');

  function load() {
    fetch('/api/products', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setError('Could not load products.'));
  }

  useEffect(() => { load(); }, []);

  async function save(product) {
    setError('');
    const res = await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) { setError('Save failed.'); return; }
    setEditing(null);
    load();
  }

  async function remove(id) {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!res.ok) { setError('Delete failed.'); return; }
    load();
  }

  async function add(product) {
    const nextId = products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    const newList = [...products, { ...product, id: nextId }];
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newList),
    });
    if (!res.ok) { setError('Add failed.'); return; }
    setAdding(null);
    load();
  }

  async function reset() {
    if (!confirm('Reset products to seed?')) return;
    const res = await fetch('/api/products/reset', { method: 'POST' });
    if (!res.ok) { setError('Reset failed.'); return; }
    load();
  }

  return (
    <div>
      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}
      <div className="flex justify-between mb-4">
        <button onClick={() => setAdding({ ...EMPTY })} className="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">Add product</button>
        <button onClick={reset} className="px-3 py-1.5 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Reset to seed</button>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-slate-500 border-b border-slate-200">
          <tr><th className="py-2">Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b border-slate-100">
              <td className="py-2">{p.name}</td>
              <td>{p.category}</td>
              <td>{formatCurrency(p.price)}</td>
              <td>{p.stock}</td>
              <td className="text-right">
                <button onClick={() => setEditing(p)} className="text-indigo-700 hover:underline mr-3">Edit</button>
                <button onClick={() => remove(p.id)} className="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && <Editor title="Edit product" value={editing} onCancel={() => setEditing(null)} onSave={save} />}
      {adding && <Editor title="Add product" value={adding} onCancel={() => setAdding(null)} onSave={add} />}
    </div>
  );
}

function Editor({ title, value, onSave, onCancel }) {
  const [form, setForm] = useState(value);
  function update(k, v) { setForm({ ...form, [k]: v }); }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <h2 className="font-semibold mb-4">{title}</h2>
        <div className="space-y-3">
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Category" value={form.category} onChange={(e) => update('category', e.target.value)} />
          <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Image URL" value={form.image} onChange={(e) => update('image', e.target.value)} />
          <textarea className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Description" value={form.description} onChange={(e) => update('description', e.target.value)} />
          <div className="grid grid-cols-3 gap-3">
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" placeholder="Price" value={form.price} onChange={(e) => update('price', Number(e.target.value))} />
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" placeholder="Stock" value={form.stock} onChange={(e) => update('stock', Number(e.target.value))} />
            <input className="px-3 py-2 border border-slate-300 rounded" type="number" step="0.1" placeholder="Rating" value={form.rating} onChange={(e) => update('rating', Number(e.target.value))} />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">Save</button>
        </div>
      </div>
    </div>
  );
}
