import { useEffect, useMemo } from 'react';
import { AddProjectDialog } from './components/AddProjectDialog';
import { Layout } from './components/Layout';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailPanel } from './components/ProjectDetailPanel';
import { useStatusPolling } from './hooks/useStatusPolling';
import { useProjectStore, useTagStore, useUIStore } from './stores';

function App() {
  const { projects, loadProjects, isLoading } = useProjectStore();
  const { loadTags } = useTagStore();
  const { searchQuery, selectedTags, currentView } = useUIStore();

  // Initialize status polling (30 second interval)
  useStatusPolling(30000);

  useEffect(() => {
    loadProjects();
    loadTags();
  }, []);

  // Filter projects based on search and tags
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // Search filter
      const matchesSearch = searchQuery === '' ||
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.local_path.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tech_stack.some((tech) => tech.toLowerCase().includes(searchQuery.toLowerCase()));

      // Tag filter
      const matchesTags = selectedTags.length === 0 ||
        selectedTags.every((tag) => project.tags.includes(tag));

      return matchesSearch && matchesTags;
    });
  }, [projects, searchQuery, selectedTags]);

  // Group projects by first letter for quick navigation
  const groupedProjects = useMemo(() => {
    const groups: Record<string, typeof filteredProjects> = {};
    filteredProjects.forEach((project) => {
      const letter = project.name.charAt(0).toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(project);
    });
    return groups;
  }, [filteredProjects]);

  // Calculate stats
  const stats = useMemo(() => ({
    total: projects.length,
    clean: projects.filter((p) => p.status === 'clean').length,
    dirty: projects.filter((p) => p.status === 'dirty').length,
    unsynced: projects.filter((p) => p.status === 'unsynced').length,
    unknown: projects.filter((p) => p.status === 'unknown').length,
  }), [projects]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-primary font-mono">Initializing Synapses...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      {/* Dashboard view */}
      {currentView === 'dashboard' && (
        <div className="space-y-6">
          {/* Stats overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <p className="text-2xl font-mono font-bold text-gray-100">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">Total Projects</p>
            </div>
            <div className="p-4 rounded-xl border border-secondary/20 bg-secondary/10 backdrop-blur-sm">
              <p className="text-2xl font-mono font-bold text-secondary">{stats.clean}</p>
              <p className="text-xs text-gray-500 mt-1">Clean</p>
            </div>
            <div className="p-4 rounded-xl border border-accent/20 bg-accent/10 backdrop-blur-sm">
              <p className="text-2xl font-mono font-bold text-accent">{stats.dirty}</p>
              <p className="text-xs text-gray-500 mt-1">Dirty</p>
            </div>
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/10 backdrop-blur-sm">
              <p className="text-2xl font-mono font-bold text-primary">{stats.unsynced}</p>
              <p className="text-xs text-gray-500 mt-1">Unsynced</p>
            </div>
            <div className="p-4 rounded-xl border border-gray-700/50 bg-gray-800/30 backdrop-blur-sm hidden lg:block">
              <p className="text-2xl font-mono font-bold text-gray-400">{stats.unknown}</p>
              <p className="text-xs text-gray-500 mt-1">Unknown</p>
            </div>
          </div>

          {/* Projects grid */}
          {filteredProjects.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-300 mb-2">No projects found</h3>
              <p className="text-gray-500 text-sm mb-4">
                {searchQuery || selectedTags.length > 0
                  ? 'Try adjusting your filters'
                  : 'Add your first project to get started'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dialogs and panels */}
      <AddProjectDialog />
      <ProjectDetailPanel />
    </Layout>
  );
}

export default App;
