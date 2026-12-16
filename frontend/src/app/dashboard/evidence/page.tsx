'use client';

import React, { useState, useEffect, useRef } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import { Upload, CheckCircle2, ShieldCheck, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { fetchMyEvidence, uploadEvidenceFile, deleteEvidence } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import EmptyState from '@/components/ui/EmptyState';

export default function EvidenceUploadPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('certificate');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    fetchMyEvidence()
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (user) load(); }, [user]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) { setError('Please select a file.'); return; }

    setUploading(true);
    setError('');
    setProgress(10);

    const form = new FormData();
    form.append('file', file);
    form.append('title', title || file.name);
    form.append('description', description);
    form.append('category', category);

    try {
      setProgress(50);
      await uploadEvidenceFile(form);
      setProgress(100);
      setSuccess('Evidence uploaded! Processing in background.');
      setTitle('');
      setDescription('');
      if (fileRef.current) fileRef.current.value = '';
      load();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this evidence? You can restore within 30 days.')) return;
    await deleteEvidence(id);
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="UPLOAD CENTER" description="Upload certificates, research papers, project files, and proof documents." />

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl p-3 text-xs flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4" />{error}
        </div>
      )}
      {success && (
        <div className="bg-acidLime/15 border border-acidLime/40 text-acidLime rounded-xl p-3 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 className="w-4 h-4" />{success}
        </div>
      )}

      <form onSubmit={handleUpload} className="bg-darkCard border-2 border-darkBorder rounded-3xl p-6 space-y-4">
        <div>
          <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">TITLE</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="AWS Solutions Architect Certificate"
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime" />
        </div>
        <div>
          <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">CATEGORY</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime">
            <option value="certificate">Certificate</option>
            <option value="paper">Research Paper</option>
            <option value="project">Project</option>
            <option value="hackathon">Hackathon</option>
            <option value="upload">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-mono font-bold text-gray-300 uppercase mb-1">DESCRIPTION</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
            className="w-full px-4 py-3 rounded-2xl bg-darkCarbon border-2 border-darkBorder text-xs text-white focus:outline-none focus:border-acidLime" />
        </div>
        <div>
          <label className="block text-[11px] font-mono font-bold text-acidLime uppercase mb-1">FILE (PDF, ZIP, IMAGE, DOCX, PPT)</label>
          <input ref={fileRef} type="file" accept=".pdf,.zip,.jpg,.jpeg,.png,.docx,.ppt,.pptx,.mp4"
            className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-acidLime file:text-darkCarbon file:font-black file:text-xs" />
        </div>
        {uploading && (
          <div className="w-full bg-darkBorder rounded-full h-2">
            <div className="bg-acidLime h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
        <button type="submit" disabled={uploading}
          className="w-full py-4 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 disabled:opacity-50">
          {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> UPLOADING...</> : <><Upload className="w-4 h-4" /> UPLOAD EVIDENCE</>}
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="text-xs font-mono font-black uppercase tracking-widest text-gray-400">EVIDENCE GALLERY</h3>
        {loading ? (
          <p className="text-xs font-mono text-gray-500">Loading...</p>
        ) : items.length === 0 ? (
          <EmptyState icon={<Upload className="w-8 h-8" />} title="No evidence yet" description="Upload your first certificate, paper, or project file." />
        ) : (
          <div className="bg-darkCard border-2 border-darkBorder rounded-2xl overflow-hidden">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border-b border-darkBorder last:border-0">
                <div>
                  <p className="text-xs font-bold text-white uppercase">{item.title}</p>
                  <p className="text-[10px] font-mono text-gray-500">{item.category} · {item.upload_state}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2.5 py-1 rounded-full border font-mono font-black uppercase flex items-center gap-1 ${item.verification_status === 'verified' ? 'bg-acidLime/15 text-acidLime border-acidLime/30' : 'bg-amber-400/10 text-amber-300 border-amber-400/30'}`}>
                    <ShieldCheck className="w-3 h-3" />{item.verification_status === 'pending_review' ? 'Review required' : item.verification_status}
                  </span>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-500 hover:text-red-400 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
