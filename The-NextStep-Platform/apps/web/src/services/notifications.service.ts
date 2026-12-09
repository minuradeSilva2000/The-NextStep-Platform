import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type { NotificationFilters, NotificationListResponse } from '@/types/notification.types';

export const getNotifications = async (
  filters: NotificationFilters = {}
): Promise<NotificationListResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.append('page', String(filters.page));
  if (filters.limit) params.append('limit', String(filters.limit));
  if (filters.status) params.append('status', filters.status);
  if (filters.type) params.append('type', filters.type);

  const { data } = await api.get<ApiResponse<NotificationListResponse>>(
    `/notifications?${params.toString()}`
  );
  return data.data;
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const result = await getNotifications({ page: 1, limit: 1, status: 'unread' });
  return result.unread_count;
};

export const markNotificationAsRead = async (id: string) => {
  const { data } = await api.patch<ApiResponse<{ id: string }>>(`/notifications/${id}/read`);
  return data.data;
};

export const markAllNotificationsAsRead = async () => {
  const { data } = await api.patch<ApiResponse<{ updated: number }>>('/notifications/read-all');
  return data.data;
};
