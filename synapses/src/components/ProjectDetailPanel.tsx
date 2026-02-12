import { useProjectStore } from '@/stores/projectStore';
import { useUIStore } from '@/stores/uiStore';
import type { Project } from '@/types';
import React, { useEffect, useState } from 'react';

export const ProjectDetailPanel: React.FC = () => {
  const { selectedProjectId, setSelectedProjectId } = useUIStore();
  const { getProjectById, updateProject } = useProjectStore();

  const project = getProjectById(selectedProjectId || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<Project>>({});
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description,
        tech_stack: [...project.tech_stack],
        tags: [...project.tags],
        context: { ...project.context },
      });
    }
  }, [project]);

  if (!project || !selectedProjectId) return null;

  const handleClose = () => {
    setSelectedProjectId(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProject(project.id, formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), newTag.trim()],
      });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((t) => t !== tag) || [],
    });
  };

  const generateAiPrompt = () => {
    const { context } = project;
    const prompt = `Project: ${project.name}

SUMMARY:
${context.summary || 'Not provided'}

ARCHITECTURE:
${context.architecture || 'Not provided'}

CURRENT STATE:
${context.current_state || 'Not provided'}

KNOWN GAPS:
${context.gaps?.map(g => `- ${g}`).join('\n') || 'None identified'}

NEXT ACTIONS:
${context.next_actions?.map(a => `- ${a}`).join('\n') || 'None planned'}

Please analyze this project context and provide recommendations.`;

    setFormData({
      ...formData,
      context: {
        ...formData.context!,
        ai_prompt: prompt,
      },
    });
  };

  const handleContextChange = (field: string, value: string | string[]) => {
    setFormData({
      ...formData,
      context: {
        ...formData.context!,
        [field]: value,
      },
    });
  };

  const contextFields: { key: keyof ProjectContext; label: string; placeholder: string; isArray?: boolean }[] = [
    { key: 'summary', label: 'Summary', placeholder: 'Brief description of the project...' },
    { key: 'architecture', label: 'Architecture', placeholder: 'High-level architecture overview...' },
    { key: 'current_state', label: 'Current State', placeholder: 'Current development status...' },
    { key: 'gaps', label: 'Known Gaps', placeholder: 'Press Enter to add a gap...', isArray: true },
    { key: 'next_actions', label: 'Next Actions', placeholder: 'Press Enter to add an action...', isArray: true },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        onClick={handleClose}
      />

      {/* Slide-in panel */}
      <div className="fixed top-0 right-0 h-full w-full max-w-xl bg-[#0a0a0a] border-l border-white/10
        shadow-2xl z-50 overflow-hidden flex flex-col">

        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleClose}
              className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-gray-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-lg font-semibold text-gray-100">
              {isEditing ? 'Edit Project' : project.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 text-sm bg-primary/20 border border-primary/50 rounded-lg text-primary
                  hover:bg-primary/30 hover:border-primary transition-all"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-sm rounded-lg text-gray-400 hover:text-gray-200
                    hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-3 py-1.5 text-sm bg-secondary/20 border border-secondary/50 rounded-lg text-secondary
                    hover:bg-secondary/30 hover:border-secondary transition-all disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Basic info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                    focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                />
              ) : (
                <p className="text-gray-200">{project.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              {isEditing ? (
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                    focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none"
                />
              ) : (
                <p className="text-gray-400">{project.description || 'No description'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Local Path</label>
              <p className="text-sm text-gray-500 font-mono truncate">{project.local_path}</p>
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Tech Stack</label>
            {isEditing ? (
              <div className="flex flex-wrap gap-2">
                {formData.tech_stack?.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 text-xs rounded bg-primary/20 text-primary border border-primary/30"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 text-xs rounded bg-primary/20 text-primary border border-primary/30"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Tags</label>
            {isEditing ? (
              <>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs rounded-full bg-secondary/20 text-secondary
                        border border-secondary/30 flex items-center gap-1"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-red-400"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Add tag..."
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                      placeholder-gray-500 focus:outline-none focus:border-primary/50"
                  />
                  <button
                    onClick={handleAddTag}
                    className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-gray-300
                      hover:bg-white/20 hover:border-white/30 transition-all"
                  >
                    Add
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 text-xs rounded-full bg-secondary/20 text-secondary
                      border border-secondary/30"
                  >
                    {tag}
                  </span>
                ))}
                {project.tags.length === 0 && (
                  <p className="text-sm text-gray-600">No tags</p>
                )}
              </div>
            )}
          </div>

          {/* Context sections */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-300">Context</h3>
              {!isEditing && (
                <button
                  onClick={generateAiPrompt}
                  className="px-2 py-1 text-xs bg-accent/20 border border-accent/30 rounded text-accent
                    hover:bg-accent/30 hover:border-accent/50 transition-all"
                >
                  Generate AI Prompt
                </button>
              )}
            </div>

            {contextFields.map(({ key, label, placeholder, isArray }) => (
              <div key={key}>
                <label className="block text-sm text-gray-400 mb-1">{label}</label>
                {isEditing ? (
                  isArray ? (
                    <textarea
                      value={formData.context?.[key]?.join('\n') || ''}
                      onChange={(e) => handleContextChange(key, e.target.value.split('\n').filter(Boolean))}
                      placeholder={placeholder}
                      rows={3}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                        placeholder-gray-500 focus:outline-none focus:border-primary/50 resize-none"
                    />
                  ) : (
                    <textarea
                      value={formData.context?.[key] || ''}
                      onChange={(e) => handleContextChange(key, e.target.value)}
                      placeholder={placeholder}
                      rows={3}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-100
                        placeholder-gray-500 focus:outline-none focus:border-primary/50 resize-none"
                    />
                  )
                ) : (
                  <div className="text-sm text-gray-400 whitespace-pre-wrap">
                    {isArray
                      ? project.context[key]?.map((item: string) => `• ${item}`).join('\n') || 'None'
                      : project.context[key] || 'Not provided'}
                  </div>
                )}
              </div>
            ))}

            {/* AI Prompt output */}
            {formData.context?.ai_prompt && (
              <div>
                <label className="block text-sm text-gray-400 mb-1">AI Prompt</label>
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                  <pre className="text-xs text-gray-300 whitespace-pre-wrap font-mono">
                    {formData.context.ai_prompt}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Dependencies */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Dependencies</label>
            <div className="space-y-1">
              {project.dependencies.map((dep, idx) => (
                <div
                  key={idx}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300"
                >
                  {dep}
                </div>
              ))}
              {project.dependencies.length === 0 && (
                <p className="text-sm text-gray-600">No dependencies</p>
              )}
            </div>
          </div>

          {/* Status info */}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Status</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${project.status === 'clean' ? 'bg-secondary/20 text-secondary' :
                  project.status === 'dirty' ? 'bg-accent/20 text-accent' :
                    project.status === 'unsynced' ? 'bg-primary/20 text-primary' :
                      'bg-gray-500/20 text-gray-400'
                }`}>
                {project.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Last updated: {new Date(project.updated_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
