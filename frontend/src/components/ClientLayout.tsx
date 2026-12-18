'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatWidget from '@/components/ChatWidget';
import Grain from '@/components/effects/Grain';
import { cn } from '@/lib/cn';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fullBleed =
    pathname === '/' ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/recruiter') ||
    pathname.startsWith('/u/');

  return (
    <AuthProvider>
      <Grain />
      <Navbar />
      <main className={cn('flex-1 w-full', !fullBleed && 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8')}>
        {children}
      </main>
      <Footer />
      <ChatWidget />
    </AuthProvider>
  );
}
