import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import * as notificationsService from '@/services/notifications.service';
import type { NotificationFilters, NotificationListResponse } from '@/types/notification.types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (filters: NotificationFilters) => [...notificationKeys.all, 'list', filters] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
};

export const useNotifications = (filters: NotificationFilters = {}) => {
  return useQuery<NotificationListResponse>({
    queryKey: notificationKeys.list(filters),
    queryFn: () => notificationsService.getNotifications(filters),
    staleTime: 1000 * 20,
  });
};

export const useUnreadNotificationCount = () => {
  return useQuery<number>({
    queryKey: notificationKeys.unreadCount(),
    queryFn: notificationsService.getUnreadNotificationCount,
    staleTime: 1000 * 20,
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsService.markNotificationAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
    onError: (error: unknown) => {
      if (error instanceof Error) {
        toast.error('Failed to mark notification as read');
      } else if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response: { data: { message: string } } };
        toast.error(axiosError.response?.data?.message || 'Failed to mark notification as read');
      }
    },
  });
};

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationsService.markAllNotificationsAsRead,
    onSuccess: (result) => {
      if (result.updated > 0) {
        toast.success(`Marked ${result.updated} notification(s) as read`);
      }
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
    onError: (error: unknown) => {
      if (error instanceof Error) {
        toast.error('Failed to mark all as read');
      } else if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response: { data: { message: string } } };
        toast.error(axiosError.response?.data?.message || 'Failed to mark all as read');
      }
    },
  });
};

export const useNotificationStream = (enabled = true) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return;
    }

    const token = sessionStorage.getItem('access_token');
    if (!token) {
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const url = `${apiUrl}/notifications/stream?token=${encodeURIComponent(token)}`;
    const source = new EventSource(url);

    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    };

    source.addEventListener('notification', refresh);
    source.addEventListener('notification_read', refresh);
    source.addEventListener('notification_read_all', refresh);

    source.onerror = () => {
      source.close();
    };

    return () => {
      source.close();
    };
  }, [enabled, queryClient]);
};
