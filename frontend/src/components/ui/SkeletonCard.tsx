import React from 'react';

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div className="bg-darkCard border-2 border-darkBorder rounded-2xl p-5 animate-pulse space-y-3">
      <div className="h-3 bg-darkBorder rounded-full w-1/3" />
      <div className="h-5 bg-darkBorder rounded-full w-2/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-2.5 bg-darkBorder rounded-full" style={{ width: `${70 + (i % 3) * 10}%` }} />
      ))}
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-darkBorder animate-pulse">
      <div className="w-8 h-8 rounded-lg bg-darkBorder shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 bg-darkBorder rounded-full w-1/3" />
        <div className="h-2 bg-darkBorder rounded-full w-2/3" />
      </div>
      <div className="h-6 w-16 bg-darkBorder rounded-full" />
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="bg-darkCard border-2 border-darkBorder rounded-3xl p-8 animate-pulse">
      <div className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-2xl bg-darkBorder shrink-0" />
        <div className="space-y-3 flex-1">
          <div className="h-6 bg-darkBorder rounded-full w-1/2" />
          <div className="h-3 bg-darkBorder rounded-full w-1/4" />
          <div className="h-2 bg-darkBorder rounded-full w-3/4" />
          <div className="h-2 bg-darkBorder rounded-full w-2/3" />
        </div>
      </div>
    </div>
  );
}

export default SkeletonCard;
