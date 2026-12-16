'use client';

import React, { useState } from 'react';
import { usePassport } from '@/contexts/PassportContext';
import PageHeader from '@/components/ui/PageHeader';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import EmptyState from '@/components/ui/EmptyState';
import { Clock3, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  Research:   'bg-purple-500/20 text-purple-300 border-purple-500/40',
  Hackathon:  'bg-acidLime/15 text-acidLime border-acidLime/40',
  OpenSource: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  Job:        'bg-blue-500/20 text-blue-300 border-blue-500/40',
  Education:  'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Certificate:'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
};

const ALL_CATEGORIES = ['ALL', 'Research', 'Hackathon', 'OpenSource', 'Job', 'Education', 'Certificate'];

export default function TimelinePage() {
  const { passport, loading } = usePassport();
  const [filter, setFilter] = useState('ALL');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggle = (id: number) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="TIMELINE" />
        {[1, 2, 3].map(i => <SkeletonCard key={i} rows={2} />)}
      </div>
    );
  }

  if (!passport) return null;
  const events = passport.timeline || [];
  const filtered = filter === 'ALL' ? events : events.filter(e => e.category === filter);

  return (
    <div>
      <PageHeader
        title="PROFESSIONAL JOURNEY"
        badge={`${events.length} EVENTS`}
        description="A verified chronological record of career milestones, achievements, and contributions."
      />

      {/* Category filter */}
      <div className="flex items-center gap-2 flex-wrap mb-8">
        {ALL_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider transition ${filter === cat ? 'bg-acidLime text-darkCarbon' : 'bg-darkCard border border-darkBorder text-gray-400 hover:text-white hover:border-acidLime'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Clock3 className="w-7 h-7" />}
          title="NO EVENTS"
          description="No timeline events match the selected filter."
        />
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-darkBorder" />

          <div className="space-y-4 pl-14">
            {filtered.map((event) => {
              const isExpanded = expanded.has(event.id);
              const catColor = CATEGORY_COLORS[event.category] || 'bg-gray-500/20 text-gray-300 border-gray-500/40';
              return (
                <div key={event.id} className="relative">
                  {/* Timeline dot */}
                  <div className="absolute -left-[3.35rem] top-4 w-4 h-4 rounded-full bg-acidLime border-4 border-darkCarbon shadow-lg shadow-acidLime/30" />

                  <div
                    className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-2xl p-5 cursor-pointer transition-all duration-200 group"
                    onClick={() => toggle(event.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold text-gray-400">{event.date_str}</span>
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold border ${catColor}`}>
                            {event.category.toUpperCase()}
                          </span>
                          {event.impact_score >= 90 && (
                            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-bold">
                              HIGH IMPACT {event.impact_score}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight group-hover:text-acidLime transition">{event.title}</h3>
                      </div>
                      <span className="text-gray-500 shrink-0 pt-0.5">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-darkBorder space-y-2">
                        <p className="text-xs text-gray-300 leading-relaxed font-sans">{event.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-gray-500">Impact Score: <span className="text-acidLime font-black">{event.impact_score}/100</span></span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
