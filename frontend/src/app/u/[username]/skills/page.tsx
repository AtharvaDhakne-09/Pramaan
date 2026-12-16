'use client';

import React, { useState } from 'react';
import { usePassport } from '@/contexts/PassportContext';
import { SkeletonRow } from '@/components/ui/SkeletonCard';
import PageHeader from '@/components/ui/PageHeader';
import Drawer from '@/components/ui/Drawer';
import EmptyState from '@/components/ui/EmptyState';
import { Code2, ChevronRight, CheckCircle2, AlertCircle, FileText, ExternalLink } from 'lucide-react';
import { VerifiedSkill, EvidenceItem } from '@/types';

function SkillDetailContent({ skill, evidenceItems }: { skill: VerifiedSkill; evidenceItems: EvidenceItem[] }) {
  const related = evidenceItems.filter(e => skill.evidence_ids?.includes(e.id));
  return (
    <div className="space-y-6">
      {/* Score */}
      <div className="bg-darkCarbon border border-darkBorder rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-mono font-black uppercase text-gray-400">Confidence Score</span>
          <span className="text-2xl font-black text-acidLime">{skill.confidence_score}%</span>
        </div>
        <div className="w-full h-2.5 bg-darkBorder rounded-full overflow-hidden">
          <div className="h-full bg-acidLime rounded-full" style={{ width: `${skill.confidence_score}%` }} />
        </div>
        <p className="text-[11px] text-gray-400 mt-2 font-sans">Domain: <span className="text-white font-bold">{skill.domain}</span></p>
      </div>

      {/* Strengths */}
      {skill.strengths && skill.strengths.length > 0 && (
        <div>
          <h3 className="text-[10px] font-mono font-black uppercase text-acidLime mb-3">VERIFIED STRENGTHS</h3>
          <div className="space-y-2">
            {skill.strengths.map((s, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm text-gray-200">
                <CheckCircle2 className="w-4 h-4 text-acidLime shrink-0" />
                <span className="font-sans">{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weak Areas */}
      {skill.weak_areas && skill.weak_areas.length > 0 && (
        <div>
          <h3 className="text-[10px] font-mono font-black uppercase text-gray-400 mb-3">AREAS TO IMPROVE</h3>
          <div className="space-y-2">
            {skill.weak_areas.map((w, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm text-gray-400">
                <AlertCircle className="w-4 h-4 text-gray-500 shrink-0" />
                <span className="font-sans">{w}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Supporting Evidence */}
      {related.length > 0 && (
        <div>
          <h3 className="text-[10px] font-mono font-black uppercase text-acidLime mb-3">SUPPORTING PROOF ({related.length})</h3>
          <div className="space-y-3">
            {related.map((ev) => (
              <div key={ev.id} className="bg-darkCarbon border border-darkBorder rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono text-acidLime uppercase font-bold">{ev.source_platform}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-acidLime/10 text-acidLime border border-acidLime/20 font-mono">
                        {ev.verification_status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white truncate">{ev.title}</p>
                    <p className="text-[11px] text-gray-400 font-sans mt-0.5 line-clamp-2">{ev.description}</p>
                    {ev.evidence_metadata && (
                      <div className="flex flex-wrap gap-3 mt-2 text-[10px] font-mono text-gray-500">
                        {ev.evidence_metadata.commits && <span>{ev.evidence_metadata.commits} COMMITS</span>}
                        {ev.evidence_metadata.citations && <span>{ev.evidence_metadata.citations} CITATIONS</span>}
                        {ev.evidence_metadata.stars && <span>⭐ {ev.evidence_metadata.stars}</span>}
                        {ev.evidence_metadata.rating && <span>RATING: {ev.evidence_metadata.rating}</span>}
                      </div>
                    )}
                  </div>
                  {ev.url && (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-acidLime transition p-1 shrink-0">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SkillsPage() {
  const { passport, loading } = usePassport();
  const [selectedSkill, setSelectedSkill] = useState<VerifiedSkill | null>(null);

  if (loading) {
    return (
      <div className="space-y-2">
        <PageHeader title="VERIFIED SKILLS" description="Loading skill matrix..." />
        {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
      </div>
    );
  }

  if (!passport) return null;
  const skills = passport.verified_skills || [];

  return (
    <div>
      <PageHeader
        title="VERIFIED SKILL MATRIX"
        badge={`${skills.length} SKILLS`}
        description="Every skill is backed by independently verifiable evidence. Click any skill to inspect its proof chain."
      />

      {skills.length === 0 ? (
        <EmptyState
          icon={<Code2 className="w-7 h-7" />}
          title="NO SKILLS YET"
          description="Connect your GitHub and other platforms to automatically extract and verify your skills."
        />
      ) : (
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
          {skills.map((skill, idx) => (
            <div
              key={skill.id}
              onClick={() => setSelectedSkill(skill)}
              className={`flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-darkCarbon transition group ${idx < skills.length - 1 ? 'border-b border-darkBorder' : ''}`}
            >
              {/* Domain + Name */}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase">{skill.domain}</span>
                <p className="text-sm font-black text-white uppercase tracking-tight group-hover:text-acidLime transition">{skill.skill_name}</p>
              </div>

              {/* Progress bar */}
              <div className="w-32 hidden sm:block">
                <div className="w-full h-1.5 bg-darkBorder rounded-full overflow-hidden">
                  <div className="h-full bg-acidLime rounded-full" style={{ width: `${skill.confidence_score}%` }} />
                </div>
              </div>

              {/* Confidence */}
              <div className="w-14 text-right">
                <span className="text-sm font-black text-acidLime">{skill.confidence_score}%</span>
              </div>

              {/* Evidence count */}
              <div className="w-20 text-right hidden md:block">
                <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1 justify-end">
                  <FileText className="w-3 h-3" /> {skill.evidence_count} PROOF
                </span>
              </div>

              {/* Inspect CTA */}
              <div className="text-[11px] font-black text-acidLime uppercase flex items-center gap-1 shrink-0 group-hover:translate-x-1 transition-transform">
                <span>INSPECT</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      )}

      <Drawer
        isOpen={!!selectedSkill}
        onClose={() => setSelectedSkill(null)}
        title={selectedSkill?.skill_name || ''}
        subtitle={`${selectedSkill?.domain} · ${selectedSkill?.confidence_score}% CONFIDENCE`}
      >
        {selectedSkill && (
          <SkillDetailContent skill={selectedSkill} evidenceItems={passport.evidence_items || []} />
        )}
      </Drawer>
    </div>
  );
}
