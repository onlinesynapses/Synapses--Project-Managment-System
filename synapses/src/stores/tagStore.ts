import { tagDb } from '@/lib/db';
import type { Tag } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';

interface TagState {
  tags: Tag[];
  selectedTags: string[];
  filterMode: 'AND' | 'OR';
  loadTags: () => Promise<void>;
  createTag: (name: string, color?: string) => Promise<Tag>;
  deleteTag: (id: string) => Promise<void>;
  toggleTag: (tagId: string) => void;
  clearSelectedTags: () => void;
}

const DEFAULT_COLORS = ['#06b6d4', '#10b981', '#d4af37', '#f59e0b', '#ef4444', '#8b5cf6'];

export const useTagStore = create<TagState>((set, get) => ({
  tags: [],
  selectedTags: [],
  filterMode: 'OR',

  loadTags: async () => {
    const tags = await tagDb.getAll();
    set({ tags });
  },

  createTag: async (name, color) => {
    const existing = get().tags.find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;
    const tag: Tag = {
      id: uuidv4(),
      name,
      color: color || DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
      created_at: new Date().toISOString(),
    };
    await tagDb.create(tag);
    set((state) => ({ tags: [...state.tags, tag] }));
    return tag;
  },

  deleteTag: async (id) => {
    await tagDb.delete(id);
    set((state) => ({
      tags: state.tags.filter((t) => t.id !== id),
      selectedTags: state.selectedTags.filter((tid) => tid !== id),
    }));
  },

  toggleTag: (tagId) => {
    set((state) => ({
      selectedTags: state.selectedTags.includes(tagId)
        ? state.selectedTags.filter((id) => id !== tagId)
        : [...state.selectedTags, tagId],
    }));
  },

  clearSelectedTags: () => set({ selectedTags: [] }),
}));
