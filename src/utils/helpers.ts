import axios from 'axios';
import { storage } from './storage';
import type { GitLabCommit, GitLabProject } from '../types';

// Calculate activity level based on last activity
export const calculateActivityLevel = (lastActivityAt: string): 'active' | 'normal' | 'inactive' => {
  const lastActivity = new Date(lastActivityAt);
  const now = new Date();
  const diffDays = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays <= 7) return 'active';
  if (diffDays <= 30) return 'normal';
  return 'inactive';
};

// Format relative time
export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  if (diffDay < 30) return `${diffDay}天前`;
  if (diffMonth < 12) return `${diffMonth}个月前`;
  return `${diffYear}年前`;
};

// Truncate text
export const truncate = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Validate tag name
export const validateTagName = (tagName: string): { valid: boolean; message?: string } => {
  if (!tagName.trim()) {
    return { valid: false, message: 'Tag名称不能为空' };
  }
  // GitLab tag naming rules
  const invalidChars = /[~^: \[\]\*]/;
  if (invalidChars.test(tagName)) {
    return { valid: false, message: 'Tag名称包含非法字符' };
  }
  if (tagName.startsWith('.') || tagName.endsWith('.')) {
    return { valid: false, message: 'Tag名称不能以点开始或结束' };
  }
  if (tagName.includes('..')) {
    return { valid: false, message: 'Tag名称不能包含连续的句号' };
  }
  if (tagName.length > 255) {
    return { valid: false, message: 'Tag名称不能超过255个字符' };
  }
  return { valid: true };
};

// GitLab API helper
export const createGitLabApi = () => {
  const session = storage.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  const api = axios.create({
    baseURL: `${session.gitlab_url}/api/v4`,
    headers: {
      'PRIVATE-TOKEN': session.token,
    },
  });

  return {
    // Get current user
    getCurrentUser: async () => {
      const response = await api.get('/user');
      return response.data;
    },

    // Get all projects with pagination
    getProjects: async (page: number = 1, perPage: number = 100) => {
      const response = await api.get('/projects', {
        params: {
          membership: true,
          per_page: perPage,
          page,
          order_by: 'last_activity_at',
          sort: 'desc',
        },
      });
      return response.data as GitLabProject[];
    },

    // Get last commit for a project
    getLastCommit: async (projectId: number, branch: string = 'main') => {
      try {
        const response = await api.get(`/projects/${projectId}/repository/commits`, {
          params: { ref_name: branch, per_page: 1 },
        });
        return response.data[0] as GitLabCommit;
      } catch {
        // Try with 'master' if 'main' fails
        if (branch === 'main') {
          return api.get(`/projects/${projectId}/repository/commits`, {
            params: { ref_name: 'master', per_page: 1 },
          }).then(res => res.data[0] as GitLabCommit).catch(() => undefined);
        }
        return undefined;
      }
    },

    // Get recent commits
    getCommits: async (projectId: number, branch: string = 'main', limit: number = 5) => {
      try {
        const response = await api.get(`/projects/${projectId}/repository/commits`, {
          params: { ref_name: branch, per_page: limit },
        });
        return response.data as GitLabCommit[];
      } catch {
        return [];
      }
    },

    // Create a tag
    createTag: async (projectId: number, tagName: string, ref: string, message?: string) => {
      const response = await api.post(`/projects/${projectId}/repository/tags`, {
        tag_name: tagName,
        ref,
        message: message || `Tag ${tagName}`,
      });
      return response.data;
    },

    // Check if tag exists
    getTag: async (projectId: number, tagName: string) => {
      try {
        const response = await api.get(`/projects/${projectId}/repository/tags/${tagName}`);
        return response.data;
      } catch {
        return null;
      }
    },
  };
};
