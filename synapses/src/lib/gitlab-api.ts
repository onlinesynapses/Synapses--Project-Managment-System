/**
 * GitLab API Client
 * Handles GitLab API operations with token from OS keyring
 */

import { secrets } from './tauri-api';

interface GitLabConfig {
  baseUrl?: string;
  namespace: string;
  project: string;
  token_key: string;
}

interface GitLabProject {
  id: number;
  name: string;
  path_with_namespace: string;
  description: string | null;
  visibility: string;
  web_url: string;
  default_branch: string;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

interface GitLabBranch {
  name: string;
  merged: boolean;
  protected: boolean;
  default: boolean;
  developers_can_push: boolean;
  developers_can_merge: boolean;
  can_push: boolean;
  commit: {
    id: string;
    short_id: string;
    message: string;
    author_name: string;
    author_email: string;
    created_at: string;
  };
}

interface GitLabCommit {
  id: string;
  short_id: string;
  title: string;
  message: string;
  author_name: string;
  author_email: string;
  created_at: string;
  web_url: string;
}

interface GitLabMR {
  id: number;
  iid: number;
  title: string;
  description: string;
  state: string;
  source_branch: string;
  target_branch: string;
  web_url: string;
  created_at: string;
  updated_at: string;
}

export class GitLabClient {
  private tokenKey: string;
  private baseUrl: string;
  private namespace: string;
  private project: string;
  private projectId: string;

  constructor(config: GitLabConfig) {
    this.tokenKey = config.token_key;
    this.baseUrl = config.baseUrl || 'https://gitlab.com';
    this.namespace = config.namespace;
    this.project = config.project;
    this.projectId = encodeURIComponent(`${config.namespace}/${config.project}`);
  }

  private async getHeaders(): Promise<Headers> {
    const token = await secrets.get(this.tokenKey);
    const headers = new Headers();
    headers.set('Accept', 'application/json');
    headers.set('User-Agent', 'Synapses');
    if (token) {
      headers.set('PRIVATE-TOKEN', token);
    }
    return headers;
  }

  private async getProjectId(): Promise<number> {
    const project = await this.getProject();
    return project.id;
  }

  async getProject(): Promise<GitLabProject> {
    const headers = await this.getHeaders();
    const response = await fetch(`${this.baseUrl}/api/v4/projects/${this.projectId}`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async getBranches(): Promise<GitLabBranch[]> {
    const headers = await this.getHeaders();
    const projectId = await this.getProjectId();
    const response = await fetch(
      `${this.baseUrl}/api/v4/projects/${projectId}/repository/branches`,
      { headers }
    );

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async getCommits(limit: number = 10): Promise<GitLabCommit[]> {
    const headers = await this.getHeaders();
    const projectId = await this.getProjectId();
    const response = await fetch(
      `${this.baseUrl}/api/v4/projects/${projectId}/repository/commits?per_page=${limit}`,
      { headers }
    );

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async createBranch(name: string, fromBranch: string): Promise<GitLabBranch> {
    const headers = await this.getHeaders();
    headers.set('Content-Type', 'application/json');
    const projectId = await this.getProjectId();

    const response = await fetch(
      `${this.baseUrl}/api/v4/projects/${projectId}/repository/branches`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          branch_name: name,
          ref: fromBranch,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async createMR(
    title: string,
    sourceBranch: string,
    targetBranch: string = 'main',
    description?: string
  ): Promise<GitLabMR> {
    const headers = await this.getHeaders();
    headers.set('Content-Type', 'application/json');
    const projectId = await this.getProjectId();

    const response = await fetch(
      `${this.baseUrl}/api/v4/projects/${projectId}/merge_requests`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title,
          source_branch: sourceBranch,
          target_branch: targetBranch,
          description,
          remove_source_branch: true,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async getMRs(state?: 'opened' | 'closed' | 'merged'): Promise<GitLabMR[]> {
    const headers = await this.getHeaders();
    const projectId = await this.getProjectId();
    let url = `${this.baseUrl}/api/v4/projects/${projectId}/merge_requests?per_page=20`;
    if (state) {
      url += `&state=${state}`;
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    return response.json();
  }

  async getPipelineStatus(): Promise<unknown> {
    const headers = await this.getHeaders();
    const projectId = await this.getProjectId();

    const response = await fetch(
      `${this.baseUrl}/api/v4/projects/${projectId}/pipelines`,
      { headers }
    );

    if (!response.ok) {
      throw new Error(`GitLab API error: ${response.status}`);
    }

    const pipelines = await response.json();
    return pipelines[0] || null;
  }

  static async validateToken(token: string, baseUrl?: string): Promise<boolean> {
    return await secrets.validateGitlab(token, baseUrl);
  }
}
