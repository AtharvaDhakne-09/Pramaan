import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-darkCard border-t-2 border-darkBorder py-12 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-acidLime text-darkCarbon font-black flex items-center justify-center text-lg">
            P
          </div>
          <div>
            <span className="font-black text-white uppercase tracking-wider text-base">Pramaan (प्रमाण)</span>
            <p className="text-xs text-acidLime font-mono uppercase font-bold">"DON'T CLAIM YOUR SKILLS. PROVE THEM."</p>
          </div>
        </div>

        <p className="text-xs text-gray-500 font-mono text-center sm:text-right uppercase">
          © {new Date().getFullYear()} PRAMAAN ENGINE. ALL REPUTATION SCORES GENERATED WITH DETERMINISTIC CITATIONS.
        </p>

      </div>
    </footer>
  );
}
