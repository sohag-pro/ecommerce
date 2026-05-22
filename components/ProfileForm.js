'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, setCurrentUser, clearCurrentUser } from '@/lib/auth';

export default function ProfileForm() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ email: '', name: '', phone: '', address: '' });

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) {
      router.push('/login');
      return;
    }
    setUser(u);
    setForm({ email: u.email || '', name: u.name || '', phone: u.phone || '', address: u.address || '' });
  }, [router]);

  if (!user) return null;

  function save(e) {
    e.preventDefault();
    setCurrentUser(form);
    setUser(form);
  }

  function logout() {
    clearCurrentUser();
    router.push('/');
  }

  return (
    <form onSubmit={save} className="max-w-md space-y-4">
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <textarea className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      <div className="flex gap-3">
        <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Save</button>
        <button type="button" onClick={logout} className="px-4 py-2 rounded-md border border-slate-300 text-sm hover:bg-slate-100">Log out</button>
      </div>
    </form>
  );
}
