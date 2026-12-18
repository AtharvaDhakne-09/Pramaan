'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';

export interface SideNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SideNavProps {
  items: SideNavItem[];
  title?: string;
}

export default function SideNav({ items, title }: SideNavProps) {
  const pathname = usePathname();

  return (
    <aside className="z-20 w-full shrink-0 border-b border-white/10 bg-[#080d17] md:sticky md:top-[72px] md:h-[calc(100svh-72px)] md:w-56 md:border-b-0 md:border-r">
      {title && <div className="hidden border-b border-white/[0.08] px-5 py-5 md:block"><span className="font-mono text-[9px] uppercase tracking-[0.19em] text-slate-500">{title}</span></div>}
      <nav aria-label={title || 'Section navigation'} className="flex gap-1 overflow-x-auto px-3 py-2 md:flex-col md:overflow-visible md:p-3">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} aria-current={isActive ? 'page' : undefined} className={`relative flex shrink-0 items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-[10px] font-medium transition-colors md:w-full md:gap-3 md:text-xs ${isActive ? 'text-sky-100' : 'text-slate-400 hover:text-white'}`}>
              {isActive && <motion.span layoutId="sidenav-active" className="absolute inset-0 border border-sky-100/20 bg-sky-100/[0.07]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className={`relative z-10 flex h-4 w-4 shrink-0 items-center justify-center ${isActive ? 'text-sky-100' : 'text-slate-500'}`}>{item.icon}</span>
              <span className="relative z-10 flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && <span className="relative z-10 grid h-4 w-4 place-items-center bg-sky-100 text-[9px] font-bold text-[#08111e]">{item.badge}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
