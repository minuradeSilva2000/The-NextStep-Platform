import type { PaginationMeta } from './api.types';

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  entity: string | null;
  entity_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface NotificationListResponse {
  data: NotificationItem[];
  meta: PaginationMeta;
  unread_count: number;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  status?: 'all' | 'read' | 'unread';
  type?: string;
}

export interface NotificationStreamEvent {
  connected?: boolean;
  id?: string;
  count?: number;
  now?: number;
}
