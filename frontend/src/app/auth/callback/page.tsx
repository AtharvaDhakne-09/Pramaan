'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { API_BASE, setTokens } from '@/lib/auth';
import { ShieldCheck, Loader2 } from 'lucide-react';

function OAuthCallbackContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const access = params.get('access_token');
    const refresh = params.get('refresh_token');
    const username = params.get('username');
    if (access && refresh) {
      setTokens(access, refresh);
      const finishLogin = async () => {
        try {
          const response = await fetch(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${access}` },
          });
          if (response.ok) {
            const payload = await response.json();
            localStorage.setItem('pramaan_user', JSON.stringify(payload.data || { username }));
            router.replace(payload.data?.role === 'recruiter' ? '/recruiter' : '/dashboard');
            return;
          }
        } catch {
          // fall through to the dashboard fallback below
        }
        localStorage.setItem('pramaan_user', JSON.stringify({ username }));
        router.replace('/dashboard');
      };
      void finishLogin();
    } else {
      setError('OAuth login failed. Please try again.');
    }
  }, [params, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      {error ? (
        <p className="text-red-400 font-mono text-sm">{error}</p>
      ) : (
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-acidLime animate-spin mx-auto" />
          <p className="text-xs font-mono text-gray-400 uppercase">Completing sign in...</p>
        </div>
      )}
    </div>
  );
}

export default function OAuthCallbackPage() {
  return <Suspense><OAuthCallbackContent /></Suspense>;
}
