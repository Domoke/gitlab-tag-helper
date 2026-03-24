import { useState } from 'react';
import { Tag, X, AlertCircle, Check } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { createGitLabApi, validateTagName, generateId } from '../../utils/helpers';
import type { TagOperation } from '../../types';

export function BatchActions() {
  const {
    selectedProjects,
    projects,
    addTagOperation,
    addToast,
    deselectAll,
  } = useStore();

  const [tagName, setTagName] = useState('');
  const [tagMessage, setTagMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [validation, setValidation] = useState<{ valid: boolean; message?: string }>({ valid: true });

  const selectedCount = selectedProjects.size;
  const selectedProjectNames = projects
    .filter((p) => selectedProjects.has(p.id))
    .map((p) => p.name);

  const handleTagNameChange = (value: string) => {
    setTagName(value);
    setValidation(validateTagName(value));
  };

  const handleSubmit = () => {
    const result = validateTagName(tagName);
    if (!result.valid) {
      setValidation(result);
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setIsCreating(true);
    setShowConfirm(false);

    const api = createGitLabApi();
    const session = useStore.getState().session;
    const operation: TagOperation = {
      id: generateId(),
      tag_name: tagName,
      timestamp: new Date().toISOString(),
      user: {
        name: session?.user?.name || 'Unknown',
        email: session?.user?.email || '',
      },
      projects: [],
      note: tagMessage,
    };

    let successCount = 0;
    let failCount = 0;

    for (const projectId of selectedProjects) {
      const project = projects.find((p) => p.id === projectId);
      if (!project) continue;

      try {
        // Check if tag already exists
        const existingTag = await api.getTag(projectId, tagName);
        
        if (existingTag) {
          operation.projects.push({
            project_id: projectId,
            project_name: project.name,
            status: 'exists',
            message: 'Tag已存在',
            commit_sha: existingTag.commit?.id,
          });
          successCount++;
        } else {
          // Create new tag
          const result = await api.createTag(
            projectId,
            tagName,
            project.default_branch,
            tagMessage || `Tag ${tagName}`
          );
          
          operation.projects.push({
            project_id: projectId,
            project_name: project.name,
            status: 'success',
            commit_sha: result.commit?.id,
          });
          successCount++;
        }
      } catch (error: any) {
        operation.projects.push({
          project_id: projectId,
          project_name: project.name,
          status: 'failed',
          message: error.response?.data?.message || error.message || '创建失败',
        });
        failCount++;
      }
    }

    // Save operation to history
    addTagOperation(operation);

    // Show result
    if (failCount === 0) {
      addToast({
        type: 'success',
        message: `成功为 ${successCount} 个项目打上标签 "${tagName}"`,
      });
    } else if (successCount === 0) {
      addToast({
        type: 'error',
        message: `所有操作失败，请检查权限`,
      });
    } else {
      addToast({
        type: 'warning',
        message: `成功: ${successCount}个, 失败: ${failCount}个`,
      });
    }

    setIsCreating(false);
    setTagName('');
    setTagMessage('');
    deselectAll();
  };

  if (selectedCount === 0) return null;

  return (
    <>
      {/* Batch Action Bar */}
      <div className="sticky top-0 z-30 bg-white border border-[var(--border)] rounded-xl shadow-lg p-4 mb-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-lg flex items-center justify-center">
              <Tag className="w-5 h-5 text-[var(--primary)]" />
            </div>
            <div>
              <p className="font-medium text-[var(--text-title)]">批量打Tag</p>
              <p className="text-sm text-[var(--text-muted)]">已选择 {selectedCount} 个项目</p>
            </div>
          </div>

          <div className="flex-1 w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={tagName}
                  onChange={(e) => handleTagNameChange(e.target.value)}
                  placeholder="输入Tag名称，如 v1.0.0"
                  disabled={isCreating}
                  className={`w-full px-4 py-2.5 pr-10 rounded-lg border transition-all focus:outline-none focus:ring-2 ${
                    validation.valid
                      ? 'border-[var(--border)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/20'
                      : 'border-red-300 focus:border-red-500 focus:ring-red-200'
                  }`}
                />
                {tagName && validation.valid && (
                  <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                )}
              </div>
              {!validation.valid && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {validation.message}
                </p>
              )}
            </div>

            <input
              type="text"
              value={tagMessage}
              onChange={(e) => setTagMessage(e.target.value)}
              placeholder="Tag消息（可选）"
              disabled={isCreating}
              className="flex-1 px-4 py-2.5 rounded-lg border border-[var(--border)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
            />

            <div className="flex gap-2">
              <button
                onClick={deselectAll}
                disabled={isCreating}
                className="px-4 py-2.5 border border-[var(--border)] rounded-lg text-[var(--text-body)] hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>

              <button
                onClick={handleSubmit}
                disabled={isCreating || !tagName.trim() || !validation.valid}
                className="px-6 py-2.5 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isCreating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    处理中...
                  </>
                ) : (
                  '确认打Tag'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile FAB */}
      <div className="md:hidden fixed bottom-20 right-4 z-30">
        <button
          onClick={() => {
            // Scroll to top where batch actions are
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="w-14 h-14 bg-[var(--primary)] text-white rounded-full shadow-lg flex items-center justify-center"
        >
          <div className="relative">
            <Tag className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {selectedCount}
            </span>
          </div>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-[var(--text-title)]">确认操作</h3>
              </div>

              <p className="text-[var(--text-body)] mb-4">
                确定为以下 <strong>{selectedCount}</strong> 个项目打上标签 <strong>"{tagName}"</strong> 吗？
              </p>

              <div className="bg-gray-50 rounded-lg p-4 mb-6 max-h-48 overflow-y-auto">
                <ul className="space-y-1.5">
                  {selectedProjectNames.map((name) => (
                    <li key={name} className="text-sm text-[var(--text-body)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full"></span>
                      {name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 border border-[var(--border)] rounded-lg text-[var(--text-body)] hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirm}
                  className="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white rounded-lg transition-colors"
                >
                  确认
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
