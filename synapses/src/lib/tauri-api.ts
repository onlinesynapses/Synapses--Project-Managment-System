import type {
  CommandResult,
  DirEntry,
  GitCommit,
  GitStatus,
  PodmanImage,
  ProjectType,
} from '@/types';
import { invoke } from '@tauri-apps/api/core';

export const fs = {
  readDir: (path: string): Promise<DirEntry[]> => invoke('read_dir', { path }),
  pathExists: (path: string): Promise<boolean> => invoke('path_exists', { path }),
  detectProjectType: (path: string): Promise<ProjectType> => invoke('detect_project_type', { path }),
};

export const git = {
  status: (path: string): Promise<GitStatus> => invoke('git_status', { path }),
  commit: (path: string, message: string): Promise<void> => invoke('git_commit', { path, message }),
  push: (path: string, remote: string, branch: string): Promise<void> =>
    invoke('git_push', { path, remote, branch }),
  pull: (path: string): Promise<string> => invoke('git_pull', { path }),
  fetch: (path: string): Promise<void> => invoke('git_fetch', { path }),
  log: (path: string, limit: number): Promise<GitCommit[]> => invoke('git_log', { path, limit }),
  diff: (path: string): Promise<string> => invoke('git_diff', { path }),
  init: (path: string): Promise<void> => invoke('git_init', { path }),
  addRemote: (path: string, name: string, url: string): Promise<void> =>
    invoke('git_add_remote', { path, name, url }),
};

export const podman = {
  available: (): Promise<boolean> => invoke('podman_available'),
  build: (path: string, dockerfile: string, tag: string): Promise<CommandResult> =>
    invoke('podman_build', { path, dockerfile, tag }),
  run: (image: string, command: string): Promise<CommandResult> =>
    invoke('podman_run', { image, command }),
  test: (path: string, image: string): Promise<CommandResult> =>
    invoke('podman_test', { path, image }),
  images: (): Promise<PodmanImage[]> => invoke('podman_images'),
};

export const shell = {
  run: (cwd: string, command: string, args: string[]): Promise<CommandResult> =>
    invoke('run_command', { cwd, command, args }),
  stream: (cwd: string, command: string, args: string[]): Promise<string> =>
    invoke('stream_command', { cwd, command, args }),
};

export const secrets = {
  store: (key: string, value: string): Promise<void> => invoke('store_secret', { key, value }),
  get: (key: string): Promise<string | null> => invoke('get_secret', { key }),
  delete: (key: string): Promise<void> => invoke('delete_secret', { key }),
  validateGithub: (token: string): Promise<boolean> => invoke('validate_github_token', { token }),
  validateGitlab: (token: string, baseUrl?: string): Promise<boolean> =>
    invoke('validate_gitlab_token', { token, baseUrl }),
};
