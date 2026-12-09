import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AdminAnalytics,
  CompanyAnalytics,
  ConsultantAnalytics,
  StudentAnalytics,
} from '@/types/analytics.types';

export const getAdminAnalytics = async (): Promise<AdminAnalytics> => {
  const { data } = await api.get<ApiResponse<AdminAnalytics>>('/admin/analytics');
  return data.data;
};

export const getCompanyAnalytics = async (): Promise<CompanyAnalytics> => {
  const { data } = await api.get<ApiResponse<CompanyAnalytics>>('/company/analytics');
  return data.data;
};

export const getStudentAnalytics = async (): Promise<StudentAnalytics> => {
  const { data } = await api.get<ApiResponse<StudentAnalytics>>('/student/analytics');
  return data.data;
};

export const getConsultantAnalytics = async (): Promise<ConsultantAnalytics> => {
  const { data } = await api.get<ApiResponse<ConsultantAnalytics>>('/consultant/analytics');
  return data.data;
};
