import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-darkCard/80 border-t border-darkBorder py-12 mt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-acidLime text-darkCarbon font-black flex items-center justify-center text-lg shrink-0">
            P
          </div>
          <div>
            <span className="font-black text-white uppercase tracking-wider text-base">Pramaan (प्रमाण)</span>
            <p className="text-xs text-acidLime font-mono uppercase font-bold mt-1">Don&apos;t claim your skills. Prove them.</p>
            <p className="text-xs text-gray-500 mt-3 max-w-sm leading-relaxed">
              Evidence-based professional reputation. Scores stay deterministic. Evidence stays inspectable.
            </p>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-gray-500 mb-3">Product</p>
          <div className="flex flex-col gap-2 text-xs font-bold uppercase text-gray-300">
            <Link href="/dashboard" className="hover:text-acidLime transition">Creator dashboard</Link>
            <Link href="/recruiter" className="hover:text-acidLime transition">Recruiter search</Link>
            <Link href="/u/atharva" className="hover:text-acidLime transition">Demo passport</Link>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-gray-500 mb-3">Account</p>
          <div className="flex flex-col gap-2 text-xs font-bold uppercase text-gray-300">
            <Link href="/login" className="hover:text-acidLime transition">Log in</Link>
            <Link href="/register" className="hover:text-acidLime transition">Create passport</Link>
          </div>
        </div>
      </div>

      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-darkBorder text-[11px] text-gray-500 font-mono uppercase">
        © {new Date().getFullYear()} Pramaan Engine. Reputation scores generated with deterministic citations.
      </p>
    </footer>
  );
}
