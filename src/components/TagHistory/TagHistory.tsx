import { useMemo, useState } from 'react';
import { Clock, Tag, CheckCircle, XCircle, AlertCircle, Trash2, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { TagOperation } from '../../types';
import { formatRelativeTime } from '../../utils/helpers';

type FilterPeriod = 'all' | 'today' | 'week' | 'month';

interface TimelineItemProps {
  operation: TagOperation;
  onDelete: () => void;
}

function TimelineItem({ operation, onDelete }: TimelineItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const successCount = operation.projects.filter(p => p.status === 'success').length;
  const existsCount = operation.projects.filter(p => p.status === 'exists').length;
  const failedCount = operation.projects.filter(p => p.status === 'failed').length;

  const statusIcons = {
    success: CheckCircle,
    exists: AlertCircle,
    failed: XCircle,
  };

  const statusColors = {
    success: 'text-green-500',
    exists: 'text-yellow-500',
    failed: 'text-red-500',
  };

  return (
    <div className="bg-white rounded-lg border border-[var(--border)] overflow-hidden">
      <div
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Tag className="w-5 h-5 text-[var(--primary)]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--text-title)]">{operation.tag_name}</span>
                <span className="text-sm text-[var(--text-muted)]">→ {operation.projects.length} 个项目</span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-sm text-[var(--text-muted)]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatRelativeTime(operation.timestamp)}
                </span>
                <span>👤 {operation.user.name}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {successCount > 0 && (
              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                ✓ {successCount}
              </span>
            )}
            {existsCount > 0 && (
              <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                ! {existsCount}
              </span>
            )}
            {failedCount > 0 && (
              <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">
                ✗ {failedCount}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-[var(--text-muted)]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-[var(--border)] p-4 bg-gray-50 animate-fade-in">
          {operation.note && (
            <p className="text-sm text-[var(--text-muted)] mb-3">📝 {operation.note}</p>
          )}
          
          <div className="space-y-2">
            {operation.projects.map((project) => {
              const StatusIcon = statusIcons[project.status];
              return (
                <div
                  key={project.project_id}
                  className="flex items-center justify-between bg-white p-3 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <StatusIcon className={`w-4 h-4 ${statusColors[project.status]}`} />
                    <span className="text-sm text-[var(--text-body)]">{project.project_name}</span>
                  </div>
                  <div className="text-right">
                    {project.status === 'success' && (
                      <span className="text-xs text-green-600">创建成功</span>
                    )}
                    {project.status === 'exists' && (
                      <span className="text-xs text-yellow-600">Tag已存在</span>
                    )}
                    {project.status === 'failed' && (
                      <span className="text-xs text-red-600" title={project.message}>
                        失败
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={onDelete}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              删除记录
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function TagHistory() {
  const { tagHistory, deleteTagOperation, loadTagHistory } = useStore();
  const [filter, setFilter] = useState<FilterPeriod>('all');

  const groupedHistory = useMemo(() => {
    let filtered = [...tagHistory];
    
    // Apply time filter
    const now = new Date();
    switch (filter) {
      case 'today':
        filtered = filtered.filter(op => {
          const opDate = new Date(op.timestamp);
          return opDate.toDateString() === now.toDateString();
        });
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(op => new Date(op.timestamp) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(op => new Date(op.timestamp) >= monthAgo);
        break;
    }

    // Group by month
    const groups: Record<string, TagOperation[]> = {};
    filtered.forEach((op) => {
      const date = new Date(op.timestamp);
      const key = `${date.getFullYear()}年${date.getMonth() + 1}月`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(op);
    });

    return groups;
  }, [tagHistory, filter]);

  const handleExport = () => {
    const dataStr = JSON.stringify(tagHistory, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitlab-tag-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (tagHistory.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-[var(--text-muted)]" />
        </div>
        <h3 className="text-lg font-medium text-[var(--text-title)] mb-2">暂无Tag历史</h3>
        <p className="text-[var(--text-muted)]">您还没有执行过批量打Tag操作</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-lg border border-[var(--border)]">
        <div className="flex gap-2">
          {(['all', 'today', 'week', 'month'] as FilterPeriod[]).map((period) => (
            <button
              key={period}
              onClick={() => setFilter(period)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === period
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-gray-100 text-[var(--text-body)] hover:bg-gray-200'
              }`}
            >
              {period === 'all' && '全部'}
              {period === 'today' && '今天'}
              {period === 'week' && '本周'}
              {period === 'month' && '本月'}
            </button>
          ))}
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] rounded-lg text-[var(--text-body)] hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          导出
        </button>
      </div>

      {/* Timeline */}
      <div className="space-y-8">
        {Object.entries(groupedHistory).map(([month, operations]) => (
          <div key={month}>
            <h3 className="text-lg font-semibold text-[var(--text-title)] mb-4 sticky top-0 bg-[var(--background)] py-2">
              {month}
            </h3>
            
            <div className="relative pl-4">
              {/* Timeline line */}
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[var(--border)]" />
              
              <div className="space-y-4">
                {operations.map((operation) => (
                  <div key={operation.id} className="relative">
                    {/* Timeline dot */}
                    <div className="absolute -left-4 top-6 w-2 h-2 bg-[var(--primary)] rounded-full ring-4 ring-[var(--background)]" />
                    
                    <TimelineItem
                      operation={operation}
                      onDelete={() => deleteTagOperation(operation.id)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {Object.keys(groupedHistory).length === 0 && (
        <div className="text-center py-12">
          <p className="text-[var(--text-muted)]">该时间段内没有记录</p>
        </div>
      )}
    </div>
  );
}
