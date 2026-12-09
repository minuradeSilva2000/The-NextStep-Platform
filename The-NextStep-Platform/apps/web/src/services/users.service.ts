import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  StudentProfile,
  CompanyProfile,
  ConsultantProfile,
  AdminProfile,
  UpdateStudentProfileInput,
  UpdateCompanyProfileInput,
  UpdateConsultantProfileInput,
  UpdateAdminProfileInput,
  UsersListResponse,
  UsersFilter,
  UserDetail,
  PendingCompaniesResponse,
  DeleteOwnProfileResponse,
} from '@/types/user.types';

export const getStudentProfile = async (): Promise<StudentProfile> => {
  const { data } = await api.get<ApiResponse<StudentProfile>>('/student/profile');
  return data.data;
};

export const updateStudentProfile = async (
  payload: UpdateStudentProfileInput
): Promise<StudentProfile> => {
  const { data } = await api.put<ApiResponse<StudentProfile>>('/student/profile', payload);
  return data.data;
};

export const getCompanyProfile = async (): Promise<CompanyProfile> => {
  const { data } = await api.get<ApiResponse<CompanyProfile>>('/company/profile');
  return data.data;
};

export const updateCompanyProfile = async (
  payload: UpdateCompanyProfileInput
): Promise<CompanyProfile> => {
  const { data } = await api.put<ApiResponse<CompanyProfile>>('/company/profile', payload);
  return data.data;
};

export const getConsultantProfile = async (): Promise<ConsultantProfile> => {
  const { data } = await api.get<ApiResponse<ConsultantProfile>>('/consultant/profile');
  return data.data;
};

export const updateConsultantProfile = async (
  payload: UpdateConsultantProfileInput
): Promise<ConsultantProfile> => {
  const { data } = await api.put<ApiResponse<ConsultantProfile>>('/consultant/profile', payload);
  return data.data;
};

export const getAdminProfile = async (): Promise<AdminProfile> => {
  const { data } = await api.get<ApiResponse<AdminProfile>>('/admin/profile');
  return data.data;
};

export const updateAdminProfile = async (
  payload: UpdateAdminProfileInput
): Promise<AdminProfile> => {
  const { data } = await api.put<ApiResponse<AdminProfile>>('/admin/profile', payload);
  return data.data;
};

export const deleteOwnProfile = async (): Promise<DeleteOwnProfileResponse> => {
  const { data } = await api.delete<ApiResponse<DeleteOwnProfileResponse>>('/profile', {
    data: { confirmText: 'DELETE' },
  });
  return data.data;
};

export const getUsers = async (filters: UsersFilter = {}): Promise<UsersListResponse> => {
  const params = new URLSearchParams();
  if (filters.role) params.append('role', filters.role);
  if (filters.status) params.append('status', filters.status);
  if (filters.search) params.append('search', filters.search);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());

  const { data } = await api.get<ApiResponse<UsersListResponse>>(
    `/admin/users?${params.toString()}`
  );
  return data.data;
};

export const getUserById = async (id: string): Promise<UserDetail> => {
  const { data } = await api.get<ApiResponse<UserDetail>>(`/admin/users/${id}`);
  return data.data;
};

export const activateUser = async (id: string) => {
  const { data } = await api.patch<ApiResponse<{ id: string; status: string }>>(
    `/admin/users/${id}/activate`
  );
  return data.data;
};

export const lockUser = async (id: string, reason?: string) => {
  const { data } = await api.patch<ApiResponse<{ id: string; status: string }>>(
    `/admin/users/${id}/lock`,
    { reason }
  );
  return data.data;
};

export const archiveUser = async (id: string) => {
  const { data } = await api.patch<ApiResponse<{ id: string; status: string }>>(
    `/admin/users/${id}/archive`
  );
  return data.data;
};

export const exportUsersCsv = async (): Promise<Blob> => {
  const response = await api.get('/admin/users/export', { responseType: 'blob' });
  return response.data as Blob;
};

export const getPendingCompanies = async (page?: number): Promise<PendingCompaniesResponse> => {
  const params = new URLSearchParams();
  if (page) params.append('page', String(page));

  const { data } = await api.get<ApiResponse<PendingCompaniesResponse>>(
    `/admin/companies/pending?${params.toString()}`
  );
  return data.data;
};

export const verifyCompany = async (companyProfileId: string) => {
  const { data } = await api.patch<ApiResponse<CompanyProfile>>(
    `/admin/companies/${companyProfileId}/verify`
  );
  return data.data;
};

export const rejectCompany = async (companyProfileId: string, reason: string) => {
  const { data } = await api.patch<ApiResponse<{ id: string; rejected: boolean; reason: string }>>(
    `/admin/companies/${companyProfileId}/reject`,
    { reason }
  );
  return data.data;
};
