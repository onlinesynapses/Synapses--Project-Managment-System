export interface Project {
  id: string;
  name: string;
  description: string;
  local_path: string;
  remotes: {
    github?: { owner: string; repo: string; token_key: string };
    gitlab?: { namespace: string; project: string; token_key: string };
    dockerhub?: { username: string; image: string };
  };
  container: {
    podman_image?: string;
    dockerfile_path?: string;
    compose_file?: string;
  };
  tags: string[];
  dependencies: string[];
  tech_stack: string[];
  context: ProjectContext;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectContext {
  summary: string;
  architecture: string;
  current_state: string;
  gaps: string[];
  next_actions: string[];
  ai_prompt: string;
  last_updated: string;
}

export type ProjectStatus =
  | 'clean'
  | 'dirty'
  | 'unsynced'
  | 'building'
  | 'failed'
  | 'unknown';

export interface BuildResult {
  id: string;
  project_id: string;
  type: 'build' | 'test' | 'lint';
  status: 'pass' | 'fail' | 'running';
  output: string;
  exit_code: number;
  duration_ms: number;
  timestamp: string;
}

export interface SyncEvent {
  id: string;
  project_id: string;
  action: 'push' | 'pull' | 'commit' | 'fetch';
  status: 'success' | 'failed';
  message: string;
  timestamp: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Dependency {
  from_project_id: string;
  to_project_id: string;
  type: 'depends_on' | 'feeds_into' | 'shares_code' | 'custom';
  label?: string;
}

export interface GitStatus {
  branch: string;
  ahead: number;
  behind: number;
  uncommitted: number;
  untracked: number;
  modified: string[];
  staged: string[];
  clean: boolean;
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: string;
}

export interface PodmanImage {
  id: string;
  repository: string;
  tag: string;
  created: string;
  size: string;
}

export interface DirEntry {
  name: string;
  path: string;
  is_dir: boolean;
  is_file: boolean;
  is_symlink: boolean;
}

export interface ProjectType {
  has_git: boolean;
  has_dockerfile: boolean;
  has_compose: boolean;
  package_manager: string | null;
  languages: string[];
  frameworks: string[];
}

export interface CommandResult {
  success: boolean;
  stdout: string;
  stderr: string;
  exit_code: number;
}
