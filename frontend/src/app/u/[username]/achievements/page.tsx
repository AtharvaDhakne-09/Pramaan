'use client';

import React from 'react';
import { usePassport } from '@/contexts/PassportContext';
import PageHeader from '@/components/ui/PageHeader';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import EmptyState from '@/components/ui/EmptyState';
import { Award, Trophy, Star, ExternalLink } from 'lucide-react';

export default function AchievementsPage() {
  const { passport, loading } = usePassport();

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="ACHIEVEMENTS" />
        {[1, 2, 3].map(i => <SkeletonCard key={i} rows={2} />)}
      </div>
    );
  }

  if (!passport) return null;

  const hackathons = passport.timeline?.filter(e => e.category === 'Hackathon') || [];
  const research = passport.timeline?.filter(e => e.category === 'Research') || [];
  const certs = passport.evidence_items?.filter(e => e.category === 'certificate') || [];
  const competitive = passport.evidence_items?.filter(e => e.category === 'competitive') || [];

  const hasAny = hackathons.length + research.length + certs.length + competitive.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="ACHIEVEMENTS"
        badge="VERIFIED HIGHLIGHTS"
        description="Competition wins, published research, certifications, and competitive rankings — all independently verified."
      />

      {!hasAny ? (
        <EmptyState
          icon={<Award className="w-7 h-7" />}
          title="NO ACHIEVEMENTS YET"
          description="Participate in hackathons, publish research, or earn certificates to populate this section."
        />
      ) : (
        <>
          {/* Hackathon Wins */}
          {hackathons.length > 0 && (
            <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-darkBorder flex items-center gap-3">
                <Trophy className="w-4 h-4 text-acidLime" />
                <h3 className="text-xs font-mono font-black uppercase text-acidLime tracking-widest">COMPETITION WINS</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono ml-auto">{hackathons.length}</span>
              </div>
              {hackathons.map((ev, idx) => (
                <div key={ev.id} className={`px-5 py-4 flex items-start gap-4 ${idx < hackathons.length - 1 ? 'border-b border-darkBorder' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-acidLime/10 border border-acidLime/20 flex items-center justify-center text-acidLime shrink-0">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black text-white uppercase mb-0.5">{ev.title}</p>
                    <p className="text-xs text-gray-400 font-sans">{ev.description}</p>
                    <span className="text-[10px] font-mono text-gray-500 mt-1 block">{ev.date_str} · IMPACT {ev.impact_score}/100</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Research Publications */}
          {research.length > 0 && (
            <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-darkBorder flex items-center gap-3">
                <Star className="w-4 h-4 text-acidLime" />
                <h3 className="text-xs font-mono font-black uppercase text-acidLime tracking-widest">RESEARCH PUBLICATIONS</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono ml-auto">{research.length}</span>
              </div>
              {research.map((ev, idx) => (
                <div key={ev.id} className={`px-5 py-4 flex items-start gap-4 ${idx < research.length - 1 ? 'border-b border-darkBorder' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
                    <Star className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-white uppercase mb-0.5">{ev.title}</p>
                    <p className="text-xs text-gray-400 font-sans">{ev.description}</p>
                    <span className="text-[10px] font-mono text-gray-500 mt-1 block">{ev.date_str}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Competitive Rankings */}
          {competitive.length > 0 && (
            <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-darkBorder flex items-center gap-3">
                <Award className="w-4 h-4 text-acidLime" />
                <h3 className="text-xs font-mono font-black uppercase text-acidLime tracking-widest">COMPETITIVE RANKINGS</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono ml-auto">{competitive.length}</span>
              </div>
              {competitive.map((ev, idx) => (
                <div key={ev.id} className={`px-5 py-4 flex items-start gap-4 ${idx < competitive.length - 1 ? 'border-b border-darkBorder' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center text-yellow-300 shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black text-white uppercase mb-0.5">{ev.title}</p>
                    <p className="text-xs text-gray-400 font-sans">{ev.description}</p>
                    {ev.evidence_metadata && (
                      <div className="flex gap-3 text-[10px] font-mono text-gray-500 mt-1">
                        {ev.evidence_metadata.rating && <span>RATING: {ev.evidence_metadata.rating}</span>}
                        {ev.evidence_metadata.badge && <span>BADGE: {ev.evidence_metadata.badge}</span>}
                        {ev.evidence_metadata.solved_hard && <span>HARD SOLVED: {ev.evidence_metadata.solved_hard}</span>}
                      </div>
                    )}
                  </div>
                  {ev.url && (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-acidLime transition p-1 shrink-0">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
