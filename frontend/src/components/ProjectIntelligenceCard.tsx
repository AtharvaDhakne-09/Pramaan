'use client';

import React from 'react';
import { ProjectIntelligence } from '@/types';
import { ExternalLink, Sparkles, GitCommit, Star, GitFork, ShieldCheck, Zap } from 'lucide-react';

interface ProjectIntelligenceCardProps {
  project: ProjectIntelligence;
}

export default function ProjectIntelligenceCard({ project }: ProjectIntelligenceCardProps) {
  const gh = project.ai_summary?.github_stats;

  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'expert': return 'bg-acidLime/20 text-acidLime border-acidLime/40';
      case 'advanced': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/40';
    }
  };

  const getLangColor = (index: number) => {
    const colors = ['bg-acidLime', 'bg-blue-400', 'bg-purple-400', 'bg-amber-400', 'bg-emerald-400', 'bg-pink-400'];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-darkCard border-2 border-darkBorder hover:border-acidLime rounded-3xl p-6 transition-all duration-300 shadow-2xl flex flex-col justify-between group">
      <div>
        
        {/* Title & Badges */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border ${getDifficultyColor(project.difficulty)}`}>
                {project.difficulty}
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-bold uppercase tracking-wider">
                {project.deployment_status}
              </span>
              {gh && gh.contribution_percentage !== undefined && (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-acidLime/25 text-acidLime border border-acidLime/50 font-black uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-3 h-3 text-acidLime fill-acidLime" />
                  {gh.contribution_percentage}% CONTRIBUTION
                </span>
              )}
            </div>
            <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-acidLime transition">
              {project.title}
            </h3>
          </div>

          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-darkCarbon border border-darkBorder text-gray-400 hover:text-acidLime hover:border-acidLime transition flex items-center gap-1 text-xs font-mono"
              title="Open GitHub Repository"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* GitHub Repository Contribution Proof Section */}
        {gh && (
          <div className="bg-darkCarbon/90 border border-darkBorder/80 rounded-2xl p-3.5 mb-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-gray-300">
              <div className="flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-acidLime" />
                <span className="font-bold text-white">
                  {gh.user_commits || 0} {gh.total_commits ? `/ ${gh.total_commits}` : ''} Commits
                </span>
              </div>
              {(gh.additions || gh.deletions) ? (
                <div className="text-[11px] font-mono">
                  <span className="text-emerald-400 font-bold">+{gh.additions?.toLocaleString()}</span>
                  <span className="text-gray-500 mx-1">/</span>
                  <span className="text-red-400 font-bold">-{gh.deletions?.toLocaleString()} lines</span>
                </div>
              ) : null}
            </div>

            {/* Stars, Forks, Topics */}
            <div className="flex items-center gap-3 text-xs font-mono text-gray-400">
              <div className="flex items-center gap-1 text-amber-300">
                <Star className="w-3.5 h-3.5 fill-amber-300" />
                <span>{gh.stars || 0}</span>
              </div>
              <div className="flex items-center gap-1 text-blue-300">
                <GitFork className="w-3.5 h-3.5" />
                <span>{gh.forks || 0}</span>
              </div>
              {gh.is_top_contributor && (
                <span className="text-[10px] text-acidLime font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Lead Maintainer
                </span>
              )}
            </div>

            {/* Languages Bar */}
            {gh.languages && Object.keys(gh.languages).length > 0 && (
              <div>
                <div className="h-2 rounded-full bg-darkBorder flex overflow-hidden mb-1.5">
                  {Object.entries(gh.languages).map(([lang, pct], idx) => (
                    <div
                      key={lang}
                      style={{ width: `${pct}%` }}
                      className={`${getLangColor(idx)} h-full transition-all`}
                      title={`${lang}: ${pct}%`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-gray-400">
                  {Object.entries(gh.languages).slice(0, 4).map(([lang, pct], idx) => (
                    <span key={lang} className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${getLangColor(idx)}`} />
                      <span>{lang} {pct}%</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.technologies.map((tech, i) => (
            <span key={i} className="text-xs px-3 py-1 rounded-md bg-darkCarbon text-gray-300 border border-darkBorder font-mono font-semibold">
              {tech}
            </span>
          ))}
        </div>

        {/* AI Architectural Summary */}
        <div className="bg-darkCarbon/90 border border-darkBorder/80 rounded-2xl p-4 mb-5">
          <div className="flex items-center gap-2 text-xs font-bold text-acidLime uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" />
            <span>AI Architecture & Technical Depth</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            {project.architecture_notes}
          </p>
        </div>

      </div>

      {/* Numerical Metrics Matrix */}
      <div className="grid grid-cols-4 gap-2 pt-4 border-t border-darkBorder text-center font-mono">
        <div className="bg-darkCarbon p-2.5 rounded-xl border border-darkBorder">
          <span className="text-[10px] text-gray-400 block uppercase">Complexity</span>
          <span className="text-sm font-black text-acidLime">{project.complexity_score}/100</span>
        </div>

        <div className="bg-darkCarbon p-2.5 rounded-xl border border-darkBorder">
          <span className="text-[10px] text-gray-400 block uppercase">Security</span>
          <span className="text-sm font-black text-acidLime">{project.security_score}/100</span>
        </div>

        <div className="bg-darkCarbon p-2.5 rounded-xl border border-darkBorder">
          <span className="text-[10px] text-gray-400 block uppercase">Docs</span>
          <span className="text-sm font-black text-acidLime">{project.documentation_rating}</span>
        </div>

        <div className="bg-darkCarbon p-2.5 rounded-xl border border-darkBorder">
          <span className="text-[10px] text-gray-400 block uppercase">Est. Dev</span>
          <span className="text-sm font-black text-acidLime">{project.estimated_dev_hours}h</span>
        </div>
      </div>

    </div>
  );
}
