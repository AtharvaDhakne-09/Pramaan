'use client';

import PageHeader from '@/components/ui/PageHeader';
import { Target } from 'lucide-react';

export default function SkillGapPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="SKILL GAP ANALYSIS"
        description="Compare demonstrated skills with role requirements once you have selected a target role and added evidence."
      />

      <section className="flex min-h-64 flex-col items-center justify-center border border-darkBorder bg-darkCard px-6 py-12 text-center">
        <div className="mb-4 grid h-12 w-12 place-items-center border border-darkBorder bg-black/20 text-gray-400">
          <Target className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">Analysis is not available yet</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
          Add evidence and choose a target role to see a comparison grounded in your work. No role match or skill scores are available right now.
        </p>
      </section>
    </div>
  );
}
