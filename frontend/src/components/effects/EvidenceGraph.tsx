'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BadgeCheck, Braces, FileCheck2, GitBranch, Network, ShieldCheck } from 'lucide-react';

const nodes = [
  { id: 'project', label: 'Project', x: '10%', y: '43%', icon: GitBranch, detail: 'A piece of work gives a skill its setting and purpose.' },
  { id: 'source', label: 'Source', x: '34%', y: '17%', icon: FileCheck2, detail: 'Original material stays attached so the work can be inspected.' },
  { id: 'skill', label: 'Skill', x: '53%', y: '48%', icon: Braces, detail: 'A capability is connected to evidence that demonstrates it.' },
  { id: 'credential', label: 'Credential', x: '81%', y: '20%', icon: BadgeCheck, detail: 'External credentials sit alongside practical work.' },
  { id: 'passport', label: 'Passport', x: '79%', y: '76%', icon: ShieldCheck, detail: 'A shareable identity brings the connected trail together.' },
];

const links = [
  ['project', 'source'],
  ['source', 'skill'],
  ['skill', 'credential'],
  ['skill', 'passport'],
  ['credential', 'passport'],
] as const;

export default function EvidenceGraph() {
  const [active, setActive] = useState('skill');
  const reduced = useReducedMotion();
  const selected = nodes.find((node) => node.id === active) ?? nodes[2];

  return (
    <section id="graph" className="relative z-[1] overflow-hidden border-b border-white/[0.08] bg-transparent px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.78fr_1.22fr] lg:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">Evidence graph</p>
          <h2 className="mt-5 max-w-lg text-5xl font-semibold leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl">A skill is part of a larger story.</h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">Explore how projects, source material, skills and credentials can connect to one professional passport.</p>
          <div aria-live="polite" className="mt-9 min-h-24 border-l border-sky-200/40 pl-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-sky-200">Selected · {selected.label}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">{selected.detail}</p>
          </div>
        </div>

        <div className="relative min-h-[380px] border border-white/[0.08] bg-[#0b1220] sm:min-h-[470px]">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_48%_50%,rgba(94,151,225,.12),transparent_55%)]" />
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {links.map(([from, to]) => {
              const start = nodes.find((node) => node.id === from)!;
              const end = nodes.find((node) => node.id === to)!;
              return <line key={`${from}-${to}`} x1={Number.parseFloat(start.x)} y1={Number.parseFloat(start.y)} x2={Number.parseFloat(end.x)} y2={Number.parseFloat(end.y)} stroke="rgba(153,202,255,.24)" strokeWidth=".25" strokeDasharray="1 1.3" />;
            })}
          </svg>
          {nodes.map(({ id, label, x, y, icon: Icon }) => {
            const isActive = id === active;
            return (
              <motion.button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(id)}
                whileHover={reduced ? undefined : { y: -3 }}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-100 ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                style={{ left: x, top: y }}
              >
                <span className={`grid h-12 w-12 place-items-center border transition-colors sm:h-14 sm:w-14 ${isActive ? 'border-sky-100/65 bg-sky-100/15 text-sky-100 shadow-[0_0_32px_rgba(118,180,245,.22)]' : 'border-white/15 bg-[#0b1220] text-slate-300'}`}><Icon className="h-5 w-5" strokeWidth={1.4} /></span>
                <span className="bg-[#0b1220]/80 px-1.5 font-mono text-[8px] uppercase tracking-[0.12em] sm:text-[9px]">{label}</span>
              </motion.button>
            );
          })}
          <div className="absolute bottom-3 left-4 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500"><Network className="h-3 w-3 text-sky-200" /> Select a node to inspect the relationship</div>
        </div>
      </div>
    </section>
  );
}
