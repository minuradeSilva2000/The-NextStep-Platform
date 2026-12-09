import api from '@/lib/axios';
import type {
  Application,
  ApplicationsResponse,
  CreateApplicationInput,
  UpdateApplicationStatusInput,
  ApplicationWithHistory,
} from '@/types/application.types';

// Student: Submit application
export const applyToJob = async (
  jobId: string,
  input: Omit<CreateApplicationInput, 'job_id'>
): Promise<Application> => {
  const { data } = await api.post<{ success: boolean; message: string; data: Application }>(
    `/jobs/${jobId}/apply`,
    input
  );
  return data.data;
};

// Student: Get own applications
export const getMyApplications = async (
  page?: number,
  limit?: number
): Promise<ApplicationsResponse> => {
  const params = new URLSearchParams();
  if (page) params.append('page', page.toString());
  if (limit) params.append('limit', limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: ApplicationsResponse }>(
    `/applications?${params}`
  );
  return data.data;
};

// Get application detail with history
export const getApplicationDetail = async (id: string): Promise<ApplicationWithHistory> => {
  const { data } = await api.get<{
    success: boolean;
    message: string;
    data: ApplicationWithHistory;
  }>(`/applications/${id}`);
  return data.data;
};

// Company: Get applicants for a job
export const getJobApplicants = async (
  jobId: string,
  statusFilter?: string,
  page?: number,
  limit?: number
): Promise<ApplicationsResponse> => {
  const params = new URLSearchParams();
  if (statusFilter) params.append('status', statusFilter);
  if (page) params.append('page', page.toString());
  if (limit) params.append('limit', limit.toString());

  const { data } = await api.get<{ success: boolean; message: string; data: ApplicationsResponse }>(
    `/jobs/${jobId}/applications?${params}`
  );
  return data.data;
};

// Company: Update application status
export const updateApplicationStatus = async (
  id: string,
  input: UpdateApplicationStatusInput
): Promise<Application> => {
  const { data } = await api.patch<{ success: boolean; message: string; data: Application }>(
    `/applications/${id}/status`,
    input
  );
  return data.data;
};
