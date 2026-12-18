'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Mail, Github, LogIn, AlertCircle, Briefcase, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE } from '@/lib/auth';
import { getSupabaseClient } from '@/lib/supabase';
import SpotlightCard from '@/components/motion/SpotlightCard';
import { fadeUp } from '@/lib/motion';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'creator' | 'recruiter'>('creator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [oauth, setOauth] = useState({ github: true, google: true });
  const { login } = useAuth();
  const supabaseGithubEnabled = (process.env.NEXT_PUBLIC_SUPABASE_GITHUB_ENABLED ?? 'true').toLowerCase() !== 'false';
  const supabaseGoogleEnabled = (process.env.NEXT_PUBLIC_SUPABASE_GOOGLE_ENABLED ?? 'true').toLowerCase() !== 'false';

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (supabase) {
      setOauth({ github: supabaseGithubEnabled, google: supabaseGoogleEnabled });
      return;
    }

    fetch(`${API_BASE}/auth/oauth/status`)
      .then((response) => response.ok ? response.json() : null)
      .then((response) => {
        if (response?.data) {
          setOauth({
            github: Boolean(response.data.github),
            google: Boolean(response.data.google),
          });
        }
      })
      .catch(() => undefined);
  }, [supabaseGithubEnabled, supabaseGoogleEnabled]);

  const startOAuth = async (provider: 'github' | 'google') => {
    setError('');

    const supabase = getSupabaseClient();
    if (supabase) {
      if ((provider === 'github' && !supabaseGithubEnabled) || (provider === 'google' && !supabaseGoogleEnabled)) {
        setError(`${provider[0].toUpperCase()}${provider.slice(1)} sign-in is disabled for this deployment.`);
        return;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/supabase-callback?provider=${provider}`,
        },
      });
      if (error) {
        setError(error.message);
      }
      return;
    }

    window.location.assign(`${API_BASE}/auth/oauth/${provider}/login`);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    setLoading(true);
    try {
      await login(identifier, password, role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <motion.div initial="hidden" animate="visible" variants={fadeUp} className="w-full max-w-md">
      <SpotlightCard className="p-8 shadow-2xl">
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-acidLime/15 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-3 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-acidLime text-darkCarbon font-black text-2xl flex items-center justify-center mx-auto shadow-lg shadow-acidLime/25">P</div>
          <h1 className="text-3xl font-black uppercase text-white tracking-tight">WELCOME BACK</h1>
          <p className="text-xs text-gray-400 font-mono uppercase tracking-wider">LOG IN TO YOUR PRAMAAN DIGITAL IDENTITY</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl p-3 text-xs mb-6 flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0" /><span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 p-1.5 mb-6 bg-darkCarbon rounded-2xl border border-darkBorder">
          <button type="button" onClick={() => setRole('creator')} className={`py-3 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-2 ${role === 'creator' ? 'bg-acidLime text-darkCarbon' : 'text-gray-400 hover:text-white'}`}>
            <UserRound className="w-4 h-4" /> Creator
          </button>
          <button type="button" onClick={() => setRole('recruiter')} className={`py-3 rounded-xl text-xs font-black uppercase transition flex items-center justify-center gap-2 ${role === 'recruiter' ? 'bg-acidLime text-darkCarbon' : 'text-gray-400 hover:text-white'}`}>
            <Briefcase className="w-4 h-4" /> Recruiter
          </button>
        </div>

        <div className="space-y-3 mb-6">
          <button type="button" onClick={() => startOAuth('github')} disabled={!oauth.github} className={`w-full py-3 rounded-full border-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 ${oauth.github ? 'bg-darkCarbon border-darkBorder text-gray-200 hover:border-acidLime' : 'bg-darkCarbon border-darkBorder text-gray-500 cursor-not-allowed'}`}>
            <Github className="w-4 h-4" /><span>{oauth.github ? 'Continue with GitHub' : 'GitHub OAuth — Disabled'}</span>
          </button>
          <button type="button" onClick={() => startOAuth('google')} disabled={!oauth.google} className={`w-full py-3 rounded-full border-2 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 ${oauth.google ? 'bg-darkCarbon border-darkBorder text-gray-200 hover:border-acidLime' : 'bg-darkCarbon border-darkBorder text-gray-500 cursor-not-allowed'}`}>
            <span>{oauth.google ? 'Continue with Google' : 'Google OAuth — Disabled'}</span>
          </button>
        </div>

        <div className="relative flex items-center justify-center my-6">
          <div className="border-t border-darkBorder w-full" />
          <span className="bg-darkCard px-3 text-[10px] font-mono text-gray-500 uppercase tracking-widest absolute">OR EMAIL</span>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">EMAIL OR @USERNAME</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="atharva or user@pramaan.ai" value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white placeholder-gray-500 focus:outline-none focus:border-acidLime font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">PASSWORD</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white placeholder-gray-500 focus:outline-none focus:border-acidLime font-mono" />
            </div>
          </div>
          <div className="text-right">
            <Link href="/forgot-password" className="text-[11px] font-mono text-acidLime hover:underline">FORGOT PASSWORD?</Link>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon font-black text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2 mt-2">
            {loading ? <span>LOGGING IN...</span> : <><LogIn className="w-4 h-4 stroke-[3]" /><span>SIGN IN AS {role}</span></>}
          </button>
        </form>

        <div className="mt-8 text-center text-xs font-mono text-gray-400 border-t border-darkBorder pt-4">
          DON&apos;T HAVE A USERNAME YET?{' '}
          <Link href="/register" className="text-acidLime font-bold underline uppercase">CREATE PASSPORT</Link>
        </div>
        <p className="text-[10px] text-gray-500 text-center mt-3 font-mono">Demo: {role === 'recruiter' ? 'recruiter_demo' : 'atharva'} / password123</p>
      </SpotlightCard>
      </motion.div>
    </div>
  );
}
