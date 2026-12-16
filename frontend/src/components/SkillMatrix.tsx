'use client';

import React, { useState } from 'react';
import { VerifiedSkill, EvidenceItem } from '@/types';
import { ShieldCheck, FileText, CheckCircle2, ChevronRight } from 'lucide-react';
import EvidenceExplorerModal from './EvidenceExplorerModal';

interface SkillMatrixProps {
  skills: VerifiedSkill[];
  evidenceItems: EvidenceItem[];
}

export default function SkillMatrix({ skills, evidenceItems }: SkillMatrixProps) {
  const [selectedSkill, setSelectedSkill] = useState<VerifiedSkill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleInspectSkill = (skill: VerifiedSkill) => {
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };

  const getMatchedEvidence = (skill?: VerifiedSkill | null) => {
    if (!skill) return evidenceItems;
    if (skill.evidence_ids && skill.evidence_ids.length > 0) {
      return evidenceItems.filter(e => skill.evidence_ids.includes(e.id));
    }
    return evidenceItems;
  };

  return (
    <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-8 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <span>VERIFIED SKILL MATRIX</span>
            <span className="text-xs px-3 py-1 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-bold">
              EVIDENCE BACKED
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Click any skill card to open the Evidence Explorer and inspect raw proof repositories.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {skills.map((skill) => (
          <div
            key={skill.id}
            onClick={() => handleInspectSkill(skill)}
            className="group cursor-pointer bg-darkCarbon border-2 border-darkBorder hover:border-acidLime rounded-2xl p-5 transition-all duration-300 relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-[10px] font-mono font-extrabold uppercase text-acidLime tracking-wider">
                  {skill.domain}
                </span>
                <h3 className="text-lg font-black text-white group-hover:text-acidLime transition flex items-center gap-1.5 uppercase tracking-tight">
                  {skill.skill_name}
                  <ChevronRight className="w-4 h-4 text-acidLime group-hover:translate-x-1 transition-transform" />
                </h3>
              </div>

              <div className="text-right">
                <span className="text-xl font-black text-acidLime tracking-tight">{skill.confidence_score}%</span>
                <span className="text-[10px] font-mono block text-gray-400 uppercase">CONFIDENCE</span>
              </div>
            </div>

            {/* Confidence Progress Bar */}
            <div className="w-full h-2 bg-darkBorder rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-acidLime rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${skill.confidence_score}%` }}
              />
            </div>

            {/* Strengths Chips */}
            {skill.strengths && skill.strengths.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skill.strengths.map((str, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-darkCard text-acidLime border border-acidLime/25 flex items-center gap-1 font-sans"
                  >
                    <CheckCircle2 className="w-3 h-3 text-acidLime" />
                    {str}
                  </span>
                ))}
              </div>
            )}

            {/* Footer evidence badge count */}
            <div className="mt-4 pt-3 border-t border-darkBorder/80 flex items-center justify-between text-[11px] font-mono text-gray-400">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-acidLime" />
                {skill.evidence_count} Supporting Proof {skill.evidence_count === 1 ? 'Item' : 'Items'}
              </span>
              <span className="text-acidLime font-bold uppercase tracking-wider group-hover:underline">
                Inspect Proof →
              </span>
            </div>
          </div>
        ))}
      </div>

      <EvidenceExplorerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        skillName={selectedSkill?.skill_name}
        evidenceItems={getMatchedEvidence(selectedSkill)}
      />
    </div>
  );
}
