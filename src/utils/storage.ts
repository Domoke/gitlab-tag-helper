import type { Session, TagOperation } from '../types';

const STORAGE_KEYS = {
  SESSION: 'gth_session',
  HISTORY: 'gth_history',
  SETTINGS: 'gth_settings',
  CACHE: 'gth_cache',
};

// Simple encryption for token (base64 + reverse)
const encrypt = (text: string): string => {
  return btoa(text.split('').reverse().join(''));
};

const decrypt = (encrypted: string): string => {
  try {
    return atob(encrypted).split('').reverse().join('');
  } catch {
    return '';
  }
};

export const storage = {
  // Session management
  saveSession: (session: Session) => {
    const encrypted = {
      ...session,
      token: encrypt(session.token),
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(encrypted));
  },

  getSession: (): Session | null => {
    const data = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!data) return null;
    try {
      const session = JSON.parse(data);
      return {
        ...session,
        token: decrypt(session.token),
      };
    } catch {
      return null;
    }
  },

  clearSession: () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  // Tag history
  saveTagHistory: (history: TagOperation[]) => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  getTagHistory: (): TagOperation[] => {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  },

  addTagOperation: (operation: TagOperation) => {
    const history = storage.getTagHistory();
    history.unshift(operation);
    // Keep only last 100 operations
    if (history.length > 100) {
      history.pop();
    }
    storage.saveTagHistory(history);
  },

  deleteTagOperation: (id: string) => {
    const history = storage.getTagHistory();
    const filtered = history.filter(op => op.id !== id);
    storage.saveTagHistory(filtered);
  },

  // Cache
  setCache: (key: string, value: unknown, ttl: number = 5 * 60 * 1000) => {
    const cache = {
      value,
      expires: Date.now() + ttl,
    };
    const caches = JSON.parse(localStorage.getItem(STORAGE_KEYS.CACHE) || '{}');
    caches[key] = cache;
    localStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify(caches));
  },

  getCache: <T>(key: string): T | null => {
    const caches = JSON.parse(localStorage.getItem(STORAGE_KEYS.CACHE) || '{}');
    const cache = caches[key];
    if (!cache || cache.expires < Date.now()) {
      return null;
    }
    return cache.value as T;
  },

  clearCache: () => {
    localStorage.removeItem(STORAGE_KEYS.CACHE);
  },
};
