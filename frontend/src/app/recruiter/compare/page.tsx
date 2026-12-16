'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { compareCandidates, fetchCandidates } from '@/lib/api';
import { ShieldCheck, Plus, X } from 'lucide-react';

export default function CandidateComparePage() {
  const [selected, setSelected] = useState<string[]>(['atharva']);
  const [passports, setPassports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  const runCompare = async (usernames: string[]) => {
    if (usernames.length < 2) return;
    setLoading(true);
    try {
      const res = await compareCandidates(usernames);
      setPassports(Array.isArray(res.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selected.length >= 2) runCompare(selected);
  }, []);

  const addUser = (username: string) => {
    if (selected.includes(username) || selected.length >= 5) return;
    const next = [...selected, username];
    setSelected(next);
    if (next.length >= 2) runCompare(next);
  };

  const removeUser = (username: string) => {
    const next = selected.filter((u) => u !== username);
    setSelected(next);
    if (next.length >= 2) runCompare(next);
    else setPassports([]);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="COMPARE CANDIDATES" description="Select 2–5 candidates to compare reputation, skills, and evidence." />

      <div className="flex flex-wrap gap-2 items-center">
        {selected.map((u) => (
          <span key={u} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-acidLime/15 border border-acidLime/30 text-acidLime text-xs font-mono font-black">
            @{u}
            <button onClick={() => removeUser(u)}><X className="w-3 h-3" /></button>
          </span>
        ))}
        {selected.length < 5 && (
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Add @username"
            onKeyDown={(e) => { if (e.key === 'Enter' && query.trim()) { addUser(query.trim().replace('@', '')); setQuery(''); } }}
            className="px-3 py-1.5 rounded-full bg-darkCarbon border border-darkBorder text-xs text-white font-mono w-36" />
        )}
      </div>

      {loading && <p className="text-xs font-mono text-acidLime">Comparing...</p>}

      {passports.length >= 2 && (
        <>
          <div className={`grid gap-4 grid-cols-1 md:grid-cols-${Math.min(passports.length, 3)}`} style={{ gridTemplateColumns: `repeat(${passports.length}, minmax(0, 1fr))` }}>
            {passports.map((p) => (
              <div key={p.username} className="bg-darkCard border-2 border-acidLime/30 rounded-2xl p-5 text-center">
                <h3 className="text-lg font-black text-white uppercase">{p.full_name}</h3>
                <p className="text-xs font-mono text-gray-400">@{p.username}</p>
                <p className="text-3xl font-black text-acidLime mt-2">{p.reputation_score}</p>
                <p className="text-[10px] font-mono text-gray-500">REPUTATION / 1000</p>
                <p className="text-xs text-gray-300 mt-2">{p.trust_score}% trust · {p.verified_skills?.length || 0} skills · {p.evidence_items?.length || 0} evidence</p>
              </div>
            ))}
          </div>

          <div className="bg-darkCard border border-darkBorder rounded-2xl overflow-hidden font-mono text-xs">
            <div className="grid p-4 border-b border-darkBorder font-black text-gray-400 uppercase" style={{ gridTemplateColumns: `120px repeat(${passports.length}, 1fr)` }}>
              <div>Metric</div>
              {passports.map((p) => <div key={p.username} className="text-center text-acidLime">{p.username}</div>)}
            </div>
            {['reputation_score', 'trust_score'].map((metric) => (
              <div key={metric} className="grid p-4 border-b border-darkBorder text-white" style={{ gridTemplateColumns: `120px repeat(${passports.length}, 1fr)` }}>
                <div className="uppercase text-gray-400">{metric.replace('_', ' ')}</div>
                {passports.map((p) => <div key={p.username} className="text-center font-bold">{p[metric]}{metric.includes('trust') ? '%' : ''}</div>)}
              </div>
            ))}
            <div className="grid p-4 border-b border-darkBorder text-white" style={{ gridTemplateColumns: `120px repeat(${passports.length}, 1fr)` }}>
              <div className="text-gray-400">Skills</div>
              {passports.map((p) => <div key={p.username} className="text-center">{p.verified_skills?.length || 0}</div>)}
            </div>
            <div className="grid p-4 text-white" style={{ gridTemplateColumns: `120px repeat(${passports.length}, 1fr)` }}>
              <div className="text-gray-400">Evidence</div>
              {passports.map((p) => <div key={p.username} className="text-center">{p.evidence_items?.length || 0}</div>)}
            </div>
          </div>
        </>
      )}

      {selected.length < 2 && (
        <p className="text-xs font-mono text-gray-500">Add at least 2 usernames to compare (demo: atharva + create another account).</p>
      )}
    </div>
  );
}
