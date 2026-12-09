import { useMutation, useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import * as usersService from '@/services/users.service';
import { useAuthStore } from '@/stores/authStore';
import type {
  StudentProfile,
  CompanyProfile,
  ConsultantProfile,
  AdminProfile,
  UpdateStudentProfileInput,
  UpdateCompanyProfileInput,
  UpdateConsultantProfileInput,
  UpdateAdminProfileInput,
  UsersFilter,
  UsersListResponse,
  UserDetail,
  PendingCompaniesResponse,
} from '@/types/user.types';

export const userKeys = {
  all: ['users'] as const,
  studentProfile: () => [...userKeys.all, 'student-profile'] as const,
  companyProfile: () => [...userKeys.all, 'company-profile'] as const,
  consultantProfile: () => [...userKeys.all, 'consultant-profile'] as const,
  adminProfile: () => [...userKeys.all, 'admin-profile'] as const,
  adminUsers: (filters: UsersFilter) => [...userKeys.all, 'admin-list', filters] as const,
  userDetail: (id: string) => [...userKeys.all, 'detail', id] as const,
  pendingCompanies: (page?: number) => [...userKeys.all, 'pending-companies', page] as const,
};

export const useStudentProfile = (options?: Partial<UseQueryOptions<StudentProfile>>) => {
  return useQuery<StudentProfile>({
    queryKey: userKeys.studentProfile(),
    queryFn: usersService.getStudentProfile,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useUpdateStudentProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateStudentProfileInput) => usersService.updateStudentProfile(payload),
    onSuccess: () => {
      toast.success('Student profile updated');
      queryClient.invalidateQueries({ queryKey: userKeys.studentProfile() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update student profile');
    },
  });
};

export const useCompanyProfile = (options?: Partial<UseQueryOptions<CompanyProfile>>) => {
  return useQuery<CompanyProfile>({
    queryKey: userKeys.companyProfile(),
    queryFn: usersService.getCompanyProfile,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useUpdateCompanyProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCompanyProfileInput) => usersService.updateCompanyProfile(payload),
    onSuccess: () => {
      toast.success('Company profile updated');
      queryClient.invalidateQueries({ queryKey: userKeys.companyProfile() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update company profile');
    },
  });
};

export const useConsultantProfile = (options?: Partial<UseQueryOptions<ConsultantProfile>>) => {
  return useQuery<ConsultantProfile>({
    queryKey: userKeys.consultantProfile(),
    queryFn: usersService.getConsultantProfile,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useUpdateConsultantProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateConsultantProfileInput) =>
      usersService.updateConsultantProfile(payload),
    onSuccess: () => {
      toast.success('Consultant profile updated');
      queryClient.invalidateQueries({ queryKey: userKeys.consultantProfile() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update consultant profile');
    },
  });
};

export const useAdminProfile = (options?: Partial<UseQueryOptions<AdminProfile>>) => {
  return useQuery<AdminProfile>({
    queryKey: userKeys.adminProfile(),
    queryFn: usersService.getAdminProfile,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useUpdateAdminProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAdminProfileInput) => usersService.updateAdminProfile(payload),
    onSuccess: () => {
      toast.success('Admin profile updated');
      queryClient.invalidateQueries({ queryKey: userKeys.adminProfile() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update admin profile');
    },
  });
};

export const useDeleteOwnProfile = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { clearAuth } = useAuthStore();

  return useMutation({
    mutationFn: usersService.deleteOwnProfile,
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success('Your profile has been deleted');
      router.push('/login');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete profile');
    },
  });
};

export const useAdminUsers = (filters: UsersFilter = {}) => {
  return useQuery<UsersListResponse>({
    queryKey: userKeys.adminUsers(filters),
    queryFn: () => usersService.getUsers(filters),
    staleTime: 1000 * 30,
  });
};

export const useAdminUserDetail = (id: string) => {
  return useQuery<UserDetail>({
    queryKey: userKeys.userDetail(id),
    queryFn: () => usersService.getUserById(id),
    enabled: !!id,
    staleTime: 1000 * 30,
  });
};

export const useActivateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersService.activateUser,
    onSuccess: () => {
      toast.success('User activated');
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to activate user');
    },
  });
};

export const useLockUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      usersService.lockUser(id, reason),
    onSuccess: () => {
      toast.success('User locked');
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to lock user');
    },
  });
};

export const useArchiveUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersService.archiveUser,
    onSuccess: () => {
      toast.success('User archived');
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to archive user');
    },
  });
};

export const usePendingCompanies = (page?: number) => {
  return useQuery<PendingCompaniesResponse>({
    queryKey: userKeys.pendingCompanies(page),
    queryFn: () => usersService.getPendingCompanies(page),
    staleTime: 1000 * 30,
  });
};

export const useVerifyCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersService.verifyCompany,
    onSuccess: () => {
      toast.success('Company verified');
      queryClient.invalidateQueries({ queryKey: userKeys.pendingCompanies() });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to verify company');
    },
  });
};

export const useRejectCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      usersService.rejectCompany(id, reason),
    onSuccess: () => {
      toast.success('Company rejected');
      queryClient.invalidateQueries({ queryKey: userKeys.pendingCompanies() });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reject company');
    },
  });
};
