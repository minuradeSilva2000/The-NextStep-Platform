import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import * as jobsService from '@/services/jobs.service';
import type {
  Job,
  JobsResponse,
  CreateJobInput,
  UpdateJobInput,
  JobFilters,
} from '@/types/job.types';
import { toast } from 'react-hot-toast';

// Query key factory
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (filters: JobFilters) => [...jobKeys.lists(), filters] as const,
  details: () => [...jobKeys.all, 'detail'] as const,
  detail: (id: string) => [...jobKeys.details(), id] as const,
  company: () => [...jobKeys.all, 'company'] as const,
  companyList: (status?: string, page?: number) =>
    [...jobKeys.company(), { status, page }] as const,
  admin: () => [...jobKeys.all, 'admin'] as const,
  adminPending: (page?: number) => [...jobKeys.admin(), 'pending', page] as const,
  adminAll: (filters: { search?: string; status?: string; page?: number }) =>
    [...jobKeys.admin(), 'all', filters] as const,
};

// Public job listing
export const useJobs = (
  filters: JobFilters = {},
  options?: Partial<UseQueryOptions<JobsResponse>>
) => {
  return useQuery<JobsResponse>({
    queryKey: jobKeys.list(filters),
    queryFn: () => jobsService.getJobs(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
};

// Job detail
export const useJob = (id: string, options?: Partial<UseQueryOptions<Job>>) => {
  return useQuery<Job>({
    queryKey: jobKeys.detail(id),
    queryFn: () => jobsService.getJobById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    ...options,
  });
};

// Company's jobs
export const useCompanyJobs = (statusFilter?: string, page?: number) => {
  return useQuery<JobsResponse>({
    queryKey: jobKeys.companyList(statusFilter, page),
    queryFn: () => jobsService.getCompanyJobs(statusFilter, page),
    staleTime: 1000 * 60,
  });
};

// Create job
export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateJobInput) => jobsService.createJob(input),
    onSuccess: (data) => {
      toast.success('Job created successfully!');
      queryClient.invalidateQueries({ queryKey: jobKeys.company() });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      if (data.status === 'pending_approval') {
        toast('Your job is pending admin approval');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create job');
    },
  });
};

// Update job
export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateJobInput }) =>
      jobsService.updateJob(id, input),
    onSuccess: (data, variables) => {
      toast.success('Job updated successfully!');
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: jobKeys.company() });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update job');
    },
  });
};

// Close job
export const useCloseJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobsService.closeJob(id),
    onSuccess: (data) => {
      toast.success('Job closed successfully');
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: jobKeys.company() });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to close job');
    },
  });
};

// Admin: Pending jobs
export const usePendingJobs = (page?: number) => {
  return useQuery<JobsResponse>({
    queryKey: jobKeys.adminPending(page),
    queryFn: () => jobsService.getPendingJobs(page),
    staleTime: 1000 * 60,
  });
};

// Admin: All jobs
export const useAllJobsAdmin = (
  filters: { search?: string; status?: string; page?: number } = {}
) => {
  return useQuery<JobsResponse>({
    queryKey: jobKeys.adminAll(filters),
    queryFn: () => jobsService.getAllJobsAdmin(filters),
    staleTime: 1000 * 60,
  });
};

// Admin: Approve job
export const useApproveJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobsService.approveJob(id),
    onSuccess: (data) => {
      toast.success('Job approved successfully!');
      queryClient.invalidateQueries({ queryKey: jobKeys.adminPending() });
      queryClient.invalidateQueries({ queryKey: jobKeys.adminAll({}) });
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(data.id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve job');
    },
  });
};

// Admin: Reject job
export const useRejectJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      jobsService.rejectJob(id, reason),
    onSuccess: (data) => {
      toast.success('Job rejected');
      queryClient.invalidateQueries({ queryKey: jobKeys.adminPending() });
      queryClient.invalidateQueries({ queryKey: jobKeys.adminAll({}) });
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(data.id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reject job');
    },
  });
};
