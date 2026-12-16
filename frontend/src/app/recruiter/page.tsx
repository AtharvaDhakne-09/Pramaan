'use client';

import React, { useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import CandidateCard from '@/components/CandidateCard';
import Drawer from '@/components/ui/Drawer';
import { fetchCandidates, fetchPublicPassport } from '@/lib/api';
import { CandidateSummary, PublicPassportData } from '@/types';
import { Search, Filter, ShieldCheck, GraduationCap, Briefcase, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function CandidateSearchPage() {
  const [candidates, setCandidates] = useState<CandidateSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateSummary | null>(null);
  const [previewPassport, setPreviewPassport] = useState<PublicPassportData | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const list = await fetchCandidates({ q: searchQuery, role: roleFilter });
      setCandidates(list);
      setLoading(false);
    }
    loadData();
  }, [searchQuery, roleFilter]);

  const handleOpenPreview = async (candidate: CandidateSummary) => {
    setSelectedCandidate(candidate);
    setPreviewLoading(true);
    const data = await fetchPublicPassport(candidate.username);
    setPreviewPassport(data);
    setPreviewLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="CANDIDATE SEARCH & DISCOVERY"
        badge={`${candidates.length} DISCOVERABLE PROFILES`}
        description="Search candidate passports by skill, target role, education, or reputation score range."
      />

      {/* Filter Bar */}
      <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="SEARCH BY NAME, USERNAME, SKILL, OR COLLEGE..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white placeholder-gray-500 font-mono focus:outline-none focus:border-acidLime"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto font-mono text-xs">
          <Filter className="w-4 h-4 text-acidLime shrink-0" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime uppercase"
          >
            <option value="">ALL CAREER ROLES</option>
            <option value="AI Engineer">AI Engineer</option>
            <option value="Backend Engineer">Backend Engineer</option>
            <option value="Data Scientist">Data Scientist</option>
          </select>
        </div>
      </div>

      {/* Candidate Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs font-mono text-acidLime uppercase font-bold">
          LOADING CANDIDATE PROFILES...
        </div>
      ) : candidates.length === 0 ? (
        <div className="py-12 text-center text-xs font-mono text-gray-400 uppercase">
          NO CANDIDATES MATCHED YOUR FILTER CRITERIA.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {candidates.map((cand) => (
            <div key={cand.id} onClick={() => handleOpenPreview(cand)} className="cursor-pointer">
              <CandidateCard candidate={cand} />
            </div>
          ))}
        </div>
      )}

      {/* Quick Passport Preview Drawer */}
      <Drawer
        isOpen={!!selectedCandidate}
        onClose={() => { setSelectedCandidate(null); setPreviewPassport(null); }}
        title={selectedCandidate?.full_name || ''}
        subtitle={`@${selectedCandidate?.username} · ${selectedCandidate?.career_goal || 'Candidate Passport'}`}
      >
        {previewLoading ? (
          <div className="py-12 text-center text-xs font-mono text-acidLime uppercase">FETCHING VERIFIED PROOF...</div>
        ) : previewPassport ? (
          <div className="space-y-6">
            {/* Header info */}
            <div className="bg-darkCarbon border border-darkBorder rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-acidLime">{previewPassport.reputation_score} / 1000 INDEX</span>
                <span className="text-xs font-mono text-white font-bold">{previewPassport.trust_score}% TRUST</span>
              </div>
              <p className="text-xs text-gray-300 font-sans">{previewPassport.bio}</p>
            </div>

            {/* Top Skills */}
            <div>
              <h3 className="text-xs font-mono font-black uppercase text-acidLime mb-2">VERIFIED SKILLS ({previewPassport.verified_skills?.length})</h3>
              <div className="space-y-2">
                {previewPassport.verified_skills?.map(s => (
                  <div key={s.id} className="flex items-center justify-between bg-darkCarbon border border-darkBorder rounded-lg px-3 py-2 text-xs">
                    <span className="font-bold text-white uppercase">{s.skill_name}</span>
                    <span className="font-mono text-acidLime font-bold">{s.confidence_score}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Link to Full Passport */}
            <Link
              href={`/u/${selectedCandidate?.username}`}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon text-xs font-black uppercase tracking-wider transition"
            >
              <span>OPEN FULL PASSPORT PAGE</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
