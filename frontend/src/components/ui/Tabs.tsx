'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';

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
          const isActive =
            pathname === tab.href ||
            (tab.href !== '/' &&
              pathname.startsWith(tab.href + '/') &&
              !tabs.some((t) => t.href !== tab.href && pathname === t.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`
                relative flex items-center gap-2 px-5 py-3.5 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-colors duration-200
                ${isActive ? 'text-acidLime' : 'text-gray-400 hover:text-white'}
              `}
            >
              {tab.icon && <span className="w-4 h-4">{tab.icon}</span>}
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="pramaan-tab"
                  className="absolute bottom-0 left-3 right-3 h-0.5 bg-acidLime"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
