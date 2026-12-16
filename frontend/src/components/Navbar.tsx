'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Search, User, Briefcase, LogIn, UserPlus, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const [searchUsername, setSearchUsername] = useState('');
  const router = useRouter();
  const { user, logout, loading } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchUsername.trim()) return;
    router.push(`/u/${searchUsername.trim().replace('@', '')}`);
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-2xl bg-darkCarbon/90 border-b border-darkBorder">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl bg-acidLime flex items-center justify-center text-darkCarbon font-black text-xl shadow-lg group-hover:scale-105 transition-transform">P</div>
          <div>
            <span className="font-black text-2xl tracking-tighter uppercase text-white group-hover:text-acidLime transition">PRAMAAN</span>
            <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 -mt-1 hidden sm:block">DON&apos;T CLAIM. PROVE.</p>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xs relative hidden md:block">
          <Search className="w-4 h-4 text-acidLime absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="SEARCH @USERNAME..." value={searchUsername} onChange={(e) => setSearchUsername(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-full bg-darkCard border border-darkBorder text-xs text-white placeholder-gray-500 focus:outline-none focus:border-acidLime font-mono" />
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          {!loading && user ? (
            <>
              <Link href={user.role === 'recruiter' ? '/recruiter' : '/dashboard'}
                className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase text-gray-300 hover:text-white hover:bg-darkCard border border-transparent hover:border-darkBorder transition">
                <User className="w-3.5 h-3.5 text-acidLime" />
                <span>{user.full_name.split(' ')[0]}</span>
              </Link>
              <Link href={`/u/${user.username}`} className="hidden sm:flex text-xs font-mono text-acidLime hover:underline">@{user.username}</Link>
              <button onClick={() => logout()} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-darkCard border border-darkBorder hover:border-red-400 text-gray-200 hover:text-red-400 font-bold text-xs uppercase transition">
                <LogOut className="w-3.5 h-3.5" /><span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/dashboard" className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase text-gray-300 hover:text-white hover:bg-darkCard transition">
                <User className="w-3.5 h-3.5 text-acidLime" /><span>Creator</span>
              </Link>
              <Link href="/recruiter" className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase text-gray-300 hover:text-white hover:bg-darkCard transition">
                <Briefcase className="w-3.5 h-3.5 text-acidLime" /><span>Recruiter</span>
              </Link>
              <Link href="/login" className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-darkCard border border-darkBorder hover:border-acidLime text-gray-200 font-bold text-xs uppercase transition">
                <LogIn className="w-3.5 h-3.5 text-acidLime" /><span>Log In</span>
              </Link>
              <Link href="/register" className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon font-black text-xs uppercase shadow-lg transition">
                <UserPlus className="w-3.5 h-3.5 stroke-[3]" /><span>Register</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
