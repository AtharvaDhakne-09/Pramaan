'use client';

import React, { useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Download, FileSpreadsheet } from 'lucide-react';
import { fetchRecruiterReports } from '@/lib/api';

type Report = { id: number; title: string; candidate_count: number; created_at?: string; report_data?: Record<string, unknown> };

function downloadReport(report: Report) {
  const candidates = Array.isArray(report.report_data?.candidates) ? report.report_data.candidates as Record<string, unknown>[] : [];
  const rows = [
    ['Username', 'Name', 'Reputation score', 'Trust score'],
    ...candidates.map((candidate) => [candidate.username, candidate.full_name, candidate.reputation_score, candidate.trust_score]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'pramaan-report'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function RecruiterReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecruiterReports()
      .then((response) => setReports(Array.isArray(response.data) ? response.data as Report[] : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="EVALUATION REPORTS" description="Evidence-backed candidate reports generated from your comparisons." />
      {loading ? <p className="text-xs font-mono text-gray-500">Loading reports…</p> : reports.length === 0 ? (
        <p className="text-xs font-mono text-gray-400">No reports yet. Generate one from a candidate comparison.</p>
      ) : <div className="space-y-3">{reports.map((report) => (
        <div key={report.id} className="bg-darkCard border-2 border-darkBorder rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3"><FileSpreadsheet className="w-5 h-5 text-acidLime" /><div>
            <h3 className="text-sm font-black text-white uppercase">{report.title}</h3>
            <p className="text-[11px] font-mono text-gray-500">{report.candidate_count} candidates · {report.created_at ? new Date(report.created_at).toLocaleDateString() : 'Generated'}</p>
          </div></div>
          <button onClick={() => downloadReport(report)} className="flex items-center gap-2 px-4 py-2 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase"><Download className="w-3.5 h-3.5" /> Export CSV</button>
        </div>
      ))}</div>}
    </div>
  );
}
