import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import * as noticesService from '@/services/notices.service';
import type {
  AdminNoticeFilters,
  AdminNoticesResponse,
  CreateNoticeInput,
  NoticeAnalyticsItem,
  NoticeFilters,
  NoticeListResponse,
  PublishNoticeInput,
  UpdateNoticeInput,
} from '@/types/notice.types';

export const noticeKeys = {
  all: ['notices'] as const,
  list: (filters: NoticeFilters) => [...noticeKeys.all, 'list', filters] as const,
  unreadCount: () => [...noticeKeys.all, 'unread-count'] as const,
  adminList: (filters: AdminNoticeFilters) => [...noticeKeys.all, 'admin-list', filters] as const,
  adminDetail: (id: string) => [...noticeKeys.all, 'admin-detail', id] as const,
  analytics: () => [...noticeKeys.all, 'analytics'] as const,
};

export const useNotices = (filters: NoticeFilters = {}) => {
  return useQuery<NoticeListResponse>({
    queryKey: noticeKeys.list(filters),
    queryFn: () => noticesService.getNotices(filters),
    staleTime: 1000 * 30,
  });
};

export const useUnreadNoticeCount = () => {
  return useQuery<number>({
    queryKey: noticeKeys.unreadCount(),
    queryFn: noticesService.getUnreadNoticeCount,
    staleTime: 1000 * 30,
  });
};

export const useMarkNoticeAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noticeId: string) => noticesService.markNoticeAsRead(noticeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to mark notice as read');
    },
  });
};

export const useAdminNotices = (filters: AdminNoticeFilters = {}) => {
  return useQuery<AdminNoticesResponse>({
    queryKey: noticeKeys.adminList(filters),
    queryFn: () => noticesService.getAdminNotices(filters),
    staleTime: 1000 * 30,
  });
};

export const useAdminNoticeById = (id: string) => {
  return useQuery({
    queryKey: noticeKeys.adminDetail(id),
    queryFn: () => noticesService.getAdminNoticeById(id),
    enabled: !!id,
  });
};

export const useNoticeAnalytics = () => {
  return useQuery<NoticeAnalyticsItem[]>({
    queryKey: noticeKeys.analytics(),
    queryFn: noticesService.getNoticeAnalytics,
    staleTime: 1000 * 30,
  });
};

export const useCreateNotice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNoticeInput) => noticesService.createNotice(payload),
    onSuccess: () => {
      toast.success('Notice created successfully');
      queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create notice');
    },
  });
};

export const useUpdateNotice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateNoticeInput }) =>
      noticesService.updateNotice(id, payload),
    onSuccess: () => {
      toast.success('Notice updated successfully');
      queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update notice');
    },
  });
};

export const useDeleteNotice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => noticesService.deleteNotice(id),
    onSuccess: () => {
      toast.success('Notice deleted successfully');
      queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete notice');
    },
  });
};

export const usePublishNotice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PublishNoticeInput }) =>
      noticesService.publishNotice(id, payload),
    onSuccess: () => {
      toast.success('Notice publish settings updated');
      queryClient.invalidateQueries({ queryKey: noticeKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to publish notice');
    },
  });
};
