'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Sparkles, ArrowRight, UserCheck, Zap, Award, Cpu, CheckCircle2 } from 'lucide-react';
import CandidateCard from '@/components/CandidateCard';

const DEMO_PASSPORTS = [
  { id: 1, username: 'atharva', full_name: 'Atharva Dhakne', college: 'PICT Pune', career_goal: 'AI Engineer', reputation_score: 850, trust_score: 98, verified_skills_count: 5, top_skills: ['Python', 'FastAPI', 'PyTorch'] },
];

export default function LandingPage() {
  const [usernameInput, setUsernameInput] = useState('');
  const router = useRouter();

  const handlePassportSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    const clean = usernameInput.trim().replace('@', '');
    router.push(`/u/${clean}`);
  };

  return (
    <div className="space-y-20 py-4">
      
      {/* Lando Norris Style Running Neon Ticker Marquee */}
      <div className="overflow-hidden bg-acidLime text-darkCarbon font-black py-2.5 uppercase tracking-widest text-xs sm:text-sm border-y-2 border-darkCarbon shadow-lg">
        <div className="whitespace-nowrap flex gap-8 animate-marquee">
          <span>⚡ DON'T CLAIM YOUR SKILLS. PROVE THEM.</span>
          <span>•</span>
          <span>DETERMINISTIC REPUTATION ENGINE</span>
          <span>•</span>
          <span>ZERO-TRUST IDENTITY SEAL</span>
          <span>•</span>
          <span>UNFORGEABLE DIGITAL PASSPORT</span>
          <span>•</span>
          <span>⚡ DON'T CLAIM YOUR SKILLS. PROVE THEM.</span>
          <span>•</span>
          <span>DETERMINISTIC REPUTATION ENGINE</span>
          <span>•</span>
          <span>ZERO-TRUST IDENTITY SEAL</span>
          <span>•</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative text-center max-w-5xl mx-auto pt-6 pb-12">
        
        {/* Glow orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-acidLime/15 rounded-full blur-[120px] -z-10 pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-darkCard border-2 border-acidLime/40 text-acidLime text-xs font-black uppercase tracking-wider mb-8 box-glow-lime">
          <ShieldCheck className="w-4 h-4 text-acidLime" />
          <span>EVIDENCE-BASED REPUTATION PLATFORM</span>
        </div>

        {/* Mega Headline */}
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-white tracking-tighter uppercase leading-[0.95] mb-8">
          DON'T CLAIM YOUR SKILLS.{' '}
          <span className="text-acidLime text-glow-lime block mt-2">
            PROVE THEM.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-sans font-medium">
          Pramaan automatically builds an unforgeable, explainable digital identity by analyzing real work, verified commits, peer-reviewed papers, and competitive achievements.
        </p>

        {/* Quick URL Passport Bar */}
        <div className="mt-10 max-w-lg mx-auto">
          <form onSubmit={handlePassportSearch} className="relative flex items-center">
            <div className="absolute left-5 text-xs font-mono font-black text-acidLime uppercase tracking-wider">
              PRAMAAN.AI/@
            </div>
            <input
              type="text"
              placeholder="ATHARVA"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-full pl-36 pr-32 py-4 rounded-full bg-darkCard border-2 border-darkBorder text-white placeholder-gray-500 text-sm font-mono font-bold uppercase focus:outline-none focus:border-acidLime focus:ring-2 focus:ring-acidLime/40 transition shadow-2xl"
            />
            <button
              type="submit"
              className="absolute right-2 px-6 py-2.5 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 shadow-lg"
            >
              <span>EXPLORE</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-3 font-mono">
            SEARCH DEMO PASSPORTS:{' '}
            <button type="button" onClick={() => router.push('/u/atharva')} className="text-acidLime font-bold underline">@ATHARVA</button>,{' '}
            <button type="button" onClick={() => router.push('/u/aniket_ai')} className="text-acidLime font-bold underline">@ANIKET_AI</button>,{' '}
            <button type="button" onClick={() => router.push('/u/backendguru')} className="text-acidLime font-bold underline">@BACKENDGURU</button>
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link
            href="/dashboard"
            className="px-8 py-4 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon font-black text-sm uppercase tracking-wider shadow-xl shadow-acidLime/25 transition transform active:scale-95 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 stroke-[3]" />
            <span>BUILD YOUR PASSPORT</span>
          </Link>
          
          <Link
            href="/recruiter"
            className="px-8 py-4 rounded-full bg-darkCard border-2 border-darkBorder hover:border-acidLime text-gray-200 hover:text-white font-black text-sm uppercase tracking-wider transition flex items-center gap-2"
          >
            <UserCheck className="w-4 h-4 text-acidLime" />
            <span>RECRUITER EVALUATION</span>
          </Link>
        </div>

      </section>

      {/* Stats Counter Section (Lando Norris style huge numbers) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto text-center font-mono">
        <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6">
          <span className="text-4xl sm:text-5xl font-black text-acidLime text-glow-lime block">1000</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 block">MAX REPUTATION INDEX</span>
        </div>
        <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6">
          <span className="text-4xl sm:text-5xl font-black text-acidLime text-glow-lime block">100%</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 block">VERIFIED EVIDENCE</span>
        </div>
        <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6">
          <span className="text-4xl sm:text-5xl font-black text-acidLime text-glow-lime block">0%</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 block">BLACK-BOX AI HALLUCINATION</span>
        </div>
        <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6">
          <span className="text-4xl sm:text-5xl font-black text-acidLime text-glow-lime block">10+</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 block">INTEGRATED PLATFORMS</span>
        </div>
      </section>

      {/* Core Philosophy & Features Grid */}
      <section className="space-y-8 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black uppercase text-white tracking-tight">
            WHY PRAMAAN REPLACES RESUMES
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">
            Resumes are self-written claims. Pramaan turns commits, code, and citations into verifiable proof.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-3xl p-8 transition-all duration-300 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-acidLime flex items-center justify-center text-darkCarbon mb-6">
              <ShieldCheck className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h3 className="text-xl font-black uppercase text-white mb-3 tracking-tight">DETERMINISTIC ENGINE</h3>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              No black-box AI scores. Reputation is calculated deterministically using mathematical scoring formulas backed by explicit commit signatures, pull requests, and verified certificates.
            </p>
          </div>

          <div className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-3xl p-8 transition-all duration-300 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-acidLime flex items-center justify-center text-darkCarbon mb-6">
              <Cpu className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h3 className="text-xl font-black uppercase text-white mb-3 tracking-tight">PROJECT INTELLIGENCE</h3>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              Evaluates architectural depth, security scores, documentation grades, and dev time without forcing recruiters to browse raw code repositories.
            </p>
          </div>

          <div className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-3xl p-8 transition-all duration-300 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-acidLime flex items-center justify-center text-darkCarbon mb-6">
              <Zap className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h3 className="text-xl font-black uppercase text-white mb-3 tracking-tight">VELOCITY & GROWTH</h3>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              Tracks career progression and skill growth over time. Continuous updates reflect ongoing open-source contributions and newly verified achievements.
            </p>
          </div>

        </div>
      </section>

      {/* Featured Candidates Showcase */}
      <section className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black uppercase text-white tracking-tight">VERIFIED DIGITAL PASSPORTS</h2>
            <p className="text-xs text-gray-400 mt-1">Explore real proof profiles built on Pramaan.</p>
          </div>
          <Link href="/recruiter" className="text-xs font-bold text-acidLime uppercase tracking-wider hover:underline flex items-center gap-1">
            <span>EXPLORE ALL CANDIDATES</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_PASSPORTS.map((candidate) => (
            <CandidateCard key={candidate.id} candidate={candidate} />
          ))}
        </div>
      </section>

    </div>
  );
}
