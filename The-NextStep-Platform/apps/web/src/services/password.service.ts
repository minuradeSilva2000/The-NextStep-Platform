import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changePassword = async (data: {
  oldPassword: string;
  newPassword: string;
}): Promise<{ message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>('/auth/change-password', {
    oldPassword: data.oldPassword,
    newPassword: data.newPassword,
  });
  return { message: response.data.message };
};

export const useChangePassword = () => {
  const handleChangePassword = async (oldPassword: string, newPassword: string) => {
    try {
      const result = await changePassword({ oldPassword, newPassword });
      toast.success(result.message);
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to change password';
      toast.error(message);
      return false;
    }
  };

  return { handleChangePassword };
};
