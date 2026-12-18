'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, BadgeCheck, Braces, FileCheck2, GitBranch, Search, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

const HeroEvidenceScene = dynamic(() => import('./HeroEvidenceScene'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-full w-full animate-pulse bg-[radial-gradient(ellipse_at_55%_45%,rgba(96,157,226,.14),transparent_60%)]" />,
});

const nodes = [
  { id: 'project', label: 'Project', icon: GitBranch, description: 'Work in context' },
  { id: 'source', label: 'Source', icon: FileCheck2, description: 'Original material' },
  { id: 'skill', label: 'Skill', icon: Braces, description: 'Demonstrated capability' },
  { id: 'credential', label: 'Credential', icon: BadgeCheck, description: 'External proof' },
  { id: 'passport', label: 'Passport', icon: ShieldCheck, description: 'Identity, connected' },
];

const story = [
  { kicker: 'The problem', title: 'A claim can be written in a moment.', copy: 'A resume can describe a skill, but its words alone cannot show where that skill came from.' },
  { kicker: 'The shift', title: 'Evidence connects skill to work.', copy: 'Projects, sources and credentials form a trail that other people can open and inspect.' },
  { kicker: 'The result', title: 'Professional identity, with a source.', copy: 'Pramaan makes the path from capability to evidence clear, shareable and accountable.' },
];

function StaticArtifact() {
  return (
    <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
      <div className="relative h-52 w-40 border border-sky-100/20 bg-gradient-to-br from-[#17253a] to-[#0b1220] shadow-[0_30px_80px_-35px_rgba(90,160,235,.45)] sm:h-64 sm:w-48">
        <div className="absolute inset-3 border border-white/[0.08]" />
        <div className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-sky-100/35 bg-sky-100/[0.07]"><ShieldCheck className="h-7 w-7 text-sky-100" /></div>
        <div className="absolute bottom-8 left-7 right-7 h-px bg-gradient-to-r from-transparent via-sky-100/60 to-transparent" />
        <div className="absolute -left-12 top-7 h-2 w-2 rounded-full bg-sky-100 shadow-[0_0_15px_rgba(153,202,255,.8)]" />
        <div className="absolute -right-14 top-1/2 h-2 w-2 rounded-full bg-violet-200 shadow-[0_0_15px_rgba(184,171,255,.8)]" />
        <div className="absolute -bottom-10 left-1/2 h-2 w-2 rounded-full bg-cyan-100 shadow-[0_0_15px_rgba(168,228,239,.8)]" />
      </div>
    </div>
  );
}

export default function CinematicEvidenceStage() {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState('skill');
  const [usernameInput, setUsernameInput] = useState('');
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 95, damping: 28, mass: 0.65, restDelta: 0.001 });
  const progress = reduced ? scrollYProgress : smoothProgress;
  const introOpacity = useTransform(progress, [0, 0.12, 0.34, 0.4], [1, 1, 0, 0]);
  const introY = useTransform(progress, [0, 0.36], [0, -44]);
  const claimOpacity = useTransform(progress, [0.23, 0.34, 0.53, 0.62], [0, 1, 1, 0]);
  const claimX = useTransform(progress, [0.24, 0.4], [42, 0]);
  const proofOpacity = useTransform(progress, [0.51, 0.62, 0.73, 0.8], [0, 1, 1, 0]);
  const proofY = useTransform(progress, [0.52, 0.68], [28, 0]);
  const identityOpacity = useTransform(progress, [0.7, 0.8, 1], [0, 1, 1]);
  const identityY = useTransform(progress, [0.7, 0.85], [28, 0]);
  const activeNode = nodes.find((node) => node.id === selected) ?? nodes[2];
  const pinned = !compact && !reduced;

  const handlePassportSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!usernameInput.trim()) return;
    router.push(`/u/${usernameInput.trim().replace('@', '')}`);
  };

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return (
    <section id="story" aria-label="From unsupported claims to inspectable evidence" className="relative border-b border-white/[0.08]">
      <div ref={stageRef} className={pinned ? 'relative h-[280vh]' : 'relative'}>
        <div className={`${pinned ? 'sticky top-[72px] h-[calc(100svh-72px)]' : 'relative min-h-[calc(100svh-72px)]'} isolate overflow-hidden bg-[#0b1930]/85`}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-fade opacity-50" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-[4%] h-[620px] w-[620px] rounded-full bg-sky-400/[0.18] blur-[135px] animate-aurora" />
          <div aria-hidden="true" className="pointer-events-none absolute right-[12%] top-[25%] h-[360px] w-[360px] rounded-full bg-violet-500/[0.15] blur-[110px] animate-aurora-delayed" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-[38%] left-[15%] h-[460px] w-[460px] rounded-full bg-cyan-500/[0.12] blur-[145px]" />

          <div className="pointer-events-auto absolute inset-y-0 right-[-8%] z-0 w-[78%] opacity-90 sm:right-0 sm:w-[68%] lg:w-[64%]">
            {reduced ? <StaticArtifact /> : <HeroEvidenceScene progress={progress} selected={selected} onSelect={setSelected} compact={compact} />}
          </div>

          <motion.div style={pinned ? { opacity: introOpacity, y: introY } : undefined} className="relative z-10 mx-auto flex min-h-[calc(100svh-72px)] max-w-[1600px] items-center px-5 pb-24 pt-12 sm:px-10 lg:px-16">
            <div className="w-full max-w-[760px] lg:w-[58%]">
              <p className="mb-7 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.23em] text-sky-200 sm:text-[10px]"><span className="h-px w-8 bg-sky-200" /> Professional credibility, in the open</p>
              <h1 className="text-[clamp(3.45rem,9.2vw,9.4rem)] font-semibold uppercase leading-[0.79] tracking-[-0.085em] text-white">
                <span className="block overflow-hidden pb-2"><motion.span initial={reduced ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.1, ease: [0.16, 1, 0.3, 1] }} className="block">Don&apos;t claim.</motion.span></span>
                <span className="block overflow-hidden pb-2 text-transparent" style={{ WebkitTextStroke: '1px rgba(190,220,255,.92)' }}><motion.span initial={reduced ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }} className="block">Prove it.</motion.span></span>
              </h1>
              <p className="mt-7 max-w-[440px] text-sm leading-relaxed text-slate-300 sm:text-base">Your professional identity should be built on what you&apos;ve actually done. Turn your projects, skills, and achievements into verifiable proof.</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/register" className="group inline-flex items-center gap-3 bg-[#dcecff] px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#08111e] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-200 sm:text-[11px]">Build your passport <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                <a href="#how" className="inline-flex items-center gap-2 border border-white/20 px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition hover:border-sky-200/70 hover:text-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-200 sm:text-[11px]">Explore the platform</a>
              </div>
              <div className="mt-7 flex max-w-xl flex-wrap items-center gap-x-4 gap-y-2" aria-label="Choose an evidence layer">
                {nodes.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setSelected(id)} aria-pressed={selected === id} className={`inline-flex items-center gap-1.5 border-b pb-1 font-mono text-[8px] uppercase tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 sm:text-[9px] ${selected === id ? 'border-sky-100/60 text-sky-100' : 'border-transparent text-slate-500 hover:text-slate-200'}`}><Icon className="h-3 w-3" />{label}</button>)}
              </div>
              <p aria-live="polite" className="mt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">{activeNode.description}</p>
              <form onSubmit={handlePassportSearch} className="mt-5 flex max-w-[370px] items-center border-b border-white/20 pb-1 focus-within:border-sky-200">
                <Search className="mr-3 h-3.5 w-3.5 shrink-0 text-sky-200" />
                <label htmlFor="passport-search" className="sr-only">Find a public passport by username</label>
                <input id="passport-search" value={usernameInput} onChange={(event) => setUsernameInput(event.target.value)} placeholder="Find a public passport" className="min-w-0 flex-1 bg-transparent py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none" />
                <button type="submit" aria-label="Search passport" className="p-2 text-slate-300 transition hover:text-white"><ArrowRight className="h-3.5 w-3.5" /></button>
              </form>
            </div>
          </motion.div>

          {story.map((beat, index) => {
            const style = pinned
              ? index === 0 ? { opacity: claimOpacity, x: claimX } : index === 1 ? { opacity: proofOpacity, y: proofY } : { opacity: identityOpacity, y: identityY }
              : undefined;
            return (
              <motion.div key={beat.kicker} style={style} className={`pointer-events-none absolute inset-y-0 z-20 hidden w-full items-center px-5 sm:px-10 lg:flex lg:px-16 ${index === 2 ? 'justify-start' : 'justify-end'}`}>
                <div className={`w-full max-w-[660px] ${index === 0 ? 'lg:mr-[2%]' : 'lg:mr-[7%]'}`}>
                  <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-sky-200">{beat.kicker} · 0{index + 1}</p>
                  <h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[0.91] tracking-[-0.06em] text-white xl:text-7xl">{beat.title}</h2>
                  <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-300">{beat.copy}</p>
                </div>
              </motion.div>
            );
          })}

          <div className="absolute bottom-6 left-5 z-30 flex items-center gap-3 sm:left-10 lg:left-16">
            <ArrowDown className="h-3.5 w-3.5 text-sky-200 motion-reduce:animate-none" />
            <span className="font-mono text-[8px] uppercase tracking-[0.19em] text-slate-400">Scroll to inspect the trail</span>
          </div>
          {pinned && <div className="absolute bottom-0 left-0 right-0 z-30 h-px bg-white/10"><motion.div className="h-full origin-left bg-gradient-to-r from-sky-200 via-cyan-100 to-violet-200" style={{ scaleX: progress }} /></div>}
        </div>

        {!pinned && <div className="space-y-0 border-t border-white/[0.08] bg-[#0b1120] lg:hidden">
          {story.map((beat, index) => <article key={beat.kicker} className="border-b border-white/[0.08] px-5 py-9 sm:px-10"><p className="font-mono text-[9px] uppercase tracking-[0.22em] text-sky-200">{beat.kicker} · 0{index + 1}</p><h2 className="mt-3 max-w-xl text-3xl font-semibold leading-[0.95] tracking-[-0.05em] text-white">{beat.title}</h2><p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-400">{beat.copy}</p></article>)}
        </div>}
      </div>
    </section>
  );
}
