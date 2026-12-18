'use client';

import React from 'react';
import Link from 'next/link';
import { CandidateSummary } from '@/types';
import { ShieldCheck, Award, GraduationCap, ChevronRight, CheckCircle2 } from 'lucide-react';
import SpotlightCard from '@/components/motion/SpotlightCard';
import TiltCard from '@/components/motion/TiltCard';

interface CandidateCardProps {
  candidate: CandidateSummary;
}

export default function CandidateCard({ candidate }: CandidateCardProps) {
  return (
    <TiltCard>
    <SpotlightCard className="p-6 shadow-2xl flex flex-col justify-between h-full group">
      <div>
        
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-acidLime p-0.5 shadow-lg shrink-0">
              <img
                src={candidate.profile_photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={candidate.full_name}
                className="w-full h-full object-cover rounded-[14px]"
              />
            </div>
            <div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight group-hover:text-acidLime transition">
                {candidate.full_name}
              </h3>
              <span className="text-xs text-acidLime font-mono font-bold">@{candidate.username}</span>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-1 text-acidLime font-black text-xl justify-end">
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
              <span>{candidate.reputation_score}</span>
            </div>
            <span className="text-[10px] text-gray-400 block font-mono uppercase">{candidate.trust_score}% TRUST</span>
          </div>
        </div>

        {/* Education & Career Goal */}
        <div className="space-y-1.5 mb-5 text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-acidLime" />
            <span className="truncate">{candidate.college || 'Engineering Institution'}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Award className="w-4 h-4 text-acidLime" />
            <span>Target: {candidate.career_goal || 'Software Engineer'}</span>
          </div>
        </div>

        {/* Top Verified Skills */}
        <div className="flex flex-wrap gap-1.5 mb-5 font-mono">
          {candidate.top_skills.map((skill, i) => (
            <span key={i} className="text-[11px] px-2.5 py-0.5 rounded bg-darkCarbon text-acidLime border border-acidLime/25 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-acidLime" />
              {skill}
            </span>
          ))}
        </div>

      </div>

      {/* Action CTA */}
      <div className="pt-4 border-t border-darkBorder flex items-center justify-between font-mono">
        <span className="text-[11px] text-gray-400 uppercase">{candidate.verified_skills_count} Verified Skills</span>
        <Link
          href={`/u/${candidate.username}`}
          className="flex items-center gap-1 text-xs font-black text-acidLime hover:underline uppercase tracking-wider group-hover:translate-x-1 transition-transform"
        >
          <span>PASSPORT</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

    </SpotlightCard>
    </TiltCard>
  );
}
