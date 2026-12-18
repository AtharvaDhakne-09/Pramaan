'use client';

import React from 'react';
import Link from 'next/link';
import { usePassport } from '@/contexts/PassportContext';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import StatBadge from '@/components/ui/StatBadge';
import { ShieldCheck, ArrowRight, FolderGit2, Code2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import CountUp from '@/components/motion/CountUp';
import SpotlightCard from '@/components/motion/SpotlightCard';

export default function PassportOverviewPage() {
  const { passport, loading, username } = usePassport();

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={3} />
        </div>
        <div className="space-y-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
      </div>
    );
  }

  if (!passport) return null;

  const topSkills = passport.verified_skills?.slice(0, 4) || [];
  const topProjects = passport.projects?.slice(0, 3) || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Left column: Bio + Skills + Projects */}
      <div className="lg:col-span-2 space-y-6">

        {/* Bio Card */}
        <SpotlightCard className="rounded-2xl border-2 p-6">
          <h2 className="text-xs font-mono font-black uppercase tracking-widest text-acidLime mb-3">ABOUT</h2>
          <p className="text-sm text-gray-200 leading-relaxed font-sans">{passport.bio}</p>
          <div className="flex flex-wrap gap-3 mt-4 text-xs font-mono text-gray-400">
            {passport.college && <span>🎓 {passport.college} · {passport.grad_year}</span>}
            {passport.branch && <span>📚 {passport.branch}</span>}
            {passport.career_goal && <span className="text-acidLime font-bold">🎯 Target: {passport.career_goal}</span>}
          </div>
        </SpotlightCard>

        {/* Top Skills Strip */}
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono font-black uppercase tracking-widest text-acidLime flex items-center gap-2">
              <Code2 className="w-4 h-4" /> TOP VERIFIED SKILLS
            </h2>
            <Link href={`/u/${username}/skills`} className="text-[11px] font-black text-acidLime hover:underline uppercase tracking-wider flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {topSkills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-black text-white uppercase tracking-tight">{skill.skill_name}</span>
                    <span className="text-xs font-mono font-bold text-acidLime">{skill.confidence_score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-darkBorder rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-acidLime rounded-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.confidence_score}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
                <span className="text-[10px] font-mono text-gray-500 shrink-0 w-20 text-right">{skill.evidence_count} PROOF</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Projects */}
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono font-black uppercase tracking-widest text-acidLime flex items-center gap-2">
              <FolderGit2 className="w-4 h-4" /> KEY PROJECTS
            </h2>
            <Link href={`/u/${username}/projects`} className="text-[11px] font-black text-acidLime hover:underline uppercase tracking-wider flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {topProjects.map((proj) => (
              <div key={proj.id} className="flex items-center gap-4 p-3 rounded-xl bg-darkCarbon border border-darkBorder hover:border-acidLime transition group cursor-pointer">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-black text-white uppercase truncate">{proj.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono shrink-0">{proj.difficulty}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {proj.technologies.slice(0, 4).map((t, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-darkCard text-gray-400 border border-darkBorder font-mono">{t}</span>
                    ))}
                  </div>
                </div>
                {proj.repo_url && (
                  <a href={proj.repo_url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-500 hover:text-acidLime transition" onClick={e => e.stopPropagation()}>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Stats + Trust */}
      <div className="space-y-5">

        {/* Reputation Score Card */}
        <div className="bg-darkCard border-2 border-acidLime/40 rounded-2xl p-6 space-y-4">
          <h2 className="text-[10px] font-mono font-black uppercase tracking-widest text-gray-400">REPUTATION INDEX</h2>
          <div className="text-center py-2">
            <CountUp value={passport.reputation_score} className="text-5xl font-black text-acidLime text-glow-lime block" />
            <span className="text-xs font-mono text-gray-400 uppercase">/ 1000 GLOBAL INDEX</span>
          </div>
          <div className="w-full h-2 bg-darkBorder rounded-full overflow-hidden">
            <div className="h-full bg-acidLime rounded-full" style={{ width: `${(passport.reputation_score / 1000) * 100}%` }} />
          </div>
          <div className="text-center">
            <span className="text-xs font-black text-acidLime uppercase tracking-widest">
              {passport.reputation_score >= 850 ? 'STRONG EVIDENCE COVERAGE' :
               passport.reputation_score >= 700 ? 'ESTABLISHED EVIDENCE BASE' :
               passport.reputation_score >= 500 ? 'GROWING EVIDENCE BASE' : 'BUILDING AN EVIDENCE BASE'}
            </span>
          </div>
        </div>

        {/* Trust Seal */}
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-5">
          <h2 className="text-[10px] font-mono font-black uppercase tracking-widest text-gray-400 mb-4">VERIFIED EVIDENCE RATIO</h2>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-acidLime flex items-center justify-center text-darkCarbon shrink-0">
              <ShieldCheck className="w-5 h-5 stroke-[3]" />
            </div>
            <div>
              <span className="text-xl font-black text-white block">{passport.trust_score}%</span>
              <span className="text-[10px] font-mono text-acidLime uppercase">OF SUBMITTED ITEMS</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 font-sans">This is the share of submitted evidence marked verified by a recorded check. AI analysis alone does not count as verification.</p>
        </div>

        {/* Evidence Count + Skills count */}
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-5 space-y-3">
          <h2 className="text-[10px] font-mono font-black uppercase tracking-widest text-gray-400 mb-2">PROOF STATS</h2>
          <div className="flex items-center justify-between py-2 border-b border-darkBorder">
            <span className="text-xs font-mono text-gray-300 uppercase">Verified Skills</span>
            <span className="text-sm font-black text-acidLime">{passport.verified_skills?.length || 0}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-darkBorder">
            <span className="text-xs font-mono text-gray-300 uppercase">Evidence Items</span>
            <span className="text-sm font-black text-acidLime">{passport.evidence_items?.length || 0}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-darkBorder">
            <span className="text-xs font-mono text-gray-300 uppercase">Projects</span>
            <span className="text-sm font-black text-acidLime">{passport.projects?.length || 0}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs font-mono text-gray-300 uppercase">Timeline Events</span>
            <span className="text-sm font-black text-acidLime">{passport.timeline?.length || 0}</span>
          </div>
        </div>

        {/* Explore CTA */}
        <div className="bg-acidLime/10 border border-acidLime/30 rounded-2xl p-5 text-center space-y-3">
          <p className="text-xs font-mono font-bold text-acidLime uppercase">EXPLORE DEEP PROOF</p>
          <div className="space-y-2">
            <Link href={`/u/${username}/evidence`} className="block w-full py-2 rounded-xl bg-darkCard border border-darkBorder hover:border-acidLime text-xs font-black text-gray-300 hover:text-white uppercase tracking-wider transition">
              VIEW ALL EVIDENCE →
            </Link>
            <Link href={`/u/${username}/skills`} className="block w-full py-2 rounded-xl bg-darkCard border border-darkBorder hover:border-acidLime text-xs font-black text-gray-300 hover:text-white uppercase tracking-wider transition">
              INSPECT SKILLS →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
