'use client';

import React from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Target, CheckCircle2, AlertCircle, PlusCircle } from 'lucide-react';

export default function SkillGapPage() {
  const currentRole = 'AI Engineer';
  const requirements = [
    { skill: 'Python & AsyncIO', status: 'verified', score: 96, req: 85, evidence: '4 Projects' },
    { skill: 'PyTorch & Transformers', status: 'verified', score: 92, req: 80, evidence: '3 Papers/Repos' },
    { skill: 'FastAPI & Vector DBs', status: 'verified', score: 94, req: 75, evidence: 'Pramaan Engine' },
    { skill: 'Distributed Training (DeepSpeed/FSDP)', status: 'gap', score: 45, req: 75, evidence: '0 Verified Items' },
    { skill: 'LLM Quantization (GGML/vLLM)', status: 'gap', score: 50, req: 70, evidence: '1 Small Script' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="SKILL GAP ANALYSIS"
        badge={`TARGET: ${currentRole.toUpperCase()}`}
        description="Pramaan compares your verified skills against industry benchmarks for your target role and highlights exact areas to improve."
      />

      <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-acidLime" />
            <div>
              <h3 className="text-base font-black text-white uppercase tracking-tight">AI ENGINEER READINESS</h3>
              <p className="text-xs text-gray-400 font-mono">82% ROLE MATCH INDEX</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-bold">
            3/5 BENCHMARKS MET
          </span>
        </div>

        <div className="w-full h-2 bg-darkBorder rounded-full overflow-hidden">
          <div className="h-full bg-acidLime rounded-full" style={{ width: '82%' }} />
        </div>
      </div>

      {/* Requirement Breakdown */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-black uppercase tracking-widest text-gray-400">BENCHMARK BREAKDOWN</h3>

        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
          {requirements.map((req, i) => (
            <div key={i} className="flex items-center justify-between p-4 border-b border-darkBorder last:border-0 gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {req.status === 'verified' ? (
                  <CheckCircle2 className="w-5 h-5 text-acidLime shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0" />
                )}
                <div>
                  <p className="text-xs font-bold text-white uppercase">{req.skill}</p>
                  <p className="text-[10px] font-mono text-gray-500">Your Score: {req.score}% · Target: {req.req}% · {req.evidence}</p>
                </div>
              </div>

              {req.status === 'gap' ? (
                <button className="flex items-center gap-1 text-xs font-bold text-acidLime hover:underline uppercase shrink-0 font-mono">
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>ADD EVIDENCE</span>
                </button>
              ) : (
                <span className="text-[10px] font-mono text-acidLime uppercase font-bold shrink-0">MET ✓</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
