'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Link2, FileUp, Target, ArrowRight, Bell, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { fetchDashboardOverview } from '@/lib/api';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import CountUp from '@/components/motion/CountUp';
import SpotlightCard from '@/components/motion/SpotlightCard';
import { motion } from 'motion/react';

export default function DashboardOverviewPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { window.location.href = '/login'; return; }
    fetchDashboardOverview()
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (loading || authLoading) {
    return <div className="space-y-4"><SkeletonCard rows={4} /><SkeletonCard rows={3} /></div>;
  }

  if (error) {
    return <div className="text-red-400 font-mono text-sm">{error}</div>;
  }

  const profile = data?.user || user;
  const QUICK_ACTIONS = [
    { label: 'UPLOAD EVIDENCE', href: '/dashboard/evidence', icon: <FileUp className="w-5 h-5" /> },
    { label: 'CONNECT PLATFORM', href: '/dashboard/accounts', icon: <Link2 className="w-5 h-5" /> },
    { label: 'EDIT PROFILE', href: '/dashboard/profile', icon: <User className="w-5 h-5" /> },
    { label: 'VIEW PASSPORT', href: `/u/${profile?.username}`, icon: <ShieldCheck className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-mono text-gray-400 uppercase tracking-widest mb-1">WELCOME BACK</p>
        <h1 className="text-3xl font-black uppercase text-white tracking-tight">{profile?.full_name}</h1>
        <p className="text-xs text-gray-400 mt-1">Here&apos;s what matters for your Pramaan identity today.</p>
      </div>

      <div className="bg-darkCard border-2 border-acidLime/40 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-acidLime/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div>
            <p className="text-[10px] font-mono font-black uppercase tracking-widest text-acidLime mb-1">TODAY&apos;S REPUTATION INDEX</p>
            <div className="flex items-end gap-3">
              <CountUp value={data?.reputation_score || 0} className="text-6xl font-black text-acidLime text-glow-lime" />
              <span className="text-sm font-mono text-gray-400 mb-2">/ 1000</span>
            </div>
          </div>
          <Link href={`/u/${profile?.username}`} className="text-xs font-black text-acidLime hover:underline uppercase flex items-center gap-1">
            VIEW PUBLIC PASSPORT <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {data?.ai_insights?.length > 0 && (
        <div>
          <h2 className="text-xs font-mono font-black uppercase tracking-widest text-acidLime mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> AI INSIGHTS
          </h2>
          <div className="space-y-2">
            {data.ai_insights.map((insight: any, i: number) => (
              <div key={i} className="bg-darkCard border border-darkBorder rounded-xl p-4 text-xs text-gray-300">{insight.message}</div>
            ))}
          </div>
        </div>
      )}

      {data?.recent_evidence?.length > 0 && (
        <div>
          <h2 className="text-xs font-mono font-black uppercase tracking-widest text-gray-400 mb-3">RECENT UPLOADS</h2>
          <div className="bg-darkCard border border-darkBorder rounded-2xl divide-y divide-darkBorder">
            {data.recent_evidence.map((e: any) => (
              <div key={e.id} className="p-4 flex justify-between items-center">
                <span className="text-xs font-bold text-white">{e.title}</span>
                <span className="text-[10px] font-mono text-acidLime uppercase">{e.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data?.notifications?.length > 0 && (
        <div>
          <h2 className="text-xs font-mono font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
            <Bell className="w-4 h-4" /> NOTIFICATIONS
          </h2>
          <div className="space-y-2">
            {data.notifications.map((n: any) => (
              <Link key={n.id} href={n.link || '#'} className="block bg-darkCard border border-darkBorder rounded-xl p-4 hover:border-acidLime transition">
                <p className="text-xs font-bold text-white">{n.title}</p>
                <p className="text-[11px] text-gray-400">{n.message}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xs font-mono font-black uppercase tracking-widest text-acidLime mb-4">QUICK ACTIONS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <SpotlightCard key={action.href} className="rounded-2xl">
              <Link href={action.href} className="p-5 flex items-center gap-4 group">
                <motion.div whileHover={{ scale: 1.06 }} className="w-10 h-10 rounded-xl bg-acidLime/10 border border-acidLime/20 flex items-center justify-center text-acidLime group-hover:bg-acidLime group-hover:text-darkCarbon transition-all">
                  {action.icon}
                </motion.div>
                <p className="text-xs font-black text-white uppercase group-hover:text-acidLime transition">{action.label}</p>
              </Link>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
