import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { changePassword } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import type { ChangePasswordRequest } from '@/types/auth.types';

export const useChangePassword = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { clearAuth } = useAuthStore();

  return useMutation({
    mutationFn: (payload: ChangePasswordRequest) => changePassword(payload),
    onSuccess: (response) => {
      toast.success(response.message || 'Password changed successfully');
      clearAuth();
      queryClient.clear();
      router.push('/login');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to change password');
    },
  });
};
