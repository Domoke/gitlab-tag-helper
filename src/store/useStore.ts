import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GitLabProject, Session, TagOperation, SortOption, Toast } from '../types';
import { storage } from '../utils/storage';

interface AppState {
  // Auth
  session: Session | null;
  isAuthenticated: boolean;
  login: (session: Session) => void;
  logout: () => void;

  // Projects
  projects: GitLabProject[];
  selectedProjects: Set<number>;
  isLoading: boolean;
  error: string | null;
  setProjects: (projects: GitLabProject[]) => void;
  toggleProject: (projectId: number) => void;
  selectAll: (projectIds: number[]) => void;
  deselectAll: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Tag History
  tagHistory: TagOperation[];
  addTagOperation: (operation: TagOperation) => void;
  deleteTagOperation: (id: string) => void;
  loadTagHistory: () => void;

  // UI State
  searchQuery: string;
  sortOption: SortOption;
  setSearchQuery: (query: string) => void;
  setSortOption: (option: SortOption) => void;

  // Toast
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // Current View
  currentView: 'projects' | 'history';
  setCurrentView: (view: 'projects' | 'history') => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      session: null,
      isAuthenticated: false,
      login: (session) => {
        storage.saveSession(session);
        set({ session, isAuthenticated: true });
      },
      logout: () => {
        storage.clearSession();
        storage.clearCache();
        set({
          session: null,
          isAuthenticated: false,
          projects: [],
          selectedProjects: new Set(),
        });
      },

      // Projects
      projects: [],
      selectedProjects: new Set(),
      isLoading: false,
      error: null,
      setProjects: (projects) => set({ projects }),
      toggleProject: (projectId) => {
        const { selectedProjects } = get();
        const newSet = new Set(selectedProjects);
        if (newSet.has(projectId)) {
          newSet.delete(projectId);
        } else {
          newSet.add(projectId);
        }
        set({ selectedProjects: newSet });
      },
      selectAll: (projectIds) => set({ selectedProjects: new Set(projectIds) }),
      deselectAll: () => set({ selectedProjects: new Set() }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Tag History
      tagHistory: [],
      addTagOperation: (operation) => {
        storage.addTagOperation(operation);
        set((state) => ({
          tagHistory: [operation, ...state.tagHistory],
        }));
      },
      deleteTagOperation: (id) => {
        storage.deleteTagOperation(id);
        set((state) => ({
          tagHistory: state.tagHistory.filter((op) => op.id !== id),
        }));
      },
      loadTagHistory: () => {
        const history = storage.getTagHistory();
        set({ tagHistory: history });
      },

      // UI State
      searchQuery: '',
      sortOption: 'activity',
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSortOption: (sortOption) => set({ sortOption }),

      // Toast
      toasts: [],
      addToast: (toast) => {
        const id = Date.now().toString();
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }));
        // Auto remove after duration
        setTimeout(() => {
          get().removeToast(id);
        }, toast.duration || 3000);
      },
      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      // Current View
      currentView: 'projects',
      setCurrentView: (currentView) => set({ currentView }),
    }),
    {
      name: 'gitlab-tag-helper-storage',
      partialize: (state) => ({
        session: state.session,
        isAuthenticated: state.isAuthenticated,
        sortOption: state.sortOption,
      }),
    }
  )
);

// Initialize auth from storage
const initSession = storage.getSession();
if (initSession) {
  useStore.setState({ session: initSession, isAuthenticated: true });
}
