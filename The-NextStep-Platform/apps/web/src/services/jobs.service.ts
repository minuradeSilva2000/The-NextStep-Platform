import api from '@/lib/axios';
import type {
  Job,
  JobsResponse,
  CreateJobInput,
  UpdateJobInput,
  JobFilters,
} from '@/types/job.types';

// Public API endpoints
export const getJobs = async (filters: JobFilters = {}): Promise<JobsResponse> => {
  const params = new URLSearchParams();

  if (filters.search) params.append('search', filters.search);
  if (filters.job_type) params.append('job_type', filters.job_type);
  if (filters.location) params.append('location', filters.location);
  if (filters.experience_level) params.append('experience_level', filters.experience_level);
  if (filters.salary_min) params.append('salary_min', filters.salary_min.toString());
  if (filters.salary_max) params.append('salary_max', filters.salary_max.toString());
  if (filters.category_id) params.append('category_id', filters.category_id);
  if (filters.skills) params.append('skills', filters.skills.join(','));
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: JobsResponse }>(
    `/jobs?${params}`
  );
  return data.data;
};

export const getJobById = async (id: string): Promise<Job> => {
  const { data } = await api.get<{ success: boolean; message: string; data: Job }>(`/jobs/${id}`);
  return data.data;
};

// Company API endpoints
export const createJob = async (input: CreateJobInput): Promise<Job> => {
  const { data } = await api.post<{ success: boolean; message: string; data: Job }>('/jobs', input);
  return data.data;
};

export const updateJob = async (id: string, input: UpdateJobInput): Promise<Job> => {
  const { data } = await api.put<{ success: boolean; message: string; data: Job }>(
    `/jobs/${id}`,
    input
  );
  return data.data;
};

export const closeJob = async (id: string): Promise<Job> => {
  const { data } = await api.patch<{ success: boolean; message: string; data: Job }>(
    `/jobs/${id}/close`
  );
  return data.data;
};

export const getCompanyJobs = async (
  statusFilter?: string,
  page?: number,
  limit?: number
): Promise<JobsResponse> => {
  const params = new URLSearchParams();
  if (statusFilter) params.append('status', statusFilter);
  if (page) params.append('page', page.toString());
  if (limit) params.append('limit', limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: JobsResponse }>(
    `/jobs/company/list?${params}`
  );
  return data.data;
};

// Admin API endpoints
export const getPendingJobs = async (page?: number, limit?: number): Promise<JobsResponse> => {
  const params = new URLSearchParams();
  if (page) params.append('page', page.toString());
  if (limit) params.append('limit', limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: JobsResponse }>(
    `/jobs/admin/pending?${params}`
  );
  return data.data;
};

export const getAllJobsAdmin = async (
  filters: { search?: string; status?: string; page?: number; limit?: number } = {}
): Promise<JobsResponse> => {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.status) params.append('status', filters.status);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: JobsResponse }>(
    `/jobs/admin/all?${params}`
  );
  return data.data;
};

export const approveJob = async (id: string): Promise<Job> => {
  const { data } = await api.patch<{ success: boolean; message: string; data: Job }>(
    `/jobs/admin/${id}/approve`
  );
  return data.data;
};

export const rejectJob = async (id: string, rejection_reason: string): Promise<Job> => {
  const { data } = await api.patch<{ success: boolean; message: string; data: Job }>(
    `/jobs/admin/${id}/reject`,
    { rejection_reason }
  );
  return data.data;
};
