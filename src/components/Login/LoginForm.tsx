import { useState } from 'react';
import axios from 'axios';
import { Lock, ExternalLink } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { Session } from '../../types';

export function LoginForm() {
  const [gitlabUrl, setGitlabUrl] = useState('');
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ url?: string; token?: string }>({});
  
  const { login, addToast } = useStore();

  const validate = (): boolean => {
    const newErrors: { url?: string; token?: string } = {};
    
    if (!gitlabUrl.trim()) {
      newErrors.url = 'GitLab URL不能为空';
    } else if (!gitlabUrl.match(/^https?:\/\/.+/)) {
      newErrors.url = 'URL格式不正确，请以 http:// 或 https:// 开头';
    }
    
    if (!token.trim()) {
      newErrors.token = 'Token不能为空';
    } else if (token.length < 10) {
      newErrors.token = 'Token长度不足';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setIsLoading(true);
    
    try {
      // Test connection by fetching user info
      const cleanUrl = gitlabUrl.replace(/\/$/, '');
      const response = await axios.get(`${cleanUrl}/api/v4/user`, {
        headers: {
          'PRIVATE-TOKEN': token,
        },
        timeout: 10000,
      });
      
      const user = response.data;
      const session: Session = {
        gitlab_url: cleanUrl,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar_url: user.avatar_url,
        },
        login_at: new Date().toISOString(),
      };
      
      login(session);
      addToast({
        type: 'success',
        message: `欢迎回来，${user.name}！`,
      });
    } catch (error) {
      let message = '登录失败';
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          message = '连接超时，请检查URL是否正确';
        } else if (error.response?.status === 401) {
          message = 'Token无效或已过期';
        } else if (error.response?.status === 404) {
          message = 'GitLab API未找到，请检查URL';
        } else {
          message = `请求失败: ${error.message}`;
        }
      }
      addToast({
        type: 'error',
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-[var(--primary)] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--text-title)] mb-2">
          GitLab Tag Helper
        </h2>
        <p className="text-[var(--text-muted)] text-sm">
          登录到您的GitLab账号
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[var(--text-body)] mb-2">
            GitLab URL
          </label>
          <input
            type="url"
            value={gitlabUrl}
            onChange={(e) => setGitlabUrl(e.target.value)}
            placeholder="https://gitlab.com 或您的私有GitLab"
            className={`w-full px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2 ${
              errors.url
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                : 'border-[var(--border)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/20'
            }`}
            disabled={isLoading}
          />
          {errors.url && (
            <p className="mt-1.5 text-sm text-red-500">{errors.url}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--text-body)] mb-2">
            Personal Access Token
          </label>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="glpat-xxxxxxxxxxxxxxxxxxxx"
            className={`w-full px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2 ${
              errors.token
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                : 'border-[var(--border)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/20'
            }`}
            disabled={isLoading}
          />
          {errors.token && (
            <p className="mt-1.5 text-sm text-red-500">{errors.token}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              登录中...
            </>
          ) : (
            '登录'
          )}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--text-muted)] flex items-start gap-2">
          <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            在GitLab中生成Token：
            <a
              href="https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] hover:underline inline-flex items-center gap-1"
            >
              查看文档
              <ExternalLink className="w-3 h-3" />
            </a>
          </span>
        </p>
      </div>
    </div>
  );
}
