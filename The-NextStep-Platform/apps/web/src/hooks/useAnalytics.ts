import { useQuery } from '@tanstack/react-query';
import * as analyticsService from '@/services/analytics.service';
import type {
  AdminAnalytics,
  CompanyAnalytics,
  ConsultantAnalytics,
  StudentAnalytics,
} from '@/types/analytics.types';

export const analyticsKeys = {
  all: ['analytics'] as const,
  admin: () => [...analyticsKeys.all, 'admin'] as const,
  company: () => [...analyticsKeys.all, 'company'] as const,
  student: () => [...analyticsKeys.all, 'student'] as const,
  consultant: () => [...analyticsKeys.all, 'consultant'] as const,
};

export const useAdminAnalytics = () => {
  return useQuery<AdminAnalytics>({
    queryKey: analyticsKeys.admin(),
    queryFn: analyticsService.getAdminAnalytics,
    staleTime: 1000 * 30,
  });
};

export const useCompanyAnalytics = () => {
  return useQuery<CompanyAnalytics>({
    queryKey: analyticsKeys.company(),
    queryFn: analyticsService.getCompanyAnalytics,
    staleTime: 1000 * 30,
  });
};

export const useStudentAnalytics = () => {
  return useQuery<StudentAnalytics>({
    queryKey: analyticsKeys.student(),
    queryFn: analyticsService.getStudentAnalytics,
    staleTime: 1000 * 30,
  });
};

export const useConsultantAnalytics = () => {
  return useQuery<ConsultantAnalytics>({
    queryKey: analyticsKeys.consultant(),
    queryFn: analyticsService.getConsultantAnalytics,
    staleTime: 1000 * 30,
  });
};
