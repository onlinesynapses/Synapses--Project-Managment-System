import { projectDb } from '@/lib/db';
import { fs, git } from '@/lib/tauri-api';
import type { Project, ProjectStatus } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';

interface ProjectState {
  projects: Project[];
  selectedProjectId: string | null;
  isLoading: boolean;
  error: string | null;
  loadProjects: () => Promise<void>;
  selectProject: (id: string | null) => void;
  addProject: (path: string, name?: string) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  refreshProjectStatus: (id: string) => Promise<void>;
  getProjectById: (id: string) => Project | undefined;
  getProjectsByTag: (tag: string) => Project[];
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  selectedProjectId: null,
  isLoading: false,
  error: null,

  loadProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const projects = await projectDb.getAll();
      set({ projects, isLoading: false });
    } catch (error) {
      set({ error: String(error), isLoading: false });
    }
  },

  selectProject: (id) => set({ selectedProjectId: id }),

  addProject: async (path: string, name?: string) => {
    const projectType = await fs.detectProjectType(path);
    const projectName = name || path.split('/').pop() || path.split('\\').pop() || 'Unnamed';

    const project: Project = {
      id: uuidv4(),
      name: projectName,
      description: '',
      local_path: path,
      remotes: {},
      container: {
        dockerfile_path: projectType.has_dockerfile ? 'Dockerfile' : undefined,
        compose_file: projectType.has_compose ? 'docker-compose.yml' : undefined,
      },
      tags: [],
      dependencies: [],
      tech_stack: [...projectType.languages, ...projectType.frameworks],
      context: {
        summary: '',
        architecture: '',
        current_state: '',
        gaps: [],
        next_actions: [],
        ai_prompt: '',
        last_updated: new Date().toISOString(),
      },
      status: 'unknown',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await projectDb.create(project);

    if (projectType.has_git) {
      try {
        const gitStatus = await git.status(path);
        if (gitStatus.clean) project.status = 'clean';
        else if (gitStatus.uncommitted > 0) project.status = 'dirty';
        else if (gitStatus.ahead > 0) project.status = 'unsynced';
        await projectDb.update(project.id, { status: project.status });
      } catch (e) { }
    }

    set((state) => ({ projects: [...state.projects, project] }));
    return project;
  },

  updateProject: async (id, updates) => {
    await projectDb.update(id, updates);
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p
      ),
    }));
  },

  deleteProject: async (id) => {
    await projectDb.delete(id);
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      selectedProjectId: state.selectedProjectId === id ? null : state.selectedProjectId,
    }));
  },

  refreshProjectStatus: async (id) => {
    const project = get().projects.find((p) => p.id === id);
    if (!project) return;
    try {
      const gitStatus = await git.status(project.local_path);
      let newStatus: ProjectStatus = 'unknown';
      if (gitStatus.clean) newStatus = 'clean';
      else if (gitStatus.uncommitted > 0) newStatus = 'dirty';
      else if (gitStatus.ahead > 0) newStatus = 'unsynced';
      if (newStatus !== project.status) {
        await projectDb.update(id, { status: newStatus });
        set((state) => ({
          projects: state.projects.map((p) => p.id === id ? { ...p, status: newStatus } : p),
        }));
      }
    } catch (e) { }
  },

  getProjectById: (id) => get().projects.find((p) => p.id === id),
  getProjectsByTag: (tag) => get().projects.filter((p) => p.tags.includes(tag)),
}));
