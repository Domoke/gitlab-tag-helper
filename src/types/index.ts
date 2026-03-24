export interface GitLabCommit {
  id: string;
  message: string;
  author_name: string;
  author_email: string;
  created_at: string;
  short_id: string;
}

export interface GitLabProject {
  id: number;
  name: string;
  path_with_namespace: string;
  description: string | null;
  web_url: string;
  last_activity_at: string;
  default_branch: string;
  last_commit?: GitLabCommit;
  commits_count?: number;
  activity_level: 'active' | 'normal' | 'inactive';
}

export interface TagOperation {
  id: string;
  tag_name: string;
  timestamp: string;
  user: {
    name: string;
    email: string;
  };
  projects: Array<{
    project_id: number;
    project_name: string;
    status: 'success' | 'failed' | 'exists';
    message?: string;
    commit_sha?: string;
  }>;
  note?: string;
}

export interface Session {
  gitlab_url: string;
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    avatar_url?: string;
  };
  login_at: string;
}

export type SortOption = 'activity' | 'name' | 'updated';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}
