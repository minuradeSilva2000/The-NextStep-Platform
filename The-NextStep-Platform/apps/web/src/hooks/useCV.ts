import { useMutation, useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import * as cvService from '@/services/cv.service';
import type {
  CreateCvInput,
  CreateCvSectionInput,
  Cv,
  CvResponse,
  CvSectionMap,
  CvSectionType,
  UpdateCvInput,
  UpdateCvSectionInput,
} from '@/types/cv.types';

const getApiErrorMessage = (error: unknown, fallback: string) => {
  const axiosError = error as AxiosError<{ message?: string }>;
  return axiosError.response?.data?.message || fallback;
};

export const cvKeys = {
  all: ['cv'] as const,
  lists: () => [...cvKeys.all, 'list'] as const,
  list: (page?: number, limit?: number) => [...cvKeys.lists(), { page, limit }] as const,
  details: () => [...cvKeys.all, 'detail'] as const,
  detail: (id: string) => [...cvKeys.details(), id] as const,
  sections: () => [...cvKeys.all, 'sections'] as const,
  section: (cvId: string, section: CvSectionType) => [...cvKeys.sections(), cvId, section] as const,
};

export const useCvs = (
  page?: number,
  limit?: number,
  options?: Partial<UseQueryOptions<CvResponse>>
) => {
  return useQuery<CvResponse>({
    queryKey: cvKeys.list(page, limit),
    queryFn: () => cvService.getMyCvs(page, limit),
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useCv = (id: string, options?: Partial<UseQueryOptions<Cv>>) => {
  return useQuery<Cv>({
    queryKey: cvKeys.detail(id),
    queryFn: () => cvService.getCvById(id),
    enabled: !!id,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useCreateCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCvInput) => cvService.createCv(input),
    onSuccess: () => {
      toast.success('CV created successfully');
      queryClient.invalidateQueries({ queryKey: cvKeys.lists() });
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to create CV'));
    },
  });
};

export const useUpdateCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCvInput }) => cvService.updateCv(id, input),
    onSuccess: (data, variables) => {
      toast.success('CV updated successfully');
      queryClient.invalidateQueries({ queryKey: cvKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: cvKeys.lists() });
      queryClient.setQueryData(cvKeys.detail(data.id), data);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to update CV'));
    },
  });
};

export const useDeleteCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cvService.deleteCv(id),
    onSuccess: () => {
      toast.success('CV deleted successfully');
      queryClient.invalidateQueries({ queryKey: cvKeys.lists() });
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete CV'));
    },
  });
};

export const useSetPrimaryCv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cvService.setPrimaryCv(id),
    onSuccess: (data) => {
      toast.success('Primary CV updated');
      queryClient.invalidateQueries({ queryKey: cvKeys.lists() });
      queryClient.setQueryData(cvKeys.detail(data.id), data);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to set primary CV'));
    },
  });
};

export const useExportCv = () => {
  return useMutation({
    mutationFn: (id: string) => cvService.exportCv(id),
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to export CV'));
    },
  });
};

export const useCvSectionItems = <T extends CvSectionType>(
  cvId: string,
  section: T,
  options?: Partial<UseQueryOptions<CvSectionMap[T][]>>
) => {
  return useQuery<CvSectionMap[T][]>({
    queryKey: cvKeys.section(cvId, section),
    queryFn: () => cvService.getCvSectionItems(cvId, section),
    enabled: !!cvId,
    staleTime: 1000 * 60,
    ...options,
  });
};

export const useCreateCvSectionItem = <T extends CvSectionType>(cvId: string, section: T) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCvSectionInput<T>) => cvService.createCvSectionItem(cvId, section, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cvKeys.section(cvId, section) });
      queryClient.invalidateQueries({ queryKey: cvKeys.detail(cvId) });
    },
  });
};

export const useUpdateCvSectionItem = <T extends CvSectionType>(cvId: string, section: T) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sectionId, input }: { sectionId: string; input: UpdateCvSectionInput<T> }) =>
      cvService.updateCvSectionItem(cvId, section, sectionId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cvKeys.section(cvId, section) });
      queryClient.invalidateQueries({ queryKey: cvKeys.detail(cvId) });
    },
  });
};

export const useDeleteCvSectionItem = <T extends CvSectionType>(cvId: string, section: T) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sectionId: string) => cvService.deleteCvSectionItem(cvId, section, sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cvKeys.section(cvId, section) });
      queryClient.invalidateQueries({ queryKey: cvKeys.detail(cvId) });
    },
  });
};
