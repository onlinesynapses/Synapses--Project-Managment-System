import { fs } from '@/lib/tauri-api';
import { useProjectStore } from '@/stores/projectStore';
import { useUIStore } from '@/stores/uiStore';
import type { ProjectType } from '@/types';
import { open } from '@tauri-apps/plugin-dialog';
import React, { useState } from 'react';

export const AddProjectDialog: React.FC = () => {
  const { isAddDialogOpen, closeAddDialog } = useUIStore();
  const { addProject } = useProjectStore();

  const [step, setStep] = useState<'path' | 'details' | 'loading' | 'complete'>('path');
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [projectType, setProjectType] = useState<ProjectType | null>(null);
  const [detectedRemotes, setDetectedRemotes] = useState<{ github?: string; gitlab?: string }>({});

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectPath = async () => {
    try {
      const path = await open({
        directory: true,
        multiple: false,
        title: 'Select project directory',
      });

      if (path) {
        setSelectedPath(path);
        setStep('loading');

        // Detect project type
        const type = await fs.detectProjectType(path);
        setProjectType(type);

        // Try to detect git remotes
        const remotes: { github?: string; gitlab?: string } = {};
        try {
          // This would need to be implemented in the Tauri backend
          remotes.github = undefined;
        } catch { }
        setDetectedRemotes(remotes);

        // Pre-fill form
        const pathName = path.split('/').pop()?.split('\\').pop() || 'Unnamed';
        setName(pathName);
        setDescription('');
        setTags('');

        setStep('details');
      }
    } catch (err) {
      setError(String(err));
      setStep('path');
    }
  };

  const handleSubmit = async () => {
    if (!selectedPath) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await addProject(selectedPath, name);

      // Would update with description and tags here
      // This requires modifying addProject to accept full project data

      setStep('complete');
      setTimeout(() => {
        closeAddDialog();
        setStep('path');
        setSelectedPath(null);
        setProjectType(null);
      }, 1500);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    closeAddDialog();
    setStep('path');
    setSelectedPath(null);
    setProjectType(null);
    setError(null);
  };

  if (!isAddDialogOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-100">Add New Project</h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'path' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <p className="text-gray-400 mb-6">Select a directory to add as a project</p>
              <button
                onClick={handleSelectPath}
                className="px-6 py-3 bg-primary/20 border border-primary/50 rounded-lg text-primary font-medium
                  hover:bg-primary/30 hover:border-primary transition-all"
              >
                Choose Directory
              </button>
            </div>
          )}

          {step === 'loading' && (
            <div className="text-center py-8">
              <div className="w-8 h-8 mx-auto mb-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-gray-400">Detecting project type...</p>
            </div>
          )}

          {step === 'details' && (
            <div className="space-y-4">
              {/* Detected info */}
              {projectType && (
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-gray-500 mb-2">Detected</p>
                  <div className="flex flex-wrap gap-2">
                    {projectType.languages.map((lang) => (
                      <span key={lang} className="px-2 py-0.5 text-xs rounded bg-secondary/20 text-secondary border border-secondary/30">
                        {lang}
                      </span>
                    ))}
                    {projectType.frameworks.map((fw) => (
                      <span key={fw} className="px-2 py-0.5 text-xs rounded bg-primary/20 text-primary border border-primary/30">
                        {fw}
                      </span>
                    ))}
                    {projectType.has_dockerfile && (
                      <span className="px-2 py-0.5 text-xs rounded bg-accent/20 text-accent border border-accent/30">
                        Docker
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Path display */}
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                <p className="text-xs text-gray-500">Path</p>
                <p className="text-sm text-gray-300 truncate">{selectedPath}</p>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                    placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                    placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g., frontend, react, ui"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                    placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}
            </div>
          )}

          {step === 'complete' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/20 border border-secondary/50 flex items-center justify-center">
                <svg className="w-8 h-8 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-100 font-medium">Project Added!</p>
              <p className="text-gray-500 text-sm mt-1">Redirecting...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'details' && (
          <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !name.trim()}
              className="px-4 py-2 bg-primary/20 border border-primary/50 rounded-lg text-primary font-medium
                hover:bg-primary/30 hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Project'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
