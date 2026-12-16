'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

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
    <aside className="w-56 shrink-0 border-r border-darkBorder bg-darkCarbon min-h-full hidden md:flex flex-col">
      {title && (
        <div className="px-4 py-4 border-b border-darkBorder">
          <span className="text-[10px] font-mono font-black uppercase tracking-widest text-gray-500">{title}</span>
        </div>
      )}
      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-150
                ${isActive
                  ? 'bg-acidLime/15 text-acidLime border border-acidLime/30'
                  : 'text-gray-400 hover:text-white hover:bg-darkCard border border-transparent'
                }
              `}
            >
              <span className={`w-4 h-4 shrink-0 ${isActive ? 'text-acidLime' : 'text-gray-500'}`}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-acidLime text-darkCarbon text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
