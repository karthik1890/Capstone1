import type { Flashcard, ProgressEntry, StudySet, User, UserStats } from '../types';

const TOKEN_KEY = 'studymate_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed. Please try again.');
  }
  return data as T;
}

export const api = {
  auth: {
    register: (payload: { username: string; email: string; password: string }) =>
      request<{ token: string; user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload: { email: string; password: string }) =>
      request<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    me: () => request<{ user: User }>('/api/auth/me'),
  },
  sets: {
    list: (params?: { search?: string; subject?: string; mine?: boolean; sort?: 'recent' | 'trending' }) => {
      const qs = new URLSearchParams();
      if (params?.search) qs.set('search', params.search);
      if (params?.subject && params.subject !== 'All') qs.set('subject', params.subject);
      if (params?.mine) qs.set('mine', 'true');
      if (params?.sort) qs.set('sort', params.sort);
      const query = qs.toString();
      return request<StudySet[]>(`/api/sets${query ? `?${query}` : ''}`);
    },
    getById: (id: string) => request<StudySet>(`/api/sets/${id}`),
    create: (payload: {
      title: string;
      description: string;
      subject: string;
      cards: Flashcard[];
      isPublic: boolean;
    }) =>
      request<StudySet>('/api/sets', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (
      id: string,
      payload: Partial<{
        title: string;
        description: string;
        subject: string;
        cards: Flashcard[];
        isPublic: boolean;
      }>
    ) =>
      request<StudySet>(`/api/sets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      request<{ message: string }>(`/api/sets/${id}`, {
        method: 'DELETE',
      }),
  },
  progress: {
    list: () => request<{ entries: ProgressEntry[]; stats: UserStats }>('/api/progress'),
    save: (payload: {
      studySetId: string;
      knownCards: number;
      stillLearningCards: number;
      totalCards: number;
      score: number;
      mode: 'study' | 'quiz' | 'learn';
    }) =>
      request<ProgressEntry>('/api/progress', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },
  users: {
    getProfile: () => request<{ user: User; stats: UserStats }>('/api/users/profile'),
    updateProfile: (payload: { username?: string; email?: string; bio?: string; password?: string }) =>
      request<{ user: User }>('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },
  downloadZipUrl: '/api/download-project',
};
