'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API_BASE } from '@/lib/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('Request failed');
      setSent(true);
    } catch {
      setError('Could not send reset email. Try again.');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-darkCard border-2 border-darkBorder rounded-3xl p-8">
        <h1 className="text-2xl font-black uppercase text-white mb-2">FORGOT PASSWORD</h1>
        <p className="text-xs text-gray-400 mb-6 font-mono">Enter your email to receive a reset link.</p>

        {sent ? (
          <div className="bg-acidLime/15 text-acidLime rounded-xl p-4 text-xs flex items-center gap-2 font-mono">
            <CheckCircle2 className="w-5 h-5" /> If that email exists, a reset link has been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="text-red-400 text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
            <div className="relative">
              <Mail className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@pramaan.ai"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white font-mono focus:outline-none focus:border-acidLime" />
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase flex items-center justify-center gap-2">
              SEND RESET LINK <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
        <Link href="/login" className="block text-center text-xs text-acidLime font-mono mt-6 hover:underline">BACK TO LOGIN</Link>
      </div>
    </div>
  );
}
