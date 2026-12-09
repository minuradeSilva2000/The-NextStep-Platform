import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import * as applicationsService from '@/services/applications.service';
import type {
  Application,
  ApplicationsResponse,
  CreateApplicationInput,
  UpdateApplicationStatusInput,
  ApplicationWithHistory,
} from '@/types/application.types';
import { toast } from 'react-hot-toast';

// Query key factory
export const applicationKeys = {
  all: ['applications'] as const,
  lists: () => [...applicationKeys.all, 'list'] as const,
  list: (page?: number) => [...applicationKeys.lists(), page] as const,
  details: () => [...applicationKeys.all, 'detail'] as const,
  detail: (id: string) => [...applicationKeys.details(), id] as const,
  jobApplicants: (jobId: string, status?: string, page?: number) =>
    [...applicationKeys.all, 'job', jobId, { status, page }] as const,
};

// Student: Get own applications
export const useMyApplications = (
  page?: number,
  options?: Partial<UseQueryOptions<ApplicationsResponse>>
) => {
  return useQuery<ApplicationsResponse>({
    queryKey: applicationKeys.list(page),
    queryFn: () => applicationsService.getMyApplications(page),
    staleTime: 1000 * 60,
    ...options,
  });
};

// Get application detail
export const useApplicationDetail = (
  id: string,
  options?: Partial<UseQueryOptions<ApplicationWithHistory>>
) => {
  return useQuery<ApplicationWithHistory>({
    queryKey: applicationKeys.detail(id),
    queryFn: () => applicationsService.getApplicationDetail(id),
    enabled: !!id,
    staleTime: 1000 * 60,
    ...options,
  });
};

// Company: Get job applicants
export const useJobApplicants = (jobId: string, statusFilter?: string, page?: number) => {
  return useQuery<ApplicationsResponse>({
    queryKey: applicationKeys.jobApplicants(jobId, statusFilter, page),
    queryFn: () => applicationsService.getJobApplicants(jobId, statusFilter, page),
    enabled: !!jobId,
    staleTime: 1000 * 60,
  });
};

// Student: Apply to job
export const useApplyToJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      jobId,
      input,
    }: {
      jobId: string;
      input: Omit<CreateApplicationInput, 'job_id'>;
    }) => applicationsService.applyToJob(jobId, input),
    onSuccess: () => {
      toast.success('Application submitted successfully!');
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    },
  });
};

// Company: Update application status
export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateApplicationStatusInput }) =>
      applicationsService.updateApplicationStatus(id, input),
    onSuccess: (data) => {
      toast.success('Application status updated');
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });
};
