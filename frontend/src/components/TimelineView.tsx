'use client';

import React from 'react';
import { TimelineEvent } from '@/types';
import { Award, BookOpen, GitBranch, Terminal, ShieldCheck } from 'lucide-react';

interface TimelineViewProps {
  timeline: TimelineEvent[];
}

export default function TimelineView({ timeline }: TimelineViewProps) {
  const getCategoryIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'research': return <BookOpen className="w-4 h-4 text-purple-400" />;
      case 'hackathon': return <Award className="w-4 h-4 text-amber-400" />;
      case 'opensource': return <GitBranch className="w-4 h-4 text-brand-400" />;
      default: return <Terminal className="w-4 h-4 text-emeraldGlow" />;
    }
  };

  return (
    <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 shadow-xl">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emeraldGlow" />
        <span>Verified Professional Journey</span>
      </h2>

      <div className="relative pl-6 border-l-2 border-darkBorder space-y-8">
        {timeline.map((event) => (
          <div key={event.id} className="relative group">
            
            {/* Timeline Dot */}
            <div className="absolute -left-[31px] top-1.5 w-6 h-6 rounded-full bg-darkBg border-2 border-brand-500 flex items-center justify-center group-hover:border-emeraldGlow transition">
              {getCategoryIcon(event.category)}
            </div>

            {/* Milestone Card */}
            <div className="bg-darkBg border border-darkBorder/80 rounded-xl p-4 hover:border-brand-500/50 transition">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-mono text-brand-400 font-semibold">{event.date_str}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-darkCard text-gray-300 font-semibold border border-darkBorder">
                  Impact Score: {event.impact_score}/100
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{event.title}</h3>
              {event.description && (
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">{event.description}</p>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
