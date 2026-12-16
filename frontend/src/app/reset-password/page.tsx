'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { API_BASE } from '@/lib/auth';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';

function ResetContent() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password: password }),
    });
    if (res.ok) {
      setDone(true);
      setTimeout(() => router.push('/login'), 2000);
    } else {
      const j = await res.json();
      setError(j.detail?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-darkCard border-2 border-darkBorder rounded-3xl p-8">
        <h1 className="text-2xl font-black text-white uppercase mb-6">Reset Password</h1>
        {done ? (
          <div className="text-acidLime flex items-center gap-2 text-sm font-mono"><CheckCircle2 className="w-5 h-5" /> Password updated. Redirecting...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="text-red-400 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
            <div className="relative">
              <Lock className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (min 8 chars)"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white font-mono focus:outline-none focus:border-acidLime" />
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase">Update Password</button>
          </form>
        )}
        <Link href="/login" className="block text-center text-xs text-acidLime font-mono mt-6 hover:underline">Back to Login</Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetContent /></Suspense>;
}
