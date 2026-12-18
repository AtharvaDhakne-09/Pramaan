'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, Check, AlertCircle, Sparkles, User, Mail, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { checkUsername } from '@/lib/api';

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'creator' | 'recruiter'>('creator');
  const [username, setUsername] = useState('');
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [usernameReason, setUsernameReason] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Engineering');
  const [gradYear, setGradYear] = useState('2026');
  const [careerGoal, setCareerGoal] = useState('AI Engineer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();

  const handleCheckUsername = async (val: string) => {
    const clean = val.replace('@', '').trim().toLowerCase();
    setUsername(clean);
    if (clean.length < 3) { setUsernameAvailable(null); return; }
    const data = await checkUsername(clean);
    setUsernameAvailable(data.available);
    setUsernameReason(data.reason);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await register({
        username, email, password, full_name: fullName, role,
        college: role === 'creator' ? college : null,
        degree: role === 'creator' ? degree : null,
        branch: role === 'creator' ? branch : null,
        grad_year: role === 'creator' ? parseInt(gradYear) : null,
        career_goal: role === 'creator' ? careerGoal : null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Account', 'Username', 'Role', 'Education', 'Goal', 'Finish'];

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-2xl bg-darkCard border-2 border-darkBorder rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-acidLime/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex gap-1 mb-8">
          {steps.map((s, i) => (
            <div key={s} className={`flex-1 h-1 rounded-full overflow-hidden ${i + 1 <= step ? 'bg-acidLime' : 'bg-darkBorder'}`}>
              {i + 1 === step && <motion.div layoutId="register-step" className="h-full bg-acidLime" />}
            </div>
          ))}
        </div>

        <div className="text-center space-y-2 mb-8">
          <span className="text-xs font-mono font-bold text-acidLime bg-acidLime/15 px-4 py-1.5 rounded-full border border-acidLime/30 uppercase">
            STEP {step}: {steps[step - 1]}
          </span>
          <h1 className="text-2xl font-black uppercase text-white tracking-tight pt-2">CREATE YOUR PRAMAAN PASSPORT</h1>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl p-3 text-xs mb-6 flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4" />{error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">FULL NAME</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Atharva Dhakne"
                className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime" />
            </div>
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">EMAIL</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@pramaan.ai"
                className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime font-mono" />
            </div>
            <div>
              <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">PASSWORD (MIN 8 CHARS)</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime font-mono" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <label className="block text-[11px] font-mono font-bold text-acidLime uppercase mb-1">CHOOSE @USERNAME</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-acidLime">@</span>
              <input value={username} onChange={(e) => handleCheckUsername(e.target.value)} placeholder="atharva"
                className="w-full pl-9 pr-12 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white font-mono focus:outline-none focus:border-acidLime uppercase" />
              {usernameAvailable === true && <Check className="w-5 h-5 text-acidLime absolute right-4 top-1/2 -translate-y-1/2" />}
            </div>
            {usernameReason && <p className={`text-[11px] font-mono mt-1 ${usernameAvailable ? 'text-acidLime' : 'text-red-400'}`}>{usernameReason}</p>}
            <p className="text-[10px] text-gray-500 font-mono mt-2">YOUR URL: PRAMAAN.AI/@{username || 'USERNAME'}</p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <p className="text-center text-xs text-gray-400">Creators build passports; recruiters evaluate candidates.</p>
            <div className="grid grid-cols-2 gap-3 p-1.5 bg-darkCarbon rounded-2xl border border-darkBorder">
            {(['creator', 'recruiter'] as const).map((r) => (
              <button key={r} type="button" onClick={() => setRole(r)}
                className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition ${role === r ? 'bg-acidLime text-darkCarbon' : 'text-gray-400 hover:text-white'}`}>
                {r === 'creator' ? 'CREATOR' : 'RECRUITER'}
              </button>
            ))}
            </div>
          </div>
        )}

        {step === 4 && role === 'creator' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input placeholder="College" value={college} onChange={(e) => setCollege(e.target.value)} className="px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white" />
            <input placeholder="Degree" value={degree} onChange={(e) => setDegree(e.target.value)} className="px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white" />
            <input placeholder="Branch" value={branch} onChange={(e) => setBranch(e.target.value)} className="px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white" />
            <input placeholder="Grad Year" value={gradYear} onChange={(e) => setGradYear(e.target.value)} className="px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white" />
          </div>
        )}

        {step === 5 && role === 'creator' && (
          <select value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white">
            {['AI Engineer', 'Backend Engineer', 'Data Scientist', 'Full Stack Engineer', 'Cybersecurity Engineer'].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        )}

        {step === 6 && (
          <div className="text-center space-y-4 py-4">
            <ShieldCheck className="w-16 h-16 text-acidLime mx-auto" />
            <p className="text-sm text-gray-300">Ready to create <span className="text-acidLime font-bold">@{username}</span></p>
            <p className="text-xs text-gray-500 font-mono">Don&apos;t Claim. Prove.</p>
          </div>
        )}

        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <button type="button" onClick={() => setStep(step - 1)} className="flex-1 py-3 rounded-full border border-darkBorder text-gray-300 text-xs font-black uppercase">BACK</button>
          )}
          {step < 6 ? (
            <button type="button" onClick={() => setStep(step + 1)} disabled={step === 2 && !usernameAvailable}
              className="flex-1 py-3 rounded-full bg-acidLime text-darkCarbon text-xs font-black uppercase disabled:opacity-50 flex items-center justify-center gap-2">
              NEXT <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={loading}
              className="flex-1 py-3 rounded-full bg-acidLime text-darkCarbon text-xs font-black uppercase disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? 'CREATING...' : <><Sparkles className="w-4 h-4" /> CREATE PASSPORT</>}
            </button>
          )}
        </div>

        <div className="mt-6 text-center text-xs font-mono text-gray-400">
          ALREADY HAVE AN ACCOUNT? <Link href="/login" className="text-acidLime font-bold underline">SIGN IN</Link>
        </div>
      </div>
    </div>
  );
}
