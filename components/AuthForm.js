'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setCurrentUser } from '@/lib/auth';

export default function AuthForm({ mode }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    if (!email) {
      setError('Email is required.');
      return;
    }
    setCurrentUser(mode === 'register' ? { email, name } : { email });
    router.push('/profile');
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm space-y-4">
      <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      {mode === 'register' && (
        <input className="w-full px-3 py-2 border border-slate-300 rounded" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      )}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
        {mode === 'register' ? 'Create account' : 'Log in'}
      </button>
    </form>
  );
}
