// Shared types and utilities for NextStep Platform

export type UserRole = 'student' | 'company' | 'consultant' | 'admin';
export type ApplicationStatus = 'pending' | 'shortlisted' | 'interview' | 'hired' | 'rejected';
export type JobType = 'full_time' | 'part_time' | 'internship' | 'contract' | 'remote';
export type JobStatus = 'draft' | 'pending_approval' | 'active' | 'closed' | 'rejected';
export type ComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type NoticePriority = 'low' | 'normal' | 'high' | 'urgent';

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
