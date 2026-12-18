'use client';

import { useRef } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Braces,
  FileCheck2,
  GitBranch,
  Layers3,
  LockKeyhole,
  Network,
  ShieldCheck,
  Sparkles,
  UserRoundSearch,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import CinematicEvidenceStage from '@/components/effects/CinematicEvidenceStage';
import ScrollProgress from '@/components/effects/ScrollProgress';
import EvidenceGraph from '@/components/effects/EvidenceGraph';
import { PageScrollWorld, ScrollDepthCard } from '@/components/effects/PageScrollWorld';

const evidenceTypes = [
  { number: '01', name: 'Repositories', cue: 'Source history', icon: GitBranch },
  { number: '02', name: 'Projects', cue: 'Work in context', icon: Layers3 },
  { number: '03', name: 'Credentials', cue: 'External proof', icon: FileCheck2 },
  { number: '04', name: 'Technical writing', cue: 'Ideas made inspectable', icon: BookOpenCheck },
];

const sequence = [
  { index: '01', title: 'Submit evidence', copy: 'Bring real work and its original source into one place.', icon: GitBranch },
  { index: '02', title: 'Analyze the work', copy: 'AI organizes evidence and keeps the source attached.', icon: Sparkles },
  { index: '03', title: 'Identify skills', copy: 'Skills are grounded in the artifacts that demonstrate them.', icon: Braces },
  { index: '04', title: 'Share a passport', copy: 'Give people a clear path from capability back to proof.', icon: ShieldCheck },
];

function EvidenceRail() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-58%']);
  const reduced = useReducedMotion();

  return (
    <>
      <section id="evidence" className="relative hidden md:block">
        <div ref={sectionRef} className={reduced ? 'relative' : 'relative h-[280vh]'}>
          <div className={`${reduced ? 'flex min-h-screen' : 'sticky top-[72px] flex h-[calc(100svh-72px)]'} flex-col justify-center overflow-hidden border-y border-white/[0.08] bg-transparent`}>
          <div className="mx-auto w-full max-w-7xl px-8 pb-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300">The evidence field</p>
            <h2 className="mt-4 max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] text-white lg:text-7xl">Different work. One readable trail.</h2>
          </div>
          <motion.div style={reduced ? undefined : { x }} className={reduced ? 'mx-auto grid w-full max-w-7xl grid-cols-2 gap-4 px-8' : 'flex w-[220vw] gap-5 px-[max(2rem,calc((100vw-80rem)/2))]'}>
            {evidenceTypes.map(({ number, name, cue, icon: Icon }) => (
              <article key={number} className={`relative flex h-[34vh] min-h-[270px] ${reduced ? 'w-full' : 'w-[48vw] max-w-[660px] shrink-0'} flex-col justify-between overflow-hidden border border-white/[0.11] bg-gradient-to-br from-[#142b46]/82 via-[#101c34]/76 to-[#0b1428]/72 backdrop-blur-[2px] p-7 lg:p-10`}>
                <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-sky-200/[0.10]" />
                <div className="absolute -right-2 -top-2 h-32 w-32 rounded-full border border-violet-200/[0.12]" />
                <div className="relative flex items-start justify-between">
                  <span className="font-mono text-xs text-sky-200/70">{number} / 04</span>
                  <Icon className="h-6 w-6 text-sky-200" strokeWidth={1.4} />
                </div>
                <div className="relative">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gray-500">{cue}</p>
                  <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white lg:text-5xl">{name}</h3>
                </div>
              </article>
            ))}
            <div className={`flex h-[34vh] min-h-[270px] ${reduced ? 'w-full' : 'w-[48vw] max-w-[660px] shrink-0'} flex-col justify-between border border-sky-200/20 bg-sky-200/[0.05] p-7 lg:p-10`}>
              <Network className="h-6 w-6 text-sky-200" strokeWidth={1.4} />
              <div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gray-500">Connected by context</p><h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white lg:text-5xl">A skill with a source.</h3></div>
            </div>
          </motion.div>
          <div className="mx-auto mt-8 flex w-full max-w-7xl items-center gap-4 px-8">
            <div className="h-px flex-1 bg-white/10"><motion.div className="h-full origin-left bg-sky-200" style={{ scaleX: scrollYProgress }} /></div>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-gray-500">{reduced ? 'Evidence types' : 'Scroll to trace'}</span>
          </div>
          </div>
        </div>
      </section>
      <section id="evidence-mobile" className="space-y-3 border-y border-white/[0.08] bg-transparent px-5 py-20 md:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300">The evidence field</p>
        <h2 className="mb-9 text-4xl font-semibold leading-[0.95] tracking-[-0.05em] text-white">Different work. One readable trail.</h2>
        {evidenceTypes.map(({ number, name, cue, icon: Icon }) => (
          <article key={number} className="flex min-h-40 flex-col justify-between border border-white/[0.11] bg-gradient-to-br from-[#142b46]/82 to-[#0b1428]/72 p-5 backdrop-blur-[2px]">
            <div className="flex justify-between"><span className="font-mono text-xs text-sky-200/70">{number} / 04</span><Icon className="h-5 w-5 text-sky-200" /></div>
            <div><p className="font-mono text-[9px] uppercase tracking-[0.2em] text-gray-500">{cue}</p><h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">{name}</h3></div>
          </article>
        ))}
      </section>
    </>
  );
}

export default function LandingPage() {
  const reduced = useReducedMotion();

  return (
    <div className="relative isolate overflow-x-clip bg-[linear-gradient(130deg,#07101e_0%,#10213a_36%,#18233d_67%,#0b1e2a_100%)] text-[#f3f6fc]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_18%,rgba(25,125,187,.34),transparent_38%),radial-gradient(ellipse_at_84%_44%,rgba(99,71,176,.3),transparent_40%),radial-gradient(ellipse_at_35%_92%,rgba(20,151,156,.2),transparent_38%),linear-gradient(135deg,rgba(8,18,35,.28),rgba(8,15,31,.16))]" />
        <div className="absolute -left-48 top-[12%] h-[36rem] w-[36rem] rounded-full bg-cyan-400/[0.12] blur-[150px]" />
        <div className="absolute -right-48 top-[54%] h-[40rem] w-[40rem] rounded-full bg-violet-500/[0.13] blur-[170px]" />
        <PageScrollWorld />
      </div>
      <div className="relative z-[1]">
      <ScrollProgress />
      <CinematicEvidenceStage />

      <section id="how" className="relative overflow-hidden bg-transparent px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:items-end">
            <div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">How it works</p><h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[0.92] tracking-[-0.06em] text-white sm:text-7xl">Work moves.<br />Proof stays linked.</h2></div>
            <p className="max-w-lg pb-2 text-sm leading-relaxed text-slate-400">A clear sequence takes raw professional work and turns it into an identity people can inspect at the source.</p>
          </div>
          <div className="mt-16 grid border-y border-white/[0.12] md:grid-cols-4">
            {sequence.map(({ index, title, copy, icon: Icon }, i) => (
              <ScrollDepthCard key={index} index={i} className="[transform-style:preserve-3d]">
                <article className="group relative flex min-h-[250px] flex-col border-b border-white/[0.12] p-6 md:border-b-0 md:border-r last:md:border-r-0 lg:p-8">
                  <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-slate-500">{index}</span><Icon className="h-5 w-5 text-sky-200 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.5} /></div>
                  <div className="mt-auto"><h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3><p className="mt-3 max-w-[250px] text-sm leading-relaxed text-slate-300">{copy}</p></div>
                  {i < sequence.length - 1 && <ArrowRight aria-hidden="true" className="absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 bg-[#122039] text-sky-200 md:block" />}
                </article>
              </ScrollDepthCard>
            ))}
          </div>
        </div>
      </section>

      <EvidenceRail />
      <EvidenceGraph />

      <section id="passport" className="relative isolate overflow-hidden px-5 py-24 sm:px-10 lg:px-16 lg:py-36">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_74%_46%,rgba(89,126,220,.18),transparent_38%),linear-gradient(110deg,#080d17,#0b1120_60%,#101022)]" />
        <div className="absolute right-[8%] top-1/2 hidden h-[480px] w-[480px] -translate-y-1/2 rounded-full border border-sky-100/[0.12] lg:block" />
        <div className="absolute right-[13%] top-1/2 hidden h-[380px] w-[380px] -translate-y-1/2 rounded-full border border-violet-200/[0.14] lg:block" />
        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_.8fr] lg:items-center">
          <div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">A professional passport</p><h2 className="mt-5 max-w-2xl text-5xl font-semibold leading-[0.9] tracking-[-0.065em] text-white sm:text-7xl">A profile you can follow all the way back.</h2><p className="mt-6 max-w-lg text-sm leading-relaxed text-slate-300">Make skills, work history and source evidence part of one shareable identity. Every signal stays open to inspection.</p><Link href="/register" className="mt-8 inline-flex items-center gap-3 border-b border-sky-200/50 pb-3 text-[11px] font-bold uppercase tracking-[0.15em] text-sky-100 transition hover:border-sky-100 hover:text-white">Build your passport <ArrowRight className="h-4 w-4" /></Link></div>
          <ScrollDepthCard index={2} className="relative mx-auto w-full max-w-[450px] lg:min-h-[500px]">
            <div className="absolute inset-x-5 bottom-1 top-5 rotate-6 border border-sky-100/25 bg-sky-200/[0.06] shadow-[0_0_80px_rgba(105,172,238,.12)]" />
            <div className="relative border border-white/15 bg-[#0b1220]/90 p-6 shadow-[0_50px_100px_-50px_rgba(45,132,220,.38)] backdrop-blur-sm sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center border border-sky-200/30 bg-sky-100/[0.07] text-sky-100"><ShieldCheck className="h-4 w-4" /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white">Professional Passport</p><p className="mt-1 font-mono text-[8px] uppercase tracking-[0.17em] text-slate-500">Evidence-linked identity</p></div></div><BadgeCheck className="h-5 w-5 text-sky-200" /></div>
              <div className="py-8"><div className="flex items-center gap-4"><div className="grid h-14 w-14 place-items-center border border-violet-200/25 bg-gradient-to-br from-sky-200/15 to-violet-200/10"><Network className="h-6 w-6 text-sky-100" strokeWidth={1.3} /></div><div><p className="text-xl font-semibold tracking-tight text-white">Your work, connected</p><p className="mt-1 text-xs text-slate-400">Skills linked to their sources</p></div></div>
                <div className="mt-8 space-y-3"><div className="flex items-center justify-between border-l-2 border-sky-200/80 bg-white/[0.035] px-4 py-3"><span className="text-xs font-medium text-slate-200">Technical evidence</span><GitBranch className="h-4 w-4 text-sky-200" /></div><div className="ml-5 flex items-center justify-between border-l-2 border-violet-200/70 bg-white/[0.025] px-4 py-3"><span className="text-xs font-medium text-slate-300">Demonstrated skills</span><Braces className="h-4 w-4 text-violet-200" /></div><div className="ml-10 flex items-center justify-between border-l-2 border-cyan-100/70 bg-white/[0.02] px-4 py-3"><span className="text-xs font-medium text-slate-400">Inspectable sources</span><FileCheck2 className="h-4 w-4 text-cyan-100" /></div></div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-4"><span className="font-mono text-[8px] uppercase tracking-[0.15em] text-slate-500">No unsupported claims</span><span className="font-mono text-[8px] uppercase tracking-[0.15em] text-sky-200">Shareable by design</span></div>
            </div>
          </ScrollDepthCard>
        </div>
      </section>

      <section id="recruiters" className="border-y border-white/[0.08] bg-transparent px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">For recruiters</p><h2 className="mt-5 max-w-lg text-5xl font-semibold leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl">Read the work behind the words.</h2><p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">Explore professional profiles through demonstrated skills and evidence trails. Open a source when you need the context.</p><Link href="/recruiter" className="mt-8 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.15em] text-sky-100 hover:text-white">Explore recruiter tools <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="relative overflow-hidden border border-white/10 bg-[#080e19] p-6 sm:p-9"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_90%_0%,rgba(120,160,255,.12),transparent_45%)]" /><div className="relative flex items-center justify-between border-b border-white/10 pb-5"><div><p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">Recruiter view</p><p className="mt-2 text-lg font-semibold text-white">Capability, with context</p></div><UserRoundSearch className="h-6 w-6 text-sky-200" strokeWidth={1.4} /></div><div className="relative grid gap-px bg-white/10 sm:grid-cols-2"><div className="bg-[#080e19] py-6 pr-5"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Explore</p><p className="mt-2 text-sm font-medium text-white">Skills and professional evidence</p></div><div className="bg-[#080e19] py-6 sm:pl-5"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Inspect</p><p className="mt-2 text-sm font-medium text-white">Source material behind each signal</p></div><div className="bg-[#080e19] py-6 pr-5"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Compare</p><p className="mt-2 text-sm font-medium text-white">Candidates through visible criteria</p></div><div className="bg-[#080e19] py-6 sm:pl-5"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Understand</p><p className="mt-2 text-sm font-medium text-white">The work, not a mystery score</p></div></div></div>
        </div>
      </section>

      <section id="growth" className="border-y border-white/[0.08] bg-[#080d17] px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:items-end">
            <div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">Professional growth</p><h2 className="mt-5 max-w-xl text-5xl font-semibold leading-[0.92] tracking-[-0.06em] text-white sm:text-6xl">Progress leaves a trail.</h2></div>
            <p className="max-w-lg pb-2 text-sm leading-relaxed text-slate-400">As new work is connected, the passport can show how evidence and demonstrated capabilities develop over time.</p>
          </div>
          <div className="relative mt-14 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-4">
            <div aria-hidden="true" className="absolute left-0 right-0 top-[-1px] hidden h-px bg-gradient-to-r from-sky-200/80 via-violet-200/50 to-transparent sm:block" />
            {[['Connect', 'New work joins the evidence trail.'], ['Inspect', 'Sources remain open to review.'], ['Recognize', 'Skills stay grounded in demonstrated work.'], ['Share', 'The professional passport reflects the trail.']].map(([title, copy], index) => (
              <motion.article key={title} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.08 }} className="relative">
                <span className="mb-5 hidden h-2 w-2 rounded-full bg-sky-100 shadow-[0_0_14px_rgba(153,202,255,.6)] sm:block" />
                <p className="font-mono text-[9px] uppercase tracking-[0.17em] text-slate-500">{String(index + 1).padStart(2, '0')}</p><h3 className="mt-2 text-lg font-semibold text-white">{title}</h3><p className="mt-2 max-w-[230px] text-sm leading-relaxed text-slate-400">{copy}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-5 py-28 sm:px-10 lg:px-16 lg:py-40">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(85,130,215,.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl text-center"><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-200">The next step is yours</p><h2 className="mx-auto mt-6 max-w-5xl text-5xl font-semibold uppercase leading-[0.87] tracking-[-0.07em] text-white sm:text-7xl lg:text-8xl">Don&apos;t just tell your story.<br /><span className="text-slate-500">Show the proof.</span></h2><Link href="/register" className="mt-10 inline-flex items-center gap-3 bg-[#dcecff] px-6 py-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#08111e] transition hover:bg-white">Build your passport <ArrowRight className="h-4 w-4" /></Link><div className="mt-14 flex items-center justify-center gap-2 text-slate-500"><LockKeyhole className="h-3.5 w-3.5" /><span className="font-mono text-[8px] uppercase tracking-[0.16em]">Evidence stays inspectable</span></div></div>
      </section>
      </div>
    </div>
  );
}
