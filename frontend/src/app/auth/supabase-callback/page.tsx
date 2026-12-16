'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { API_BASE, setTokens } from '@/lib/auth';
import { getSupabaseClient } from '@/lib/supabase';

function SupabaseCallbackContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    const finishLogin = async () => {
      const supabase = getSupabaseClient();
      const provider = params.get('provider') || 'google';
      if (!supabase) {
        setError('Supabase is not configured for this app.');
        return;
      }

      try {
        const code = params.get('code');
        let sessionData: Awaited<ReturnType<typeof supabase.auth.getSession>> | null = null;

        if (code) {
          sessionData = await supabase.auth.exchangeCodeForSession(code);
        } else {
          sessionData = await supabase.auth.getSession();
        }

        const session = sessionData?.data?.session;
        if (!session?.access_token) {
          setError('Supabase login did not return a session.');
          return;
        }

        const response = await fetch(`${API_BASE}/auth/supabase-login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_token: session.access_token,
            provider,
          }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.message || 'Unable to finish Supabase sign-in.');
        }

        const payload = await response.json();
        setTokens(payload.access_token, payload.refresh_token);
        localStorage.setItem('pramaan_user', JSON.stringify(payload.user));
        router.replace(payload.user?.role === 'recruiter' ? '/recruiter' : '/dashboard');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Supabase login failed.');
      }
    };

    void finishLogin();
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

export default function SupabaseCallbackPage() {
  return (
    <Suspense>
      <SupabaseCallbackContent />
    </Suspense>
  );
}
