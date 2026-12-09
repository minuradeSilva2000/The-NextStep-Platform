import type { PaginationMeta } from './api.types';

export type NoticePriority = 'normal' | 'important' | 'urgent';
export type NoticeStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type NoticeReadStatus = 'all' | 'read' | 'unread';
export type NoticeRole = 'student' | 'company' | 'consultant' | 'admin';

export interface Notice {
  id: string;
  author_id: string;
  title: string;
  content: string;
  priority: NoticePriority;
  status: NoticeStatus;
  target_roles: NoticeRole[] | null;
  target_users: string[] | null;
  scheduled_at: string | null;
  published_at: string | null;
  expires_at: string | null;
  attachment_url: string | null;
  views_count: number;
  created_at: string;
  updated_at: string;
  is_read?: boolean;
  read_at?: string | null;
}

export interface NoticeListResponse {
  data: Notice[];
  meta: PaginationMeta;
  unread_count: number;
}

export interface NoticeFilters {
  page?: number;
  limit?: number;
  read_status?: NoticeReadStatus;
  search?: string;
}

export interface AdminNotice extends Notice {
  author_email: string;
  read_count: number;
  target_count: number;
  read_rate: number;
}

export interface AdminNoticesResponse {
  data: AdminNotice[];
  meta: PaginationMeta;
}

export interface AdminNoticeFilters {
  page?: number;
  limit?: number;
  status?: NoticeStatus;
  search?: string;
}

export interface NoticeAnalyticsItem {
  id: string;
  title: string;
  priority: NoticePriority;
  status: NoticeStatus;
  views_count: number;
  created_at: string;
  published_at: string | null;
  read_count: number;
  target_count: number;
  read_rate: number;
}

export interface CreateNoticeInput {
  title: string;
  content: string;
  priority: NoticePriority;
  status?: NoticeStatus;
  target_roles?: NoticeRole[];
  target_users?: string[];
  scheduled_at?: string | null;
  expires_at?: string | null;
  attachment_url?: string;
}

export type UpdateNoticeInput = Partial<CreateNoticeInput>;

export interface PublishNoticeInput {
  scheduled_at?: string | null;
}
