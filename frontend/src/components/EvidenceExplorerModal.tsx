'use client';

import React from 'react';
import { X, CheckCircle, ExternalLink, ShieldCheck, FileCode, Award, BookOpen, GitPullRequest } from 'lucide-react';
import { EvidenceItem } from '@/types';

interface EvidenceExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  skillName?: string;
  evidenceItems: EvidenceItem[];
}

export default function EvidenceExplorerModal({
  isOpen,
  onClose,
  skillName,
  evidenceItems
}: EvidenceExplorerModalProps) {
  if (!isOpen) return null;

  const getIcon = (category: string) => {
    switch (category) {
      case 'paper': return <BookOpen className="w-4 h-4 text-purple-400" />;
      case 'competitive': return <Award className="w-4 h-4 text-amber-400" />;
      case 'certificate': return <ShieldCheck className="w-4 h-4 text-emeraldGlow" />;
      default: return <FileCode className="w-4 h-4 text-brand-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-darkCard border border-darkBorder rounded-2xl p-6 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-darkBorder pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emeraldGlow" />
              <h3 className="text-lg font-bold text-white">
                Evidence Explorer {skillName ? `• ${skillName}` : ''}
              </h3>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Verified proof sources backing score calculations and skill declarations.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-darkBorder transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Evidence List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {evidenceItems.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No specific evidence attached.</p>
          ) : (
            evidenceItems.map((item) => (
              <div
                key={item.id}
                className="bg-darkBg border border-darkBorder/80 rounded-xl p-4 hover:border-brand-500/50 transition group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-darkCard border border-darkBorder mt-0.5">
                      {getIcon(item.category)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white group-hover:text-brand-400 transition">
                          {item.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emeraldGlow border border-emerald-500/20 font-medium">
                          {item.verification_status.toUpperCase()}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-darkBorder text-gray-300 font-mono">
                          {item.source_platform}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{item.description}</p>

                      {/* Metadata Pill Breakdown */}
                      {item.evidence_metadata && (
                        <div className="flex items-center gap-3 mt-3 text-[11px] text-gray-400 font-mono flex-wrap">
                          {item.evidence_metadata.commits && (
                            <span className="bg-darkCard px-2 py-0.5 rounded border border-darkBorder">
                              ⚡ {item.evidence_metadata.commits} Commits
                            </span>
                          )}
                          {item.evidence_metadata.stars && (
                            <span className="bg-darkCard px-2 py-0.5 rounded border border-darkBorder">
                              ⭐ {item.evidence_metadata.stars} Stars
                            </span>
                          )}
                          {item.evidence_metadata.citations && (
                            <span className="bg-darkCard px-2 py-0.5 rounded border border-darkBorder">
                              📚 {item.evidence_metadata.citations} Citations
                            </span>
                          )}
                          {item.evidence_metadata.rating && (
                            <span className="bg-darkCard px-2 py-0.5 rounded border border-darkBorder">
                              🏆 {item.evidence_metadata.rating} Rating
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-darkCard border border-darkBorder text-gray-400 hover:text-white hover:border-brand-500 transition"
                      title="Inspect Raw Proof URL"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-darkBorder pt-3 flex items-center justify-between text-xs text-gray-500">
          <span>Verification Protocol: Automated OAuth Cryptographic Audit</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-darkBorder hover:bg-gray-700 text-white font-medium transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
