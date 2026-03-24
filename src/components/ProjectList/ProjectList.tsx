import { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Search, ChevronDown, ChevronUp, GitCommit, User, GitBranch } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { createGitLabApi, calculateActivityLevel, formatRelativeTime, truncate } from '../../utils/helpers';
import type { GitLabCommit, GitLabProject } from '../../types';

interface ProjectCardProps {
  project: GitLabProject;
  isSelected: boolean;
  onToggle: () => void;
}

function ProjectCard({ project, isSelected, onToggle }: ProjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [recentCommits, setRecentCommits] = useState<GitLabCommit[]>([]);
  const [loadingCommits, setLoadingCommits] = useState(false);

  const activityColors = {
    active: 'bg-green-500',
    normal: 'bg-yellow-500',
    inactive: 'bg-gray-400',
  };

  const activityLabels = {
    active: '活跃',
    normal: '一般',
    inactive: '不活跃',
  };

  const handleExpand = async () => {
    if (!isExpanded && recentCommits.length === 0) {
      setLoadingCommits(true);
      try {
        const api = createGitLabApi();
        const commits = await api.getCommits(project.id, project.default_branch, 5);
        setRecentCommits(commits);
      } catch {
        // Silent fail
      } finally {
        setLoadingCommits(false);
      }
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`bg-white rounded-lg border transition-all ${
      isSelected ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20' : 'border-[var(--border)] hover:shadow-md'
    }`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <label className="flex items-center cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggle}
              className="w-5 h-5 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]"
            />
          </label>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className={`w-2.5 h-2.5 rounded-full ${activityColors[project.activity_level]}`} />
              <a
                href={project.web_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--primary)] font-semibold hover:underline line-clamp-1"
              >
                {project.name}
              </a>
              <span className="text-xs px-2 py-0.5 bg-gray-100 text-[var(--text-muted)] rounded-full">
                {activityLabels[project.activity_level]}
              </span>
              <span className="text-sm text-[var(--text-muted)] ml-auto">
                {formatRelativeTime(project.last_activity_at)}
              </span>
            </div>
            
            {project.description && (
              <p className="text-sm text-[var(--text-muted)] mt-1 line-clamp-1">
                {project.description}
              </p>
            )}
            
            {project.last_commit && (
              <div className="mt-3 flex items-center gap-4 text-sm text-[var(--text-body)]">
                <div className="flex items-center gap-1.5">
                  <GitCommit className="w-4 h-4 text-[var(--text-muted)]" />
                  <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                    {project.last_commit.short_id}
                  </span>
                  <span className="line-clamp-1">{truncate(project.last_commit.message, 50)}</span>
                </div>
              </div>
            )}
            
            <div className="mt-2 flex items-center gap-4 text-xs text-[var(--text-muted)]">
              {project.last_commit && (
                <>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {project.last_commit.author_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitBranch className="w-3 h-3" />
                    {project.default_branch}
                  </span>
                </>
              )}
            </div>
          </div>
          
          <button
            onClick={handleExpand}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
            )}
          </button>
        </div>
        
        {/* Expanded commits */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-[var(--border)] animate-fade-in">
            <h4 className="text-sm font-medium text-[var(--text-body)] mb-3">最近提交</h4>
            {loadingCommits ? (
              <div className="flex items-center justify-center py-4">
                <svg className="animate-spin h-5 w-5 text-[var(--primary)]" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : (
              <div className="space-y-2">
                {recentCommits.length > 0 ? (
                  recentCommits.map((commit, index) => (
                    <div key={commit.id} className="flex items-start gap-2 text-sm">
                      <span className="text-[var(--text-muted)] text-xs mt-0.5">{index + 1}.</span>
                      <div className="flex-1">
                        <p className="text-[var(--text-body)]">{truncate(commit.message, 60)}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {commit.author_name} · {formatRelativeTime(commit.created_at)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">暂无提交记录</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectList() {
  const {
    projects,
    selectedProjects,
    isLoading,
    error,
    setProjects,
    setLoading,
    setError,
    toggleProject,
    selectAll,
    deselectAll,
    searchQuery,
    sortOption,
    setSearchQuery,
    setSortOption,
    addToast,
  } = useStore();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const api = createGitLabApi();
      let allProjects: GitLabProject[] = [];
      let page = 1;
      let hasMore = true;
      
      // Fetch all pages
      while (hasMore && page <= 10) {
        const projectsPage = await api.getProjects(page, 100);
        if (projectsPage.length === 0) {
          hasMore = false;
        } else {
          allProjects = [...allProjects, ...projectsPage];
          page++;
        }
      }
      
      // Fetch last commit for each project
      const projectsWithCommits = await Promise.all(
        allProjects.map(async (project) => {
          try {
            const lastCommit = await api.getLastCommit(project.id, project.default_branch);
            return {
              ...project,
              last_commit: lastCommit,
              activity_level: calculateActivityLevel(project.last_activity_at),
            };
          } catch {
            return {
              ...project,
              activity_level: calculateActivityLevel(project.last_activity_at),
            };
          }
        })
      );
      
      setProjects(projectsWithCommits);
    } catch (err) {
      setError('获取项目列表失败，请检查网络连接');
      addToast({
        type: 'error',
        message: '获取项目列表失败',
      });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (projects.length === 0) {
      fetchProjects();
    }
  }, []);

  const filteredAndSortedProjects = useMemo(() => {
    let result = [...projects];
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.path_with_namespace.toLowerCase().includes(query) ||
          (p.description && p.description.toLowerCase().includes(query))
      );
    }
    
    // Sort
    result.sort((a, b) => {
      switch (sortOption) {
        case 'activity':
          return new Date(b.last_activity_at).getTime() - new Date(a.last_activity_at).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        case 'updated':
          return new Date(b.last_activity_at).getTime() - new Date(a.last_activity_at).getTime();
        default:
          return 0;
      }
    });
    
    return result;
  }, [projects, searchQuery, sortOption]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    deselectAll();
    fetchProjects();
  };

  const handleSelectAll = () => {
    if (selectedProjects.size === filteredAndSortedProjects.length) {
      deselectAll();
    } else {
      selectAll(filteredAndSortedProjects.map((p) => p.id));
    }
  };

  if (isLoading && projects.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 text-[var(--primary)] mx-auto mb-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-[var(--text-muted)]">正在加载项目...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-lg border border-[var(--border)]">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索项目..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[var(--border)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as any)}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-white text-sm focus:outline-none focus:border-[var(--primary)]"
          >
            <option value="activity">按活跃度排序</option>
            <option value="name">按名称排序</option>
            <option value="updated">按更新时间排序</option>
          </select>
          
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="刷新"
          >
            <RefreshCw className={`w-5 h-5 text-[var(--text-muted)] ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Select All */}
      {filteredAndSortedProjects.length > 0 && (
        <div className="flex items-center gap-2 px-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedProjects.size > 0 && selectedProjects.size === filteredAndSortedProjects.length}
              onChange={handleSelectAll}
              className="w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span className="text-sm text-[var(--text-body)]">
              全选 ({selectedProjects.size}/{filteredAndSortedProjects.length})
            </span>
          </label>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-600 mb-3">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            重试
          </button>
        </div>
      )}

      {/* Project List */}
      <div className="space-y-3">
        {filteredAndSortedProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            isSelected={selectedProjects.has(project.id)}
            onToggle={() => toggleProject(project.id)}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredAndSortedProjects.length === 0 && !isLoading && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-[var(--text-muted)]" />
          </div>
          <p className="text-[var(--text-muted)]">
            {searchQuery ? '没有找到匹配的项目' : '暂无项目'}
          </p>
        </div>
      )}
    </div>
  );
}
