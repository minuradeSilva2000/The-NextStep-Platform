import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import * as campaignsService from '@/services/campaigns.service';
import type {
  CampaignFilters,
  CreateCampaignInput,
  CreateContributionInput,
  UpdateCampaignInput,
} from '@/types/campaign.types';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error as {
      response?: {
        data?: {
          message?: string;
          errors?: Array<{ field?: string; message?: string }>;
        };
      };
    };

    const validationErrors = response.response?.data?.errors;
    if (validationErrors?.length) {
      return validationErrors
        .map((item) => {
          if (item.field) {
            return `${item.field}: ${item.message ?? 'Invalid value'}`;
          }
          return item.message ?? 'Invalid value';
        })
        .join('; ');
    }

    return response.response?.data?.message || fallback;
  }
  return fallback;
};

export const campaignKeys = {
  all: ['campaigns'] as const,
  publicList: (filters: CampaignFilters) => [...campaignKeys.all, 'public', filters] as const,
  adminList: (filters: CampaignFilters) => [...campaignKeys.all, 'admin', filters] as const,
  detail: (id: string) => [...campaignKeys.all, 'detail', id] as const,
  adminDetail: (id: string) => [...campaignKeys.all, 'admin-detail', id] as const,
  contributions: (id: string) => [...campaignKeys.all, 'contributions', id] as const,
  myContributions: () => [...campaignKeys.all, 'my-contributions'] as const,
};

export const useCampaigns = (filters: CampaignFilters = {}) =>
  useQuery({
    queryKey: campaignKeys.publicList(filters),
    queryFn: () => campaignsService.getCampaigns(filters),
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 30,
  });

export const useCampaign = (id: string) =>
  useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () => campaignsService.getCampaign(id),
    enabled: !!id,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 30,
  });

export const useAdminCampaigns = (filters: CampaignFilters = {}) =>
  useQuery({
    queryKey: campaignKeys.adminList(filters),
    queryFn: () => campaignsService.getAdminCampaigns(filters),
    staleTime: 1000 * 30,
  });

export const useAdminCampaign = (id: string) =>
  useQuery({
    queryKey: campaignKeys.adminDetail(id),
    queryFn: () => campaignsService.getAdminCampaign(id),
    enabled: !!id,
    staleTime: 1000 * 30,
  });

export const useCampaignContributions = (id: string) =>
  useQuery({
    queryKey: campaignKeys.contributions(id),
    queryFn: () => campaignsService.getCampaignContributions(id),
    enabled: !!id,
    staleTime: 1000 * 15,
  });

export const useMyCampaignContributions = () =>
  useQuery({
    queryKey: campaignKeys.myContributions(),
    queryFn: () => campaignsService.getMyCampaignContributions(),
    staleTime: 1000 * 15,
  });

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCampaignInput) => campaignsService.createCampaign(payload),
    onSuccess: () => {
      toast.success('Campaign created successfully');
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to create campaign'));
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCampaignInput }) =>
      campaignsService.updateCampaign(id, payload),
    onSuccess: () => {
      toast.success('Campaign updated successfully');
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update campaign'));
    },
  });
};

export const usePublishCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campaignsService.publishCampaign(id),
    onSuccess: () => {
      toast.success('Campaign published successfully');
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to publish campaign'));
    },
  });
};

export const useSubmitContribution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateContributionInput }) =>
      campaignsService.submitContribution(id, payload),
    onSuccess: () => {
      toast.success('Contribution submitted');
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to submit contribution'));
    },
  });
};

export const useVerifyContribution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campaignsService.verifyContribution(id),
    onSuccess: () => {
      toast.success('Contribution verified');
      queryClient.invalidateQueries({ queryKey: campaignKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to verify contribution'));
    },
  });
};

export const useDownloadCampaignReport = () => {
  return useMutation({
    mutationFn: ({ id, format }: { id: string; format: 'csv' | 'pdf' }) =>
      campaignsService.downloadCampaignReport(id, format),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to generate report'));
    },
  });
};
