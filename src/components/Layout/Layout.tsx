import { ReactNode, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { ToastContainer } from '../Toast/Toast';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated, currentView, setCurrentView, logout, loadTagHistory } = useStore();

  useEffect(() => {
    if (isAuthenticated) {
      loadTagHistory();
    }
  }, [isAuthenticated, loadTagHistory]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
        {children}
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* Header - Desktop */}
      <header className="hidden md:flex bg-white border-b border-[var(--border)] h-16 items-center px-6 justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[var(--primary)] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">GT</span>
          </div>
          <h1 className="text-lg font-semibold text-[var(--text-title)]">GitLab Tag Helper</h1>
        </div>
        
        <nav className="flex items-center gap-1">
          <button
            onClick={() => setCurrentView('projects')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'projects'
                ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
                : 'text-[var(--text-body)] hover:bg-gray-100'
            }`}
          >
            项目
          </button>
          <button
            onClick={() => setCurrentView('history')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'history'
                ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
                : 'text-[var(--text-body)] hover:bg-gray-100'
            }`}
          >
            历史
          </button>
        </nav>

        <button
          onClick={logout}
          className="text-sm text-[var(--text-muted)] hover:text-[var(--error)] transition-colors"
        >
          退出
        </button>
      </header>

      {/* Header - Mobile */}
      <header className="md:hidden bg-white border-b border-[var(--border)] h-14 items-center px-4 flex justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[var(--primary)] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">GT</span>
          </div>
          <h1 className="text-base font-semibold text-[var(--text-title)]">GitLab Tag</h1>
        </div>
        <button
          onClick={logout}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--error)] transition-colors"
        >
          退出
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* Bottom Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[var(--border)] h-14 flex items-center justify-around z-40">
        <button
          onClick={() => setCurrentView('projects')}
          className={`flex flex-col items-center gap-1 px-4 py-2 ${
            currentView === 'projects' ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="text-[10px]">项目</span>
        </button>
        <button
          onClick={() => setCurrentView('history')}
          className={`flex flex-col items-center gap-1 px-4 py-2 ${
            currentView === 'history' ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[10px]">历史</span>
        </button>
      </nav>

      {/* Mobile bottom padding */}
      <div className="md:hidden h-14" />

      <ToastContainer />
    </div>
  );
}
