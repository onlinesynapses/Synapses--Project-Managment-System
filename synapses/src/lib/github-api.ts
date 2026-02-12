/**
 * GitHub API Client
 * Handles GitHub API operations with token from OS keyring
 */

import { secrets } from './tauri-api';

const GITHUB_API_BASE = 'https://api.github.com';

interface GitHubToken {
  owner: string;
  repo: string;
  token_key: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  html_url: string;
  default_branch: string;
  updated_at: string;
}

interface GitHubBranch {
  name: string;
  commit: {
    sha: string;
    url: string;
  };
  protected: boolean;
}

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      email: string;
      date: string;
    };
  };
  html_url: string;
  author: {
    login: string;
    avatar_url: string;
  } | null;
}

export class GitHubClient {
  private tokenKey: string;
  private owner: string;
  private repo: string;

  constructor(config: GitHubToken) {
    this.tokenKey = config.token_key;
    this.owner = config.owner;
    this.repo = config.repo;
  }

  private async getHeaders(): Promise<Headers> {
    const token = await secrets.get(this.tokenKey);
    const headers = new Headers();
    headers.set('Accept', 'application/vnd.github.v3+json');
    headers.set('User-Agent', 'Synapses');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  async getRepository(): Promise<GitHubRepo> {
    const headers = await this.getHeaders();
    const response = await fetch(`${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  async getBranches(): Promise<GitHubBranch[]> {
    const headers = await this.getHeaders();
    const response = await fetch(`${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/branches`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  async getCommits(limit: number = 10): Promise<GitHubCommit[]> {
    const headers = await this.getHeaders();
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/commits?per_page=${limit}`,
      { headers }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  async createBranch(name: string, fromSha: string): Promise<GitHubBranch> {
    const headers = await this.getHeaders();
    headers.set('Content-Type', 'application/json');

    const response = await fetch(`${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/git/refs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ref: `refs/heads/${name}`,
        sha: fromSha,
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  async createPullRequest(title: string, body: string, head: string, base: string = 'main') {
    const headers = await this.getHeaders();
    headers.set('Content-Type', 'application/json');

    const response = await fetch(`${GITHUB_API_BASE}/repos/${this.owner}/${this.repo}/pulls`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, body, head, base }),
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  static async validateToken(token: string): Promise<boolean> {
    return await secrets.validateGithub(token);
  }
}
