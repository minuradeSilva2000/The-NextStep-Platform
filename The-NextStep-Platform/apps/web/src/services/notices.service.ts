import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AdminNotice,
  AdminNoticeFilters,
  AdminNoticesResponse,
  CreateNoticeInput,
  Notice,
  NoticeAnalyticsItem,
  NoticeFilters,
  NoticeListResponse,
  PublishNoticeInput,
  UpdateNoticeInput,
} from '@/types/notice.types';

export const getNotices = async (filters: NoticeFilters = {}): Promise<NoticeListResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.append('page', String(filters.page));
  if (filters.limit) params.append('limit', String(filters.limit));
  if (filters.read_status) params.append('read_status', filters.read_status);
  if (filters.search) params.append('search', filters.search);

  const { data } = await api.get<ApiResponse<NoticeListResponse>>(`/notices?${params.toString()}`);
  return data.data;
};

export const getUnreadNoticeCount = async (): Promise<number> => {
  const result = await getNotices({ page: 1, limit: 1, read_status: 'unread' });
  if (typeof result.unread_count === 'number') {
    return result.unread_count;
  }
  return result.meta.total;
};

export const markNoticeAsRead = async (noticeId: string) => {
  const { data } = await api.post<ApiResponse<{ notice_id: string; read_at: string }>>(
    `/notices/${noticeId}/read`
  );
  return data.data;
};

export const createNotice = async (payload: CreateNoticeInput): Promise<Notice> => {
  const { data } = await api.post<ApiResponse<Notice>>('/notices', payload);
  return data.data;
};

export const updateNotice = async (id: string, payload: UpdateNoticeInput): Promise<Notice> => {
  const { data } = await api.put<ApiResponse<Notice>>(`/notices/${id}`, payload);
  return data.data;
};

export const deleteNotice = async (id: string): Promise<{ id: string; title: string }> => {
  const { data } = await api.delete<ApiResponse<{ id: string; title: string }>>(`/notices/${id}`);
  return data.data;
};

export const publishNotice = async (id: string, payload: PublishNoticeInput): Promise<Notice> => {
  const { data } = await api.patch<ApiResponse<Notice>>(`/notices/${id}/publish`, payload);
  return data.data;
};

export const getAdminNotices = async (
  filters: AdminNoticeFilters = {}
): Promise<AdminNoticesResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.append('page', String(filters.page));
  if (filters.limit) params.append('limit', String(filters.limit));
  if (filters.status) params.append('status', filters.status);
  if (filters.search) params.append('search', filters.search);

  const { data } = await api.get<ApiResponse<AdminNoticesResponse>>(
    `/admin/notices?${params.toString()}`
  );
  return data.data;
};

export const getAdminNoticeById = async (id: string): Promise<AdminNotice> => {
  const { data } = await api.get<ApiResponse<AdminNotice>>(`/admin/notices/${id}`);
  return data.data;
};

export const getNoticeAnalytics = async (): Promise<NoticeAnalyticsItem[]> => {
  const { data } = await api.get<ApiResponse<NoticeAnalyticsItem[]>>('/admin/notices/analytics');
  return data.data;
};
