'use client';

import React, { useEffect, useState } from 'react';
import { X, ZoomIn, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '@/lib/auth';

interface MediaViewerProps {
  evidenceId: number;
  title: string;
  mimeType?: string;
  onClose: () => void;
}

export default function MediaViewer({ evidenceId, title, mimeType, onClose }: MediaViewerProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: { url: string } }>(`/evidence/${evidenceId}/preview-url`)
      .then((res) => setUrl(res.data.url))
      .finally(() => setLoading(false));
  }, [evidenceId]);

  const isImage = mimeType?.startsWith('image/');
  const isPdf = mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-darkBorder">
        <h2 className="text-sm font-black text-white uppercase truncate">{title}</h2>
        <div className="flex items-center gap-2">
          {url && (
            <a href={url} download target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-acidLime">
              <Download className="w-5 h-5" />
            </a>
          )}
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        {loading && <p className="text-xs font-mono text-gray-500">Loading preview...</p>}
        {!loading && url && isImage && <img src={url} alt={title} className="max-w-full max-h-full object-contain rounded-lg" />}
        {!loading && url && isPdf && <iframe src={url} className="w-full h-full min-h-[70vh] rounded-lg border border-darkBorder" title={title} />}
        {!loading && url && !isImage && !isPdf && (
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-4">Preview not available for this file type.</p>
            <a href={url} target="_blank" rel="noopener noreferrer" className="px-6 py-3 rounded-full bg-acidLime text-darkCarbon font-black text-xs uppercase">Download File</a>
          </div>
        )}
      </div>
    </div>
  );
}
