'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Save, Loader2 } from 'lucide-react';
import { fetchMyProfile, updateMyProfile } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyProfile()
      .then((res) => setForm(res.data || {}))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateMyProfile({
        full_name: form.full_name,
        bio: form.bio,
        country: form.country,
        location: form.location,
        college: form.college,
        degree: form.degree,
        branch: form.branch,
        grad_year: form.grad_year ? parseInt(form.grad_year) : null,
        current_role: form.current_role,
        target_role: form.target_role,
        career_goal: form.career_goal,
        experience: form.experience,
        portfolio_url: form.portfolio_url,
        contact_email: form.contact_email,
      });
      setSaved(true);
      refreshUser();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const field = (key: string, label: string, type = 'text') => (
    <div>
      <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">{label}</label>
      <input type={type} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime font-sans" />
    </div>
  );

  if (loading) return <p className="text-xs font-mono text-gray-500">Loading profile...</p>;

  return (
    <div className="space-y-6">
      <PageHeader title="MY PROFILE" description="Edit your professional identity. Changes reflect on your public passport." />
      {error && <div className="text-red-400 text-xs font-mono">{error}</div>}
      {saved && <div className="bg-acidLime/15 border border-acidLime/30 text-acidLime rounded-2xl p-3 text-xs font-mono font-bold text-center">PROFILE SAVED!</div>}

      <form onSubmit={handleSave} className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {field('full_name', 'Full Name')}
          {field('bio', 'Bio')}
          {field('country', 'Country')}
          {field('location', 'Location')}
          {field('college', 'College / University')}
          {field('degree', 'Degree')}
          {field('branch', 'Branch')}
          {field('grad_year', 'Graduation Year', 'number')}
          {field('current_role', 'Current Role')}
          {field('target_role', 'Target Role')}
          {field('career_goal', 'Career Goal')}
          {field('portfolio_url', 'Portfolio URL')}
          {field('contact_email', 'Contact Email', 'email')}
        </div>
        <div>
          <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">EXPERIENCE</label>
          <textarea rows={4} value={form.experience || ''} onChange={(e) => setForm({ ...form, experience: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving}
            className="px-6 py-3 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon font-black text-xs uppercase tracking-wider transition flex items-center gap-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>SAVE PROFILE</span>
          </button>
        </div>
      </form>
    </div>
  );
}
