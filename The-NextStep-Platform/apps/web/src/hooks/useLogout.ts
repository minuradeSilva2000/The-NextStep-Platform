import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { logout as logoutService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

export const useLogout = () => {
  const router = useRouter();
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutService,
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success('Logged out successfully');
      router.push('/login');
    },
    onError: (error: any) => {
      // Even if the API call fails, clear local auth state
      clearAuth();
      queryClient.clear();
      router.push('/login');
    },
  });
};
