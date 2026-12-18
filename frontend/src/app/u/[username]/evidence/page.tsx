'use client';

import React, { useState } from 'react';
import { usePassport } from '@/contexts/PassportContext';
import { SkeletonRow } from '@/components/ui/SkeletonCard';
import PageHeader from '@/components/ui/PageHeader';
import Drawer from '@/components/ui/Drawer';
import EmptyState from '@/components/ui/EmptyState';
import { FileSearch, Github, GraduationCap, Trophy, ExternalLink, CheckCircle2 } from 'lucide-react';
import { EvidenceItem } from '@/types';

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  'GitHub': <Github className="w-4 h-4" />,
  'Google Scholar': <GraduationCap className="w-4 h-4" />,
  'LeetCode': <Trophy className="w-4 h-4" />,
  'Hackathon': <Trophy className="w-4 h-4" />,
  'Kaggle': <Trophy className="w-4 h-4" />,
};

const PLATFORM_GROUPS = ['GitHub', 'Google Scholar', 'LeetCode', 'Kaggle', 'Hackathon', 'Other'];

function EvidenceDetailContent({ item }: { item: EvidenceItem }) {
  return (
    <div className="space-y-5">
      <div className="bg-darkCarbon border border-darkBorder rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-acidLime/15 border border-acidLime/30 flex items-center justify-center text-acidLime">
          {PLATFORM_ICONS[item.source_platform] || <FileSearch className="w-4 h-4" />}
        </div>
        <div>
          <span className="text-xs font-mono font-black text-acidLime uppercase">{item.source_platform}</span>
          <p className="text-[11px] font-mono text-gray-400 uppercase">{item.category}</p>
        </div>
        <div className="ml-auto">
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-black uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            {item.verification_status.toUpperCase()}
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-mono font-black uppercase text-gray-400 mb-1">TITLE</h3>
        <p className="text-sm font-bold text-white">{item.title}</p>
      </div>

      <div>
        <h3 className="text-xs font-mono font-black uppercase text-gray-400 mb-1">DESCRIPTION</h3>
        <p className="text-xs text-gray-300 leading-relaxed font-sans">{item.description}</p>
      </div>

      {item.evidence_metadata && Object.keys(item.evidence_metadata).length > 0 && (
        <div>
          <h3 className="text-xs font-mono font-black uppercase text-acidLime mb-3">RAW METADATA</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(item.evidence_metadata).map(([key, val]) => (
              <div key={key} className="bg-darkCarbon border border-darkBorder rounded-xl p-3">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">{key.replace(/_/g, ' ')}</span>
                <span className="text-sm font-black text-white">{String(val)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {item.verified_at && (
        <div>
          <h3 className="text-xs font-mono font-black uppercase text-gray-400 mb-1">VERIFIED ON</h3>
          <p className="text-xs font-mono text-gray-300">{new Date(item.verified_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      )}

      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon text-xs font-black uppercase tracking-wider transition mt-4"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{item.source_platform === 'upload' ? 'OPEN SHARED DOCUMENT' : 'OPEN SOURCE REPOSITORY'}</span>
        </a>
      )}
    </div>
  );
}

export default function EvidencePage() {
  const { passport, loading } = usePassport();
  const [selectedItem, setSelectedItem] = useState<EvidenceItem | null>(null);
  const [filter, setFilter] = useState('ALL');

  if (loading) {
    return (
      <div className="space-y-2">
        <PageHeader title="EVIDENCE" description="Loading..." />
        {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
      </div>
    );
  }

  if (!passport) return null;
  const all = passport.evidence_items || [];

  const platforms = ['ALL', ...Array.from(new Set(all.map(e => e.source_platform)))];
  const filtered = filter === 'ALL' ? all : all.filter(e => e.source_platform === filter);

  return (
    <div>
      <PageHeader
        title="EVIDENCE VAULT"
        badge={`${all.length} ITEMS`}
        description="Review evidence that the creator has chosen to share. A verified status appears only when a recorded source check has completed."
      />

      {/* Platform filter tabs */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        {platforms.map(p => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider transition ${filter === p ? 'bg-acidLime text-darkCarbon' : 'bg-darkCard border border-darkBorder text-gray-400 hover:text-white hover:border-acidLime'}`}
          >
            {p}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileSearch className="w-7 h-7" />}
          title="NO EVIDENCE YET"
          description="Connect platforms to automatically collect and verify evidence for your skills."
        />
      ) : (
        <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className={`flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-darkCarbon transition group ${idx < filtered.length - 1 ? 'border-b border-darkBorder' : ''}`}
            >
              <div className="w-9 h-9 rounded-xl bg-acidLime/10 border border-acidLime/20 flex items-center justify-center text-acidLime shrink-0">
                {PLATFORM_ICONS[item.source_platform] || <FileSearch className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-mono font-bold text-acidLime uppercase">{item.source_platform}</span>
                  <span className="text-[10px] font-mono text-gray-500 uppercase">{item.category}</span>
                </div>
                <p className="text-sm font-bold text-white truncate group-hover:text-acidLime transition">{item.title}</p>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-acidLime/10 text-acidLime border border-acidLime/20 font-mono font-bold hidden sm:block">
                  VERIFIED ✓
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-acidLime transition" />
              </div>
            </div>
          ))}
        </div>
      )}

      <Drawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title || ''}
        subtitle={selectedItem ? `${selectedItem.source_platform} · ${selectedItem.category}` : ''}
      >
        {selectedItem && <EvidenceDetailContent item={selectedItem} />}
      </Drawer>
    </div>
  );
}
