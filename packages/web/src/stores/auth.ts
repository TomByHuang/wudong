import { create } from 'zustand';
import type { ProfileDTO } from '@wudong/shared';
import { authApi } from '../api/auth';

interface AuthState {
  profile: ProfileDTO | null;
  loading: boolean;
  fetchProfile: () => Promise<void>;
  setProfile: (profile: ProfileDTO | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  loading: false,
  fetchProfile: async () => {
    set({ loading: true });
    try {
      const profile = await authApi.profile();
      set({ profile, loading: false });
    } catch {
      set({ profile: null, loading: false });
    }
  },
  setProfile: (profile) => set({ profile }),
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ profile: null });
    window.location.href = '/login';
  },
}));
