'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { fetchPublicPassport } from '@/lib/api';
import { PublicPassportData } from '@/types';
import Tabs, { TabItem } from '@/components/ui/Tabs';
import { SkeletonHero } from '@/components/ui/SkeletonCard';
import {
  ShieldCheck, GraduationCap, Briefcase, MapPin,
  Share2, Check, User, Code2, FolderGit2, FileSearch,
  Clock3, TrendingUp, Award
} from 'lucide-react';

import { PassportProvider } from '@/contexts/PassportContext';

// --- Passport Tab Definition ---
const getPassportTabs = (username: string): TabItem[] => [
  { label: 'Overview',      href: `/u/${username}`,              icon: <User size={14} /> },
  { label: 'Skills',        href: `/u/${username}/skills`,       icon: <Code2 size={14} /> },
  { label: 'Projects',      href: `/u/${username}/projects`,     icon: <FolderGit2 size={14} /> },
  { label: 'Evidence',      href: `/u/${username}/evidence`,     icon: <FileSearch size={14} /> },
  { label: 'Timeline',      href: `/u/${username}/timeline`,     icon: <Clock3 size={14} /> },
  { label: 'Growth',        href: `/u/${username}/growth`,       icon: <TrendingUp size={14} /> },
  { label: 'Achievements',  href: `/u/${username}/achievements`, icon: <Award size={14} /> },
];

function PassportHeroSkeleton() {
  return (
    <div className="bg-darkCard border-b-2 border-darkBorder">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SkeletonHero />
      </div>
    </div>
  );
}

function PassportHero({ passport, username }: { passport: PublicPassportData; username: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(`https://pramaan.ai/@${passport.username}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTier = (score: number) => {
    if (score >= 850) return 'WORLD CLASS';
    if (score >= 700) return 'ADVANCED';
    if (score >= 500) return 'VERIFIED';
    return 'RISING';
  };

  const ringPct = Math.min(100, (passport.reputation_score / 1000) * 100);

  return (
    <div className="bg-darkCard border-b-2 border-darkBorder relative overflow-hidden">
      <div className="absolute top-0 right-0 w-72 h-72 bg-acidLime/8 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

          {/* Left: Photo + Identity */}
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-acidLime p-0.5 shadow-xl">
                <img
                  src={passport.profile_photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                  alt={passport.full_name}
                  className="w-full h-full object-cover rounded-[14px]"
                />
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 bg-acidLime rounded-full p-1 border-2 border-darkCard text-darkCarbon shadow">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-black uppercase text-white tracking-tight">{passport.full_name}</h1>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-black">
                  @{passport.username}
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-darkCarbon border border-darkBorder text-gray-300 font-mono">
                  {getTier(passport.reputation_score)} TIER
                </span>
              </div>
              <p className="text-xs text-gray-300 max-w-lg leading-relaxed font-sans line-clamp-2">{passport.bio}</p>
              <div className="flex items-center gap-4 text-[11px] font-mono text-gray-400 flex-wrap">
                {passport.college && (
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-acidLime" />
                    {passport.college}
                  </span>
                )}
                {passport.career_goal && (
                  <span className="flex items-center gap-1.5 text-acidLime font-bold">
                    <Briefcase className="w-3.5 h-3.5" />
                    {passport.career_goal}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-acidLime" />
                  {passport.country}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Score Ring + Stats + Share */}
          <div className="flex items-center gap-4 md:gap-6">
            {/* Score Ring */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-darkBorder" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-acidLime" strokeDasharray={`${ringPct}, 100`} strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-acidLime leading-none">{passport.reputation_score}</span>
                <span className="text-[8px] font-mono text-gray-400 uppercase tracking-wide">/1000</span>
              </div>
            </div>

            {/* Stats strip */}
            <div className="flex flex-col gap-1.5 text-right hidden sm:flex">
              <div>
                <span className="text-xs font-black text-white">{passport.trust_score}%</span>
                <span className="text-[10px] text-gray-400 font-mono ml-1">TRUST</span>
              </div>
              <div>
                <span className="text-xs font-black text-white">{passport.verified_skills?.length || 0}</span>
                <span className="text-[10px] text-gray-400 font-mono ml-1">SKILLS</span>
              </div>
              <div>
                <span className="text-xs font-black text-white">{passport.evidence_items?.length || 0}</span>
                <span className="text-[10px] text-gray-400 font-mono ml-1">EVIDENCE</span>
              </div>
            </div>

            {/* Share button */}
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon text-xs font-black uppercase tracking-wider transition shadow-lg"
            >
              {copied ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Share2 className="w-3.5 h-3.5 stroke-[3]" />}
              <span className="hidden sm:inline">{copied ? 'COPIED!' : 'SHARE'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PassportLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const rawUsername = (params.username as string) || 'atharva';
  const username = rawUsername.replace('@', '');
  const [passport, setPassport] = useState<PublicPassportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchPublicPassport(username).then(data => {
      setPassport(data);
      setLoading(false);
    });
  }, [username]);

  const tabs = getPassportTabs(username);

  return (
    <PassportProvider value={{ passport, loading, username }}>
      <div className="min-h-screen">
        {/* Passport Hero — persistent across all tabs */}
        {loading ? (
          <PassportHeroSkeleton />
        ) : passport ? (
          <PassportHero passport={passport} username={username} />
        ) : (
          <div className="bg-darkCard border-b-2 border-darkBorder px-8 py-6 text-center text-gray-400 font-mono uppercase text-xs">
            @{username} not found on Pramaan
          </div>
        )}

        {/* Tab Navigation — sticky */}
        <div className="sticky top-20 z-30 bg-darkCarbon/95 backdrop-blur-xl border-b border-darkBorder">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Tabs tabs={tabs} />
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </div>
    </PassportProvider>
  );
}
