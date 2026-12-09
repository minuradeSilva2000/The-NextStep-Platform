import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  FreelanceProject,
  FreelanceBid,
  WorkAgreement,
  Milestone,
  PaymentRecord,
  CreateFreelanceProjectRequest,
  UpdateFreelanceProjectRequest,
  CreateFreelanceBidRequest,
  CreateWorkAgreementRequest,
  CreateMilestoneRequest,
  SubmitMilestoneRequest,
  InitiatePaymentRequest,
  InitiatePaymentResponse,
} from '@/types/freelance.types';

export const listFreelanceProjects = async (params?: {
  search?: string;
  skill?: string;
  minBudget?: number;
  maxBudget?: number;
}) => {
  const response = await api.get<ApiResponse<FreelanceProject[]>>('/freelance', { params });
  return response.data.data;
};

export const listCompanyFreelanceProjects = async () => {
  const response = await api.get<ApiResponse<FreelanceProject[]>>('/freelance/company/mine');
  return response.data.data;
};

export const getFreelanceProjectById = async (projectId: string) => {
  const response = await api.get<ApiResponse<FreelanceProject>>(`/freelance/${projectId}`);
  return response.data.data;
};

export const createFreelanceProject = async (data: CreateFreelanceProjectRequest) => {
  const response = await api.post<ApiResponse<FreelanceProject>>('/freelance', data);
  return response.data.data;
};

export const updateFreelanceProject = async (
  projectId: string,
  data: UpdateFreelanceProjectRequest
) => {
  const response = await api.put<ApiResponse<FreelanceProject>>(`/freelance/${projectId}`, data);
  return response.data.data;
};

export const createFreelanceBid = async (projectId: string, data: CreateFreelanceBidRequest) => {
  const response = await api.post<ApiResponse<FreelanceBid>>(`/freelance/${projectId}/bid`, data);
  return response.data.data;
};

export const getFreelanceBids = async (projectId: string) => {
  const response = await api.get<ApiResponse<FreelanceBid[]>>(`/freelance/${projectId}/bids`);
  return response.data.data;
};

export const acceptFreelanceBid = async (projectId: string, bidId: string) => {
  const response = await api.patch<
    ApiResponse<{ project: FreelanceProject; acceptedBid: FreelanceBid }>
  >(`/freelance/${projectId}/bids/${bidId}/accept`);
  return response.data.data;
};

export const rejectFreelanceBid = async (projectId: string, bidId: string) => {
  const response = await api.patch<ApiResponse<FreelanceBid>>(
    `/freelance/${projectId}/bids/${bidId}/reject`
  );
  return response.data.data;
};

export const createWorkAgreement = async (projectId: string, data: CreateWorkAgreementRequest) => {
  const response = await api.post<ApiResponse<WorkAgreement>>(
    `/freelance/${projectId}/agreement`,
    data
  );
  return response.data.data;
};

export const getWorkAgreement = async (projectId: string) => {
  const response = await api.get<ApiResponse<WorkAgreement>>(`/freelance/${projectId}/agreement`);
  return response.data.data;
};

export const signWorkAgreement = async (projectId: string) => {
  const response = await api.patch<ApiResponse<WorkAgreement>>(
    `/freelance/${projectId}/agreement/sign`
  );
  return response.data.data;
};

export const getMilestones = async (projectId: string) => {
  const response = await api.get<ApiResponse<Milestone[]>>(`/freelance/${projectId}/milestones`);
  return response.data.data;
};

export const createMilestone = async (projectId: string, data: CreateMilestoneRequest) => {
  const response = await api.post<ApiResponse<Milestone>>(
    `/freelance/${projectId}/milestones`,
    data
  );
  return response.data.data;
};

export const submitMilestone = async (milestoneId: string, data: SubmitMilestoneRequest) => {
  const response = await api.patch<ApiResponse<Milestone>>(
    `/milestones/${milestoneId}/submit`,
    data
  );
  return response.data.data;
};

export const approveMilestone = async (milestoneId: string) => {
  const response = await api.patch<ApiResponse<{ milestone: Milestone; payment: PaymentRecord }>>(
    `/milestones/${milestoneId}/approve`
  );
  return response.data.data;
};

export const initiatePayment = async (
  data: InitiatePaymentRequest
): Promise<InitiatePaymentResponse> => {
  const response = await api.post<ApiResponse<InitiatePaymentResponse>>('/payments/initiate', data);
  return response.data.data;
};

export const listPayments = async () => {
  const response = await api.get<ApiResponse<PaymentRecord[]>>('/payments');
  return response.data.data;
};
