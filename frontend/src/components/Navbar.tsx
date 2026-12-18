'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Briefcase, Menu, Search, Shield, UserRound, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const landingLinks = [
  { href: '#story', label: 'Product' },
  { href: '#how', label: 'How it works' },
  { href: '#graph', label: 'Evidence map' },
  { href: '#passport', label: 'Passport' },
  { href: '#recruiters', label: 'For recruiters' },
];

export default function Navbar() {
  const [searchUsername, setSearchUsername] = useState('');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const isLanding = pathname === '/';

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!searchUsername.trim()) return;
    router.push(`/u/${searchUsername.trim().replace('@', '')}`);
    setOpen(false);
  };

  const closeMenu = () => setOpen(false);

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors duration-300 ${scrolled ? 'border-white/10 bg-[#080d17]/90 shadow-[0_12px_50px_rgba(0,0,0,.28)] backdrop-blur-2xl' : 'border-white/[0.06] bg-[#080d17]/70 backdrop-blur-xl'}`}>
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <Link href="/" onClick={closeMenu} className="group flex shrink-0 items-center gap-3">
          <span className="grid h-9 w-9 place-items-center border border-sky-100/25 bg-sky-100/[0.08] text-sky-100 transition group-hover:bg-sky-100/15"><Shield className="h-4 w-4" strokeWidth={1.6} /></span>
          <span><span className="block text-[13px] font-bold uppercase tracking-[0.17em] text-white">Pramaan</span><span className="mt-0.5 hidden font-mono text-[8px] uppercase tracking-[0.17em] text-slate-500 sm:block">Don&apos;t claim. Prove.</span></span>
        </Link>

        {isLanding ? (
          <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
            {landingLinks.map((link) => <a key={link.href} href={link.href} className="px-3 py-2 text-[10px] font-medium text-slate-300 transition hover:text-sky-100">{link.label}</a>)}
          </nav>
        ) : (
          <form onSubmit={handleSearch} className="relative hidden max-w-xs flex-1 md:block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-200" />
            <input type="text" aria-label="Search public passport by username" placeholder="Search a public passport" value={searchUsername} onChange={(event) => setSearchUsername(event.target.value)} className="w-full border border-white/10 bg-white/[0.035] py-2 pl-10 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-sky-200/50 focus:outline-none" />
          </form>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          {loading ? null : user ? (
            <>
              <Link href={user.role === 'recruiter' ? '/recruiter' : '/dashboard'} className="hidden items-center gap-2 px-2 py-2 text-[10px] font-medium text-slate-300 transition hover:text-white sm:flex"><UserRound className="h-3.5 w-3.5 text-sky-200" /><span>{user.full_name.split(' ')[0]}</span></Link>
              <Link href={`/u/${user.username}`} className="hidden font-mono text-[9px] text-sky-200 hover:text-white lg:block">@{user.username}</Link>
              <button onClick={() => logout()} className="border border-white/15 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-200 transition hover:border-sky-100/40 hover:text-white">Sign out</button>
            </>
          ) : isLanding ? (
            <>
              <Link href="/login" className="hidden px-3 py-2 text-[10px] font-medium text-slate-300 transition hover:text-white sm:block">Log in</Link>
              <Link href="/register" className="group inline-flex items-center gap-2 bg-[#dcecff] px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.13em] text-[#08111e] transition hover:bg-white">Get started <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" /></Link>
            </>
          ) : (
            <>
              <Link href="/recruiter" className="hidden items-center gap-2 px-3 py-2 text-[9px] font-medium uppercase tracking-[0.1em] text-slate-300 transition hover:text-white lg:flex"><Briefcase className="h-3.5 w-3.5 text-sky-200" /> Recruiters</Link>
              <Link href="/login" className="hidden px-3 py-2 text-[9px] font-medium uppercase tracking-[0.1em] text-slate-300 transition hover:text-white sm:block">Log in</Link>
              <Link href="/register" className="bg-[#dcecff] px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.13em] text-[#08111e] transition hover:bg-white">Get started</Link>
            </>
          )}
          <button type="button" className="grid h-9 w-9 place-items-center border border-white/15 text-slate-200 transition hover:border-sky-100/40 hover:text-white xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/10 bg-[#080d17] xl:hidden">
            <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
              {isLanding ? landingLinks.map((link, index) => <motion.a key={link.href} href={link.href} onClick={closeMenu} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.035 }} className="flex items-center justify-between border-b border-white/[0.08] py-3.5 text-sm text-slate-200"><span>{link.label}</span><ArrowRight className="h-3.5 w-3.5 text-sky-200" /></motion.a>) : (
                <>
                  <form onSubmit={handleSearch} className="mb-4 flex items-center border-b border-white/20 pb-2"><Search className="mr-3 h-4 w-4 text-sky-200" /><input value={searchUsername} onChange={(event) => setSearchUsername(event.target.value)} placeholder="Find a public passport" className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none" /></form>
                  <Link href="/dashboard" onClick={closeMenu} className="block border-b border-white/[0.08] py-3.5 text-sm text-slate-200">Creator portal</Link>
                  <Link href="/recruiter" onClick={closeMenu} className="block border-b border-white/[0.08] py-3.5 text-sm text-slate-200">Recruiter search</Link>
                  <Link href="/login" onClick={closeMenu} className="block py-3.5 text-sm text-slate-200">Log in</Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
