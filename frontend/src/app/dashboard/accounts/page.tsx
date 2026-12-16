'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { CheckCircle2, AlertCircle, RefreshCw, Loader2, Github } from 'lucide-react';
import { fetchConnectedAccounts, connectPlatform } from '@/lib/api';
import { API_BASE } from '@/lib/auth';

function AccountsContent() {
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [handles, setHandles] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();

  const load = () => {
    fetchConnectedAccounts()
      .then((res) => setPlatforms(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const connected = searchParams.get('connected');
    if (connected) {
      setBanner(`${connected} account connected and synced. Evidence imported from your profile.`);
      load();
      router.replace('/dashboard/accounts', { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

  const handleConnect = async (platform: string) => {
    const handle = handles[platform];
    if (!handle?.trim()) return;
    setConnecting(platform);
    try {
      await connectPlatform(platform, handle.trim());
      load();
    } finally {
      setConnecting(null);
    }
  };

  const startGitHubOAuth = () => {
    const token = localStorage.getItem('pramaan_access_token');
    if (!token) return;
    window.location.assign(`${API_BASE}/auth/oauth/github/connect?access_token=${encodeURIComponent(token)}`);
  };

  if (loading) return <p className="text-xs font-mono text-gray-500">Loading platforms...</p>;

  return (
    <div className="space-y-6">
      <PageHeader title="CONNECTED PLATFORMS" description="Connect professional platforms to automatically sync evidence." />

      {banner && (
        <div className="bg-acidLime/10 border border-acidLime/40 text-acidLime rounded-xl p-3 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 className="w-4 h-4 shrink-0" /><span>{banner}</span>
        </div>
      )}

      <div className="space-y-3">
        {platforms.map((p) => {
          const isGithub = p.platform === 'github';
          return (
            <div key={p.platform} className={`border-2 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all ${p.is_connected ? 'border-acidLime/40 bg-acidLime/10' : 'border-darkBorder bg-darkCard'}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  {isGithub && <Github className="w-4 h-4 text-acidLime" />}
                  <span className="text-sm font-black text-white uppercase">{p.platform}</span>
                  {p.is_connected ? <CheckCircle2 className="w-4 h-4 text-acidLime" /> : <AlertCircle className="w-4 h-4 text-gray-500" />}
                </div>
                <p className="text-[11px] font-mono text-gray-400">
                  {p.is_connected
                    ? `@${p.handle} · ${p.sync_status}${p.metrics?.repos_synced ? ` · ${p.metrics.repos_synced} repos synced` : ''}${p.last_synced_at ? ` · ${new Date(p.last_synced_at).toLocaleDateString()}` : ''}`
                    : isGithub
                      ? 'Sign in with GitHub to verify your profile and sync repositories'
                      : 'Not connected'}
                </p>
              </div>
              {!p.is_connected ? (
                isGithub ? (
                  <button onClick={startGitHubOAuth}
                    className="px-4 py-2 rounded-full bg-acidLime text-darkCarbon text-xs font-black uppercase flex items-center gap-1.5 hover:bg-acidLimeHover transition">
                    <Github className="w-3.5 h-3.5" /> CONNECT WITH GITHUB
                  </button>
                ) : (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <input placeholder={`@${p.platform}_handle`} value={handles[p.platform] || ''}
                      onChange={(e) => setHandles({ ...handles, [p.platform]: e.target.value })}
                      className="flex-1 sm:w-40 px-3 py-2 rounded-xl bg-darkCarbon border border-darkBorder text-xs text-white font-mono" />
                    <button onClick={() => handleConnect(p.platform)} disabled={connecting === p.platform}
                      className="px-4 py-2 rounded-full bg-acidLime text-darkCarbon text-xs font-black uppercase disabled:opacity-50 flex items-center gap-1">
                      {connecting === p.platform ? <Loader2 className="w-3 h-3 animate-spin" /> : null} CONNECT
                    </button>
                  </div>
                )
              ) : (
                <button onClick={isGithub ? startGitHubOAuth : () => handleConnect(p.platform)} disabled={connecting === p.platform}
                  className="px-4 py-2 rounded-full bg-darkCard border border-darkBorder text-gray-300 text-xs font-black uppercase flex items-center gap-1.5 hover:border-acidLime">
                  <RefreshCw className="w-3 h-3" /> {isGithub ? 'RESYNC' : 'RESYNC'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AccountsPage() {
  return (
    <Suspense fallback={<p className="text-xs font-mono text-gray-500">Loading platforms...</p>}>
      <AccountsContent />
    </Suspense>
  );
}
