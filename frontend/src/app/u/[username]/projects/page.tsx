'use client';

import React, { useState } from 'react';
import { usePassport } from '@/contexts/PassportContext';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import PageHeader from '@/components/ui/PageHeader';
import Drawer from '@/components/ui/Drawer';
import EmptyState from '@/components/ui/EmptyState';
import { FolderGit2, ExternalLink, Cpu, Shield, FileText, Clock, Sparkles, ChevronRight } from 'lucide-react';
import { ProjectIntelligence } from '@/types';

function ProjectDetailContent({ project }: { project: ProjectIntelligence }) {
  return (
    <div className="space-y-6">
      {/* Tech Stack */}
      <div>
        <h3 className="text-[10px] font-mono font-black uppercase text-acidLime mb-3">TECHNOLOGY STACK</h3>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((t, i) => (
            <span key={i} className="text-xs px-3 py-1 rounded-lg bg-darkCarbon border border-darkBorder text-gray-300 font-mono">{t}</span>
          ))}
        </div>
      </div>

      {/* Metrics Grid */}
      <div>
        <h3 className="text-[10px] font-mono font-black uppercase text-acidLime mb-3">INTELLIGENCE METRICS</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Complexity', value: `${project.complexity_score}/100`, icon: <Cpu className="w-4 h-4" /> },
            { label: 'Security', value: `${project.security_score}/100`, icon: <Shield className="w-4 h-4" /> },
            { label: 'Documentation', value: project.documentation_rating, icon: <FileText className="w-4 h-4" /> },
            { label: 'Est. Dev Hours', value: `${project.estimated_dev_hours}h`, icon: <Clock className="w-4 h-4" /> },
          ].map((m) => (
            <div key={m.label} className="bg-darkCarbon border border-darkBorder rounded-xl p-3.5 flex items-center gap-3">
              <span className="text-acidLime">{m.icon}</span>
              <div>
                <span className="text-sm font-black text-white block">{m.value}</span>
                <span className="text-[10px] font-mono text-gray-400 uppercase">{m.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Architecture Summary */}
      <div>
        <h3 className="text-[10px] font-mono font-black uppercase text-acidLime mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> AI ARCHITECTURE ANALYSIS
        </h3>
        <div className="bg-darkCarbon border border-darkBorder rounded-xl p-4">
          <p className="text-xs text-gray-200 leading-relaxed font-sans">{project.architecture_notes}</p>
        </div>
      </div>

      {/* Status + Link */}
      <div className="flex items-center justify-between pt-2 border-t border-darkBorder">
        <div>
          <span className="text-[10px] font-mono text-gray-400 uppercase">Status</span>
          <p className="text-xs font-black text-acidLime uppercase">{project.deployment_status}</p>
        </div>
        {project.repo_url && (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-acidLime hover:bg-acidLimeHover text-darkCarbon text-xs font-black uppercase tracking-wider transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>OPEN REPO</span>
          </a>
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { passport, loading } = usePassport();
  const [selectedProject, setSelectedProject] = useState<ProjectIntelligence | null>(null);

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="PROJECTS" description="Loading..." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map(i => <SkeletonCard key={i} rows={4} />)}
        </div>
      </div>
    );
  }

  if (!passport) return null;
  const projects = passport.projects || [];

  return (
    <div>
      <PageHeader
        title="PROJECT INTELLIGENCE"
        badge={`${projects.length} PROJECTS`}
        description="Click any project to open the AI Intelligence Report — architecture analysis, security scoring, and complexity metrics."
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-7 h-7" />}
          title="NO PROJECTS YET"
          description="Connect your GitHub to automatically analyze your repositories."
        />
      ) : (
        <div className="space-y-3">
          {projects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => setSelectedProject(proj)}
              className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-2xl p-5 cursor-pointer transition-all duration-200 group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-black uppercase">{proj.difficulty}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-darkCarbon border border-darkBorder text-gray-400 font-mono">{proj.deployment_status}</span>
                  </div>
                  <h3 className="text-base font-black text-white uppercase tracking-tight group-hover:text-acidLime transition mb-2">{proj.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {proj.technologies.slice(0, 5).map((t, i) => (
                      <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-darkCarbon text-gray-400 border border-darkBorder font-mono">{t}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-mono text-gray-500">
                    <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> {proj.complexity_score}/100 COMPLEX</span>
                    <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> {proj.security_score}/100 SECURITY</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {proj.estimated_dev_hours}h EST.</span>
                  </div>
                </div>
                <div className="text-[11px] font-black text-acidLime uppercase flex items-center gap-1 shrink-0 pt-2 group-hover:translate-x-1 transition-transform">
                  <span>INTELLIGENCE</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Drawer
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || ''}
        subtitle={`AI PROJECT INTELLIGENCE REPORT`}
        width="lg"
      >
        {selectedProject && <ProjectDetailContent project={selectedProject} />}
      </Drawer>
    </div>
  );
}
