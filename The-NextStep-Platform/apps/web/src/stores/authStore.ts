import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const AUTH_COOKIE_KEY = 'nextstep_auth';
const ROLE_COOKIE_KEY = 'nextstep_role';

const setWebAuthCookies = (role: UserRole) => {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const maxAge = 7 * 24 * 60 * 60;
  document.cookie = `${AUTH_COOKIE_KEY}=1; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
  document.cookie = `${ROLE_COOKIE_KEY}=${role}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
};

const clearWebAuthCookies = () => {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${AUTH_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  document.cookie = `${ROLE_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
};

export type UserRole = 'student' | 'company' | 'consultant' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  isEmailVerified: boolean;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  clearAuth: () => void;
  updateUser: (partial: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken) => {
        sessionStorage.setItem('access_token', accessToken);
        setWebAuthCookies(user.role);
        set({ user, accessToken, isAuthenticated: true });
      },

      clearAuth: () => {
        sessionStorage.removeItem('access_token');
        clearWebAuthCookies();
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      updateUser: (partial) =>
        set((state) => {
          const nextUser = state.user ? { ...state.user, ...partial } : null;
          if (nextUser?.role) {
            setWebAuthCookies(nextUser.role);
          }
          return { user: nextUser };
        }),
    }),
    {
      name: 'nextstep-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
