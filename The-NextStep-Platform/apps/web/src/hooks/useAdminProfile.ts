import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import type { UpdateAdminProfileInput } from '@/types/user.types';

interface AdminProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  department?: string;
  phone?: string;
  avatar_url?: string;
  bio?: string;
  email: string;
  status: 'active' | 'inactive' | 'locked' | 'archived';
  created_at: string;
  updated_at: string;
  joined_at: string;
}

interface AdminStats {
  totalUsers: number;
  totalAdmins: number;
  totalStudents: number;
  totalCompanies: number;
  totalConsultants: number;
}

export const useAdminProfile = () => {
  return useQuery({
    queryKey: ['admin-profile'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: AdminProfile }>(
        '/users/admin/profile'
      );
      return data.data;
    },
  });
};

export const useAdminProfileWithDetails = () => {
  return useQuery({
    queryKey: ['admin-profile-details'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: AdminProfile }>(
        '/users/admin/profile/details'
      );
      return data.data;
    },
  });
};

export const useAdminStats = () => {
  return useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: AdminStats }>('/users/admin/stats');
      return data.data;
    },
  });
};

export const useAdminList = (page: number = 1, limit: number = 10) => {
  return useQuery({
    queryKey: ['admin-list', page, limit],
    queryFn: async () => {
      const { data } = await api.get<{
        success: boolean;
        data: {
          data: AdminProfile[];
          meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
          };
        };
      }>('/users/admin/list', { params: { page, limit } });
      return data.data;
    },
  });
};

export const useUpdateAdminProfile = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (input: UpdateAdminProfileInput) => {
      const { data } = await api.put<{ success: boolean; data: AdminProfile }>(
        '/users/admin/profile',
        input
      );
      return data.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['admin-profile'], data);
      queryClient.setQueryData(['admin-profile-details'], data);
      toast.success('Profile updated successfully');
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    },
  });
};
