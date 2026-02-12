import { useProjectStore } from '@/stores/projectStore';
import { useUIStore } from '@/stores/uiStore';
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { searchQuery, setSearchQuery, selectedTags, toggleTag, openAddDialog } = useUIStore();
  const { projects } = useProjectStore();

  // Extract all unique tags from projects
  const allTags = React.useMemo(() => {
    const tags = new Set<string>();
    projects.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [projects]);

  // Circuit SVG pattern as background
  const CircuitPattern = () => (
    <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="circuit" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M10 10 L25 10 L25 5 M25 10 L25 25 L35 25 M35 25 L35 10 L50 10 M50 10 L50 25 L60 25 M60 25 L60 40 L75 40 M75 40 L75 25 L90 25 M90 25 L90 40 L95 40"
            fill="none" stroke="#06b6d4" strokeWidth="0.5" />
          <circle cx="10" cy="10" r="1.5" fill="#10b981" />
          <circle cx="25" cy="10" r="1" fill="#06b6d4" />
          <circle cx="35" cy="25" r="1" fill="#10b981" />
          <circle cx="50" cy="10" r="1" fill="#06b6d4" />
          <circle cx="60" cy="25" r="1" fill="#10b981" />
          <circle cx="75" cy="40" r="1" fill="#06b6d4" />
          <circle cx="90" cy="25" r="1" fill="#10b981" />
          <circle cx="95" cy="40" r="1" fill="#d4af37" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" fill="url(#circuit)" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex">
      {/* Background pattern */}
      <div className="fixed inset-0 pointer-events-none">
        <CircuitPattern />
      </div>

      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-white/10 bg-black/30 backdrop-blur-xl relative z-10">
        <div className="p-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Synapses
          </h1>
          <p className="text-xs text-gray-500 mt-1">Project Registry</p>
        </div>

        {/* Search input */}
        <div className="px-4 mb-4">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm
              placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1
              focus:ring-primary/50 transition-all"
          />
        </div>

        {/* Tag filter */}
        <div className="px-4 mb-4">
          <p className="text-xs text-gray-500 mb-2">Filter by tags</p>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-0.5 text-xs rounded-full border transition-all ${selectedTags.includes(tag)
                    ? 'bg-primary/20 border-primary/50 text-primary'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                  }`}
              >
                {tag}
              </button>
            ))}
            {allTags.length === 0 && (
              <p className="text-xs text-gray-600">No tags yet</p>
            )}
          </div>
        </div>

        {/* Project count */}
        <div className="px-4 py-2 border-t border-white/10">
          <p className="text-xs text-gray-500">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Add button */}
        <div className="absolute bottom-4 left-0 right-0 px-4">
          <button
            onClick={openAddDialog}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-primary/20 to-secondary/20
              border border-primary/30 rounded-lg text-sm font-medium text-primary
              hover:from-primary/30 hover:to-secondary/30 hover:border-primary/50
              transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Project
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 relative z-10 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
