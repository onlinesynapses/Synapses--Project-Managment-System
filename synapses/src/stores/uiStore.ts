import { create } from 'zustand';

interface UIState {
  currentView: 'dashboard' | 'project_detail';
  selectedProjectId: string | null;
  isAddDialogOpen: boolean;
  searchQuery: string;
  selectedTags: string[];
  isLoading: boolean;

  // Actions
  setCurrentView: (view: 'dashboard' | 'project_detail') => void;
  setSelectedProjectId: (id: string | null) => void;
  openAddDialog: () => void;
  closeAddDialog: () => void;
  setSearchQuery: (query: string) => void;
  toggleTag: (tag: string) => void;
  clearFilters: () => void;
  setIsLoading: (loading: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  currentView: 'dashboard',
  selectedProjectId: null,
  isAddDialogOpen: false,
  searchQuery: '',
  selectedTags: [],
  isLoading: false,

  setCurrentView: (view) => set({ currentView: view }),
  setSelectedProjectId: (id) => set({
    selectedProjectId: id,
    currentView: id ? 'project_detail' : 'dashboard'
  }),
  openAddDialog: () => set({ isAddDialogOpen: true }),
  closeAddDialog: () => set({ isAddDialogOpen: false }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleTag: (tag) => set((state) => ({
    selectedTags: state.selectedTags.includes(tag)
      ? state.selectedTags.filter((t) => t !== tag)
      : [...state.selectedTags, tag]
  })),
  clearFilters: () => set({ searchQuery: '', selectedTags: [] }),
  setIsLoading: (loading) => set({ isLoading: loading }),
}));
