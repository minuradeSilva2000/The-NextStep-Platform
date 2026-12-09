import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { login as loginService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import type { LoginRequest } from '@/types/auth.types';
import toast from 'react-hot-toast';

export const useLogin = () => {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (data: LoginRequest) => loginService(data),
    onSuccess: (response) => {
      const { user, accessToken } = response;

      // Set auth state
      setAuth(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          name: getDisplayName(user),
          avatarUrl: getAvatarUrl(user),
          isEmailVerified: user.emailVerified,
        },
        accessToken
      );

      toast.success('Login successful!');

      // Prefer requested protected route from middleware redirect, then fallback by role.
      const dashboardPaths: Record<string, string> = {
        student: '/student',
        company: '/company',
        consultant: '/consultant',
        admin: '/admin',
      };

      const search = new URLSearchParams(window.location.search);
      const from = search.get('from');
      const safeFrom = from && from.startsWith('/') && !from.startsWith('/login') ? from : null;

      router.push(safeFrom || dashboardPaths[user.role] || '/');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
    },
  });
};

// Helper to get display name based on role
function getDisplayName(user: any): string {
  const profile = user.profile;
  if (!profile) return user.email;

  if ('companyName' in profile) {
    return profile.companyName;
  }
  if ('firstName' in profile && 'lastName' in profile) {
    return `${profile.firstName} ${profile.lastName}`.trim() || user.email;
  }
  return user.email;
}

// Helper to get avatar URL based on role
function getAvatarUrl(user: any): string | undefined {
  const profile = user.profile;
  if (!profile) return undefined;

  if ('logoUrl' in profile) {
    return profile.logoUrl;
  }
  if ('avatarUrl' in profile) {
    return profile.avatarUrl;
  }
  return undefined;
}
