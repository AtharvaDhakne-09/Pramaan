'use client';

import { motion, useReducedMotion } from 'motion/react';
import { BadgeCheck, Braces, FileCheck2, GitBranch, ShieldCheck } from 'lucide-react';

const evidence = [
  { icon: GitBranch, label: 'Source history', layer: '01' },
  { icon: Braces, label: 'Demonstrated skills', layer: '02' },
  { icon: FileCheck2, label: 'Inspectable work', layer: '03' },
];

export default function EvidencePassport3D() {
  const reduced = useReducedMotion();

  return (
    <div aria-hidden="true" className="relative aspect-[0.92] w-[min(38vw,460px)]" style={{ perspective: '1200px' }}>
      <motion.div
        className="absolute inset-0"
        animate={reduced ? undefined : { y: [0, -10, 0], rotateX: [-3, -1, -3], rotateY: [-10, -6, -10] }}
        transition={reduced ? undefined : { duration: 8, ease: 'easeInOut', repeat: Infinity }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="absolute inset-[7%] rounded-[1.6rem] border border-sky-100/10 bg-sky-300/[0.04] shadow-[0_40px_110px_-40px_rgba(74,153,235,.38)]" />
        <div className="absolute inset-[7%] overflow-hidden rounded-[1.6rem] border border-white/[0.14] bg-[#0d1625]/95" style={{ transform: 'translateZ(0px)' }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_88%_0%,rgba(107,166,244,.18),transparent_42%),linear-gradient(145deg,rgba(255,255,255,.035),transparent_50%)]" />
          <div className="relative flex items-center justify-between border-b border-white/[0.09] px-6 py-5">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center border border-sky-200/25 bg-sky-200/[0.08] text-sky-100"><ShieldCheck className="h-4 w-4" /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white">Pramaan</p><p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">Evidence passport</p></div></div>
            <span className="flex items-center gap-1.5 border border-sky-100/20 px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.13em] text-sky-100"><BadgeCheck className="h-3 w-3" /> Source linked</span>
          </div>
          <div className="relative px-6 pb-6 pt-7">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">A professional identity, connected to work</p>
            <div className="my-7 flex items-center gap-4"><div className="grid h-16 w-16 place-items-center border border-violet-200/20 bg-gradient-to-br from-sky-200/10 to-violet-200/[0.08]"><div className="h-8 w-8 rounded-full border border-sky-100/50" /></div><div><p className="text-xl font-semibold tracking-tight text-white">Skills with a source</p><p className="mt-1 text-xs text-slate-400">Follow every signal to its origin</p></div></div>
            <div className="space-y-2.5">
              {evidence.map(({ icon: Icon, label, layer }) => (
                <div key={layer} className="flex items-center justify-between border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
                  <div className="flex items-center gap-3"><Icon className="h-3.5 w-3.5 text-sky-200" /><span className="text-[10px] font-medium text-slate-200">{label}</span></div>
                  <span className="font-mono text-[8px] text-slate-500">{layer}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.15em] text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(135,236,239,.8)]" /> Evidence stays inspectable</div>
          </div>
        </div>
        <div className="absolute inset-[7%] rounded-[1.6rem] border border-sky-200/15 bg-[#132238]" style={{ transform: 'translate3d(10px, 10px, -26px)' }} />
        <div className="absolute inset-[7%] rounded-[1.6rem] border border-violet-200/10 bg-[#101827]" style={{ transform: 'translate3d(19px, 19px, -52px)' }} />
        <motion.div className="absolute -right-[1%] top-[18%] border border-violet-100/20 bg-[#101827]/95 px-3.5 py-3 shadow-xl backdrop-blur" style={{ transform: 'translateZ(42px)' }} animate={reduced ? undefined : { y: [0, -5, 0] }} transition={reduced ? undefined : { duration: 5, ease: 'easeInOut', repeat: Infinity }}>
          <p className="font-mono text-[7px] uppercase tracking-[0.18em] text-slate-500">Trust through context</p><p className="mt-1 text-xs font-semibold text-violet-100">Open by design</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
