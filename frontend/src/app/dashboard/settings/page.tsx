'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Save, Shield, Bell } from 'lucide-react';
import { fetchMyProfile } from '@/lib/api';
import { apiFetch } from '@/lib/auth';

export default function SettingsPage() {
  const [privacy, setPrivacy] = useState<Record<string, any>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchMyProfile().then((res) => setPrivacy((res.data as Record<string, any>)?.privacy || {}));
  }, []);

  const savePrivacy = async () => {
    await apiFetch('/profile/me/privacy', { method: 'PUT', body: JSON.stringify(privacy) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="SETTINGS" description="Privacy, security, and notification preferences." />
      {saved && <div className="bg-acidLime/15 text-acidLime rounded-xl p-3 text-xs font-mono text-center">SETTINGS SAVED</div>}

      <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6 space-y-4">
        <h2 className="text-xs font-mono font-black text-acidLime uppercase flex items-center gap-2"><Shield className="w-4 h-4" /> PRIVACY</h2>
        <div>
          <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1">Passport Visibility</label>
          <select value={privacy.passport_visibility || 'public'} onChange={(e) => setPrivacy({ ...privacy, passport_visibility: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border border-darkBorder text-xs text-white">
            <option value="public">Public</option>
            <option value="recruiters_only">Recruiters Only</option>
            <option value="private">Private</option>
          </select>
        </div>
        {[
          { key: 'hidden_evidence', label: 'Hide evidence from public passport' },
          { key: 'hidden_contact', label: 'Hide contact information' },
          { key: 'show_recruiter_views', label: 'Notify when recruiters view passport' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center justify-between text-xs text-gray-300">
            <span>{label}</span>
            <input type="checkbox" checked={privacy[key] || false} onChange={(e) => setPrivacy({ ...privacy, [key]: e.target.checked })} className="accent-acidLime" />
          </label>
        ))}
        <button onClick={savePrivacy} className="px-6 py-3 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase flex items-center gap-2">
          <Save className="w-4 h-4" /> SAVE PRIVACY
        </button>
      </div>
    </div>
  );
}
