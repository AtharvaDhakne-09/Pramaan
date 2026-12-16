'use client';

import React, { useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { apiFetch } from '@/lib/auth';
import Link from 'next/link';

export default function SavedCandidatesPage() {
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: any[] }>('/recruiter/saved')
      .then((res) => setSaved(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="SAVED CANDIDATES" description="Candidates you've bookmarked for evaluation." />
      {loading ? <p className="text-xs font-mono text-gray-500">Loading...</p> : saved.length === 0 ? (
        <p className="text-xs text-gray-400 font-mono">No saved candidates yet. Search and save from the candidate search page.</p>
      ) : (
        <div className="space-y-3">
          {saved.map((c) => (
            <Link key={c.username} href={`/u/${c.username}`}
              className="block bg-darkCard border border-darkBorder hover:border-acidLime rounded-2xl p-5 transition">
              <p className="text-sm font-black text-white uppercase">{c.full_name}</p>
              <p className="text-[11px] font-mono text-gray-400">@{c.username} · Score: {c.reputation_score}</p>
              {c.notes && <p className="text-xs text-gray-500 mt-1">{c.notes}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
