'use client';

import React from 'react';
import { ReputationSnapshot } from '@/types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, ShieldCheck } from 'lucide-react';

interface GrowthGraphProps {
  snapshots: ReputationSnapshot[];
}

export default function GrowthGraph({ snapshots }: GrowthGraphProps) {
  const data = snapshots.map((s) => ({
    month: s.month_year,
    score: s.reputation_score,
    trust: s.trust_score,
    evidence: s.total_evidence_count
  }));

  return (
    <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-8 shadow-2xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-acidLime" />
            <span>REPUTATION GROWTH TIMELINE</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Historical progression reconstructed from verifiable contributions & achievements.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-acidLime bg-acidLime/15 px-4 py-1.5 rounded-full border border-acidLime/30">
          <ShieldCheck className="w-4 h-4" />
          <span>CONTINUOUS VERIFICATION ACTIVE</span>
        </div>
      </div>

      <div className="h-64 w-full mt-6">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9bcaff" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#9bcaff" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" stroke="#26354a" tick={{ fill: '#9bcaff', fontSize: 11, fontWeight: 'bold' }} />
            <YAxis domain={[400, 1000]} stroke="#26354a" tick={{ fill: '#9ca3af', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#080d17', borderColor: '#9bcaff', borderRadius: '1rem', color: '#fff' }}
              itemStyle={{ color: '#9bcaff', fontWeight: 'bold' }}
              labelStyle={{ color: '#9ca3af', fontWeight: 'bold' }}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#9bcaff"
              strokeWidth={4}
              fillOpacity={1}
              fill="url(#scoreGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
