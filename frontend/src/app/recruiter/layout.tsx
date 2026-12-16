'use client';

import React from 'react';
import Tabs, { TabItem } from '@/components/ui/Tabs';
import { Search, GitCompare, Bookmark, FileSpreadsheet } from 'lucide-react';

const recruiterTabs: TabItem[] = [
  { label: 'Candidate Search',  href: '/recruiter',         icon: <Search size={14} /> },
  { label: 'Compare',           href: '/recruiter/compare', icon: <GitCompare size={14} /> },
  { label: 'Saved Candidates',  href: '/recruiter/saved',   icon: <Bookmark size={14} /> },
  { label: 'Reports',           href: '/recruiter/reports', icon: <FileSpreadsheet size={14} /> },
];

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-darkCard border-b-2 border-darkBorder py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-acidLime">RECRUITER INTELLIGENCE HUB</span>
            <h1 className="text-3xl font-black uppercase text-white tracking-tight">EVIDENCE-BASED TALENT EVALUATION</h1>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="sticky top-20 z-30 bg-darkCarbon/95 backdrop-blur-xl border-b border-darkBorder">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs tabs={recruiterTabs} />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </div>
    </div>
  );
}
