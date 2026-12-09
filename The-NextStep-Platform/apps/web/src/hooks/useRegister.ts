import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { register as registerService } from '@/services/auth.service';
import type { RegisterRequest } from '@/types/auth.types';
import toast from 'react-hot-toast';

export const useRegister = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterRequest) => registerService(data),
    onSuccess: (response) => {
      toast.success(response.message);
      // Redirect to verify email page with email in query params
      router.push(`/verify-email?email=${encodeURIComponent(response.user.email)}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    },
  });
};
