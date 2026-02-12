import { useUIStore } from '@/stores/uiStore';
import type { Project } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';

interface ProjectCardProps {
  project: Project;
}

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  clean: { bg: 'bg-secondary/20', text: 'text-secondary', border: 'border-secondary/30' },
  dirty: { bg: 'bg-accent/20', text: 'text-accent', border: 'border-accent/30' },
  unsynced: { bg: 'bg-primary/20', text: 'text-primary', border: 'border-primary/30' },
  building: { bg: 'bg-yellow-500/20', text: 'text-yellow-500', border: 'border-yellow-500/30' },
  failed: { bg: 'bg-red-500/20', text: 'text-red-500', border: 'border-red-500/30' },
  unknown: { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' },
};

const techStackIcons: Record<string, string> = {
  // Languages
  typescript: 'TS',
  javascript: 'JS',
  python: 'PY',
  rust: 'RS',
  go: 'GO',
  java: 'JV',
  'c++': 'C++',
  'c#': 'C#',
  // Frameworks
  react: '⚛',
  vue: 'V',
  svelte: 'S',
  nextjs: '▲',
  vite: '⚡',
  tailwind: '🌊',
  express: 'E',
  fastapi: 'F',
  docker: '🐳',
  podman: 'P',
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { setSelectedProjectId } = useUIStore();
  const status = statusColors[project.status] || statusColors.unknown;

  const formatDate = (date: string) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const getGitIndicator = () => {
    if (project.status === 'unknown') return null;

    return (
      <div className="flex items-center gap-1 text-xs text-gray-500">
        {project.context.git_ahead !== undefined && project.context.git_ahead > 0 && (
          <span className="text-primary">↑{project}</span>
        )}
        {project.context.git_ahead.context.git_behind !== undefined && project.context.git_behind > 0 && (
          <span className="text-secondary">↓{project.context.git_behind}</span>
        )}
      </div>
    );
  };

  return (
    <div
      onClick={() => setSelectedProjectId(project.id)}
      className="group relative p-4 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm
        hover:border-primary/30 hover:bg-white/10 cursor-pointer transition-all duration-300
        hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5"
    >
      {/* Status badge */}
      <div className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-medium border ${status.bg} ${status.text} ${status.border}`}>
        {project.status}
      </div>

      {/* Project name */}
      <h3 className="text-lg font-semibold text-gray-100 mb-1 truncate pr-16">
        {project.name}
      </h3>

      {/* Description or path */}
      <p className="text-sm text-gray-500 mb-3 truncate">
        {project.description || project.local_path}
      </p>

      {/* Tech stack */}
      {project.tech_stack.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="px-1.5 py-0.5 text-xs rounded bg-white/10 text-gray-300 border border-white/10"
            >
              {techStackIcons[tech.toLowerCase()] || tech.slice(0, 3).toUpperCase()}
            </span>
          ))}
          {project.tech_stack.length > 4 && (
            <span className="px-1.5 py-0.5 text-xs rounded bg-white/10 text-gray-500 border border-white/10">
              +{project.tech_stack.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Tags */}
      {project.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 text-xs rounded-full bg-primary/10 text-primary border border-primary/20"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Last updated and git status */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <span className="text-xs text-gray-500">
          {formatDate(project.updated_at)}
        </span>
        {getGitIndicator()}
      </div>

      {/* Hover glow effect */}
      <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none
        bg-gradient-to-br from-primary/5 to-secondary/5" />
    </div>
  );
};
