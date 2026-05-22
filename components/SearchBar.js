'use client';

export default function SearchBar({ value, onChange }) {
  return (
    <input
      type="search"
      placeholder="Search products..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
  );
}
