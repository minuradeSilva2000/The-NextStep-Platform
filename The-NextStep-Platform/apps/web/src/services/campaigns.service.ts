import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  CampaignContribution,
  CampaignContributionsResponse,
  CampaignDetail,
  CampaignFilters,
  CampaignListResponse,
  CampaignReportFormat,
  CampaignReportResponse,
  CreateCampaignInput,
  CreateContributionInput,
  CampaignItemInput,
  UpdateCampaignInput,
} from '@/types/campaign.types';

const buildQuery = (params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    query.append(key, String(value));
  }
  const serialized = query.toString();
  return serialized ? `?${serialized}` : '';
};

export const getCampaigns = async (
  filters: CampaignFilters = {}
): Promise<CampaignListResponse> => {
  const { data } = await api.get<ApiResponse<CampaignListResponse>>(
    `/campaigns${buildQuery(filters as Record<string, string | number | undefined>)}`
  );
  return data.data;
};

export const getCampaign = async (id: string): Promise<CampaignDetail> => {
  const { data } = await api.get<ApiResponse<CampaignDetail>>(`/campaigns/${id}`);
  return data.data;
};

export const getAdminCampaigns = async (
  filters: CampaignFilters = {}
): Promise<CampaignListResponse> => {
  const { data } = await api.get<ApiResponse<CampaignListResponse>>(
    `/admin/campaigns${buildQuery(filters as Record<string, string | number | undefined>)}`
  );
  return data.data;
};

export const getAdminCampaign = async (id: string): Promise<CampaignDetail> => {
  const { data } = await api.get<ApiResponse<CampaignDetail>>(`/admin/campaigns/${id}`);
  return data.data;
};

export const createCampaign = async (payload: CreateCampaignInput): Promise<CampaignDetail> => {
  const { data } = await api.post<ApiResponse<CampaignDetail>>('/campaigns', payload);
  return data.data;
};

export const updateCampaign = async (
  id: string,
  payload: UpdateCampaignInput
): Promise<CampaignDetail> => {
  const { data } = await api.put<ApiResponse<CampaignDetail>>(`/campaigns/${id}`, payload);
  return data.data;
};

export const publishCampaign = async (id: string): Promise<CampaignDetail> => {
  const { data } = await api.patch<ApiResponse<CampaignDetail>>(`/campaigns/${id}/publish`);
  return data.data;
};

export const addCampaignItem = async (
  id: string,
  payload: CampaignItemInput
): Promise<CampaignItemInput> => {
  const { data } = await api.post<ApiResponse<CampaignItemInput>>(
    `/campaigns/${id}/items`,
    payload
  );
  return data.data;
};

export const submitContribution = async (
  id: string,
  payload: CreateContributionInput
): Promise<CampaignContribution> => {
  const { data } = await api.post<ApiResponse<CampaignContribution>>(
    `/campaigns/${id}/contribute`,
    payload
  );
  return data.data;
};

export const getCampaignContributions = async (
  id: string
): Promise<CampaignContributionsResponse> => {
  const { data } = await api.get<ApiResponse<CampaignContribution[]>>(
    `/admin/campaigns/${id}/contributions`
  );
  return { data: data.data };
};

export const getMyCampaignContributions = async (): Promise<CampaignContributionsResponse> => {
  const { data } = await api.get<ApiResponse<CampaignContribution[]>>(
    '/campaigns/my-contributions'
  );
  return { data: data.data };
};

export const verifyContribution = async (id: string): Promise<CampaignContribution> => {
  const { data } = await api.patch<ApiResponse<CampaignContribution>>(
    `/contributions/${id}/verify`
  );
  return data.data;
};

export const downloadCampaignReport = async (
  id: string,
  format: Exclude<CampaignReportFormat, 'json'>
) => {
  const response = await api.get(`/campaigns/${id}/report?format=${format}`, {
    responseType: 'blob',
  });
  return response.data as Blob;
};

export const getCampaignReport = async (id: string, format: CampaignReportFormat = 'json') => {
  const { data } = await api.get<ApiResponse<CampaignReportResponse | CampaignDetail>>(
    `/campaigns/${id}/report${buildQuery({ format })}`
  );
  return data.data;
};
