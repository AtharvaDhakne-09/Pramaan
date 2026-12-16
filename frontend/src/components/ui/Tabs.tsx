'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface TabItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
}

export default function Tabs({ tabs }: TabsProps) {
  const pathname = usePathname();

  return (
    <div className="border-b border-darkBorder overflow-x-auto scrollbar-none">
      <nav className="flex gap-0 min-w-max">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href + '/') && !tabs.some(t => t.href !== tab.href && pathname === t.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`
                flex items-center gap-2 px-5 py-3.5 text-xs font-black uppercase tracking-wider border-b-2 whitespace-nowrap transition-all duration-200
                ${isActive
                  ? 'border-acidLime text-acidLime'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-darkBorderLight'
                }
              `}
            >
              {tab.icon && <span className="w-4 h-4">{tab.icon}</span>}
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
