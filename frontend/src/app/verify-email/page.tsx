'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { API_BASE } from '@/lib/auth';
import { ShieldCheck, AlertCircle } from 'lucide-react';

function VerifyContent() {
  const params = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }
    fetch(`${API_BASE}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.ok ? setStatus('success') : setStatus('error'))
      .catch(() => setStatus('error'));
  }, [params]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-darkCard border-2 border-darkBorder rounded-3xl p-8 text-center">
        {status === 'loading' && <p className="text-xs font-mono text-gray-400">Verifying email...</p>}
        {status === 'success' && (
          <>
            <ShieldCheck className="w-16 h-16 text-acidLime mx-auto mb-4" />
            <h1 className="text-xl font-black text-white uppercase mb-2">Email Verified</h1>
            <p className="text-xs text-gray-400 mb-6">Your account is active. Access your creator dashboard.</p>
            <Link href="/dashboard" className="inline-block px-6 py-3 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase">Go to Dashboard</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-xl font-black text-white uppercase mb-2">Verification Failed</h1>
            <p className="text-xs text-gray-400 mb-6">Link expired or invalid.</p>
            <Link href="/login" className="text-acidLime font-mono text-xs underline">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense><VerifyContent /></Suspense>;
}
