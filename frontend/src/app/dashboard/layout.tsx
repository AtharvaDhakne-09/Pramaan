'use client';

import React from 'react';
import SideNav, { SideNavItem } from '@/components/ui/SideNav';
import { LayoutDashboard, Link2, FileUp, Settings, User, Sparkles, Network } from 'lucide-react';

const dashboardNavItems: SideNavItem[] = [
  { label: 'Overview',           href: '/dashboard',               icon: <LayoutDashboard size={15} /> },
  { label: 'My Profile',         href: '/dashboard/profile',       icon: <User size={15} /> },
  { label: 'Connected Accounts', href: '/dashboard/accounts',      icon: <Link2 size={15} /> },
  { label: 'Upload Center',      href: '/dashboard/evidence',      icon: <FileUp size={15} /> },
  { label: 'Analysis & insights', href: '/dashboard/insights',      icon: <Sparkles size={15} /> },
  { label: 'Skill intelligence', href: '/dashboard/skill-gap',      icon: <Network size={15} /> },
  { label: 'Settings',           href: '/dashboard/settings',      icon: <Settings size={15} /> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-72px)] flex-col md:flex-row">
      <SideNav items={dashboardNavItems} title="CREATOR PORTAL" />
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
