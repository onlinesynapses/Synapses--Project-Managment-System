import { buildDb } from '@/lib/db';
import type { BuildResult } from '@/types';
import { create } from 'zustand';

interface BuildState {
  builds: Record<string, BuildResult[]>;
  activeBuilds: Record<string, boolean>;
  loadBuilds: (projectId: string) => Promise<void>;
  addBuild: (build: Omit<BuildResult, 'timestamp'>) => Promise<void>;
  setBuilding: (projectId: string, isBuilding: boolean) => void;
  canPush: (projectId: string) => boolean;
}

export const useBuildStore = create<BuildState>((set, get) => ({
  builds: {},
  activeBuilds: {},

  loadBuilds: async (projectId) => {
    const builds = await buildDb.getByProject(projectId, 10);
    set((state) => ({ builds: { ...state.builds, [projectId]: builds } }));
  },

  addBuild: async (build) => {
    await buildDb.create(build);
    const builds = await buildDb.getByProject(build.project_id, 10);
    set((state) => ({ builds: { ...state.builds, [build.project_id]: builds } }));
  },

  setBuilding: (projectId, isBuilding) => {
    set((state) => ({ activeBuilds: { ...state.activeBuilds, [projectId]: isBuilding } }));
  },

  canPush: (projectId) => {
    const builds = get().builds[projectId] || [];
    const latest = builds[0];
    if (!latest || latest.status === 'running') return false;
    return latest.status === 'pass';
  },
}));
