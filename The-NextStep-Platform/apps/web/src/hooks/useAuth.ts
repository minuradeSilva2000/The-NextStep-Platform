import { useAuthStore } from '@/stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '@/services/auth.service';
import { useEffect } from 'react';

/**
 * Main auth hook that wraps the auth store and provides current user data.
 * Automatically fetches user data if authenticated but user data is missing.
 */
export const useAuth = () => {
  const { user, accessToken, isAuthenticated, setAuth, clearAuth, updateUser } = useAuthStore();

  // Fetch current user if we have a token but no user data
  const { data: fetchedUser, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
    enabled: isAuthenticated && !user && !!accessToken,
    retry: false,
  });

  // Update store with fetched user data
  useEffect(() => {
    if (fetchedUser && accessToken) {
      setAuth(
        {
          id: fetchedUser.id,
          email: fetchedUser.email,
          role: fetchedUser.role,
          name: getDisplayName(fetchedUser),
          avatarUrl: getAvatarUrl(fetchedUser),
          isEmailVerified: fetchedUser.emailVerified,
        },
        accessToken
      );
    }
  }, [fetchedUser, accessToken, setAuth]);

  return {
    user,
    isAuthenticated,
    isLoading,
    setAuth,
    clearAuth,
    updateUser,
  };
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
