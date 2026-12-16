'use client';

import React from 'react';
import { usePassport } from '@/contexts/PassportContext';
import PageHeader from '@/components/ui/PageHeader';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { TrendingUp, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function GrowthPage() {
  const { passport, loading } = usePassport();

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="GROWTH" />
        <SkeletonCard rows={5} />
        <div className="grid grid-cols-2 gap-4">
          <SkeletonCard rows={2} /><SkeletonCard rows={2} />
        </div>
      </div>
    );
  }

  if (!passport) return null;

  const snapshots = passport.snapshots || [];
  const data = snapshots.map(s => ({
    month: s.month_year,
    score: s.reputation_score,
    trust: s.trust_score,
    evidence: s.total_evidence_count,
  }));

  const latest = snapshots[snapshots.length - 1];
  const previous = snapshots[snapshots.length - 2];
  const delta = latest && previous ? latest.reputation_score - previous.reputation_score : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="REPUTATION GROWTH"
        badge="CONTINUOUS VERIFICATION"
        description="Historical reputation progression reconstructed from verified contributions and achievements."
      />

      {/* Delta Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'CURRENT SCORE', value: passport.reputation_score, suffix: '/1000' },
          { label: 'GROWTH (LAST PERIOD)', value: `+${delta}`, suffix: 'PTS' },
          { label: 'TRUST SCORE', value: `${passport.trust_score}%`, suffix: '' },
          { label: 'VELOCITY INDEX', value: passport.learning_velocity, suffix: '/10' },
        ].map((stat) => (
          <div key={stat.label} className="bg-darkCard border-2 border-darkBorder rounded-2xl p-5 text-center">
            <span className="text-2xl font-black text-acidLime block">{stat.value}</span>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">{stat.suffix} {stat.label}</span>
          </div>
        ))}
      </div>

      {/* Main Reputation Chart */}
      {data.length > 0 ? (
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-5 h-5 text-acidLime" />
            <h3 className="text-sm font-black uppercase text-white tracking-tight">REPUTATION SCORE OVER TIME</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d2ff00" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#d2ff00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#232d0c" tick={{ fill: '#d2ff00', fontSize: 10, fontWeight: 'bold' }} />
                <YAxis domain={[400, 1000]} stroke="#232d0c" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0d03', borderColor: '#d2ff00', borderRadius: '1rem', color: '#fff', fontSize: 12 }}
                  itemStyle={{ color: '#d2ff00', fontWeight: 'bold' }}
                  labelStyle={{ color: '#9ca3af', fontWeight: 'bold', fontSize: 10 }}
                />
                <Area type="monotone" dataKey="score" stroke="#d2ff00" strokeWidth={3} fillOpacity={1} fill="url(#scoreGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}

      {/* Velocity Note */}
      <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-acidLime/10 border border-acidLime/30 flex items-center justify-center text-acidLime shrink-0">
          <Zap className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-tight mb-1">LEARNING VELOCITY: {passport.learning_velocity}/10</h3>
          <p className="text-xs text-gray-400 font-sans">
            This score measures the rate at which new verified skills and evidence are being added relative to peers in the same career category. Updated every 30 days.
          </p>
        </div>
      </div>
    </div>
  );
}
