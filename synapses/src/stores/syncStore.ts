import { syncDb } from '@/lib/db';
import type { SyncEvent } from '@/types';
import { create } from 'zustand';

interface SyncState {
  events: Record<string, SyncEvent[]>;
  globalEvents: SyncEvent[];
  loadEvents: (projectId: string) => Promise<void>;
  loadGlobalEvents: () => Promise<void>;
  addEvent: (event: Omit<SyncEvent, 'timestamp'>) => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  events: {},
  globalEvents: [],

  loadEvents: async (projectId) => {
    const events = await syncDb.getByProject(projectId, 10);
    set((state) => ({ events: { ...state.events, [projectId]: events } }));
  },

  loadGlobalEvents: async () => {
    const events = await syncDb.getAll(50);
    set({ globalEvents: events });
  },

  addEvent: async (event) => {
    await syncDb.create(event);
    await get().loadEvents(event.project_id);
    await get().loadGlobalEvents();
  },
}));
