'use client';

import PageHeader from '@/components/ui/PageHeader';
import { Sparkles } from 'lucide-react';

export default function AIInsightsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="RECENT AI INSIGHTS"
        description="Evidence-based observations will appear here after your submitted work has been analyzed."
      />

      <section className="flex min-h-64 flex-col items-center justify-center border border-darkBorder bg-darkCard px-6 py-12 text-center">
        <div className="mb-4 grid h-12 w-12 place-items-center border border-darkBorder bg-black/20 text-gray-400">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wide text-white">No insights yet</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
          Once you add evidence and an analysis is available, its findings and supporting sources will appear here.
        </p>
      </section>
    </div>
  );
}
