'use client';

import { cn } from '@/lib/cn';

export default function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  const row = [...items, ...items];

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-darkBg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-darkBg to-transparent" />
      <div className="flex w-max animate-marquee gap-3 py-2 motion-reduce:animate-none">
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="rounded-full border border-darkBorder bg-darkCard px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
