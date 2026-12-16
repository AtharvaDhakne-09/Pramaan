'use client';

import React from 'react';
import { ShieldCheck, Zap, Award } from 'lucide-react';

interface ScoreGaugeProps {
  score: number; // 0 - 1000
  trustScore: number; // 0 - 100%
  learningVelocity?: number;
}

export default function ScoreGauge({ score, trustScore, learningVelocity = 9.4 }: ScoreGaugeProps) {
  const percentage = Math.min(100, Math.max(0, (score / 1000) * 100));

  const getTier = (s: number) => {
    if (s >= 850) return { label: 'WORLD CLASS PROOF', badge: 'bg-acidLime/15 text-acidLime border-acidLime/40' };
    if (s >= 700) return { label: 'ADVANCED PRACTITIONER', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40' };
    if (s >= 500) return { label: 'VERIFIED DEVELOPER', badge: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40' };
    return { label: 'BUILDING REPUTATION', badge: 'bg-gray-500/15 text-gray-400 border-gray-500/40' };
  };

  const tier = getTier(score);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-darkCard border-2 border-darkBorder p-8 shadow-2xl">
      {/* Background Neon Aura */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-acidLime/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-acidLime/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
        
        {/* Score Gauge Circle & Huge Typography */}
        <div className="flex items-center gap-8">
          <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-darkBorder"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-acidLime transition-all duration-1000 ease-out"
                strokeDasharray={`${percentage}, 100`}
                strokeWidth="4"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black tracking-tighter text-white text-glow-lime">{score}</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-acidLime">/ 1000 INDEX</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white">REPUTATION INDEX</h2>
              <span className={`text-xs px-3 py-1 rounded-full font-black uppercase tracking-wider border ${tier.badge}`}>
                {tier.label}
              </span>
            </div>
            <p className="text-xs text-gray-300 max-w-md leading-relaxed font-sans">
              Deterministic score calculated strictly from verified commit volume, peer citations, code quality, and competitive benchmarks.
            </p>
          </div>
        </div>

        {/* Right Stats Cards: Trust Seal & Learning Velocity */}
        <div className="flex items-center gap-4 w-full lg:w-auto border-t lg:border-t-0 lg:border-l border-darkBorder pt-6 lg:pt-0 lg:pl-8">
          
          <div className="flex-1 lg:flex-initial bg-darkCarbon border-2 border-acidLime/40 rounded-2xl p-4 flex items-center gap-4 box-glow-lime">
            <div className="w-12 h-12 rounded-xl bg-acidLime flex items-center justify-center text-darkCarbon">
              <ShieldCheck className="w-6 h-6 stroke-[3]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-white tracking-tight">{trustScore}%</span>
                <span className="text-xs font-bold text-acidLime uppercase">VERIFIED</span>
              </div>
              <p className="text-[11px] font-mono text-gray-400 uppercase tracking-wide">ZERO-TRUST SEAL</p>
            </div>
          </div>

          <div className="flex-1 lg:flex-initial bg-darkCarbon border-2 border-darkBorder rounded-2xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-darkCard border border-acidLime/30 flex items-center justify-center text-acidLime">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-white tracking-tight">{learningVelocity}</span>
                <span className="text-xs font-bold text-acidLime uppercase">/ 10</span>
              </div>
              <p className="text-[11px] font-mono text-gray-400 uppercase tracking-wide">VELOCITY INDEX</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
