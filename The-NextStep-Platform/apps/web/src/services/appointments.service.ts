import api from '@/lib/axios';
import type { ApiResponse } from '@/types/api.types';
import type {
  AppointmentRecord,
  AvailabilitySettingsInput,
  BlockedDateInput,
  BookAppointmentInput,
  CancelAppointmentInput,
  ConfirmAppointmentInput,
  ConsultantAvailabilityResponse,
  ConsultantAvailabilityRow,
  ConsultantDetail,
  ConsultantDirectoryItem,
  FeedbackInput,
} from '@/types/appointment.types';

const buildQueryString = (params: Record<string, string | boolean | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) {
      continue;
    }
    query.append(key, String(value));
  }
  const serialized = query.toString();
  return serialized ? `?${serialized}` : '';
};

export const getConsultants = async (
  params: {
    search?: string;
    specialization?: string;
    available?: boolean;
  } = {}
): Promise<ConsultantDirectoryItem[]> => {
  const { data } = await api.get<ApiResponse<ConsultantDirectoryItem[]>>(
    `/consultants${buildQueryString(params)}`
  );
  return data.data;
};

export const getConsultant = async (id: string): Promise<ConsultantDetail> => {
  const { data } = await api.get<ApiResponse<ConsultantDetail>>(`/consultants/${id}`);
  return data.data;
};

export const getConsultantAvailability = async (
  id: string,
  params: { start_date?: string; end_date?: string } = {}
): Promise<ConsultantAvailabilityResponse> => {
  const { data } = await api.get<ApiResponse<ConsultantAvailabilityResponse>>(
    `/consultants/${id}/availability${buildQueryString(params)}`
  );
  return data.data;
};

export const bookAppointment = async (
  payload: BookAppointmentInput
): Promise<AppointmentRecord> => {
  const { data } = await api.post<ApiResponse<AppointmentRecord>>('/appointments', payload);
  return data.data;
};

export const getMyAppointments = async (): Promise<AppointmentRecord[]> => {
  const { data } = await api.get<ApiResponse<AppointmentRecord[]>>('/appointments');
  return data.data;
};

export const confirmAppointment = async (
  id: string,
  payload: ConfirmAppointmentInput = {}
): Promise<AppointmentRecord> => {
  const { data } = await api.patch<ApiResponse<AppointmentRecord>>(
    `/appointments/${id}/confirm`,
    payload
  );
  return data.data;
};

export const cancelAppointment = async (
  id: string,
  payload: CancelAppointmentInput
): Promise<AppointmentRecord> => {
  const { data } = await api.patch<ApiResponse<AppointmentRecord>>(
    `/appointments/${id}/cancel`,
    payload
  );
  return data.data;
};

export const submitAppointmentFeedback = async (
  id: string,
  payload: FeedbackInput
): Promise<unknown> => {
  const { data } = await api.post<ApiResponse<unknown>>(`/appointments/${id}/feedback`, payload);
  return data.data;
};

export const getMyConsultantAvailability = async () => {
  const { data } = await api.get<
    ApiResponse<{
      consultant: ConsultantDirectoryItem;
      availability: ConsultantAvailabilityRow[];
      blocked_dates: Array<{
        id: string;
        blocked_date: string;
        reason?: string | null;
        created_at: string;
      }>;
    }>
  >('/consultant/availability');
  return data.data;
};

export const updateMyAvailability = async (
  payload: AvailabilitySettingsInput
): Promise<unknown> => {
  const { data } = await api.put<ApiResponse<unknown>>('/consultant/availability', payload);
  return data.data;
};

export const addBlockedDate = async (payload: BlockedDateInput): Promise<unknown> => {
  const { data } = await api.post<ApiResponse<unknown>>('/consultant/blocked-dates', payload);
  return data.data;
};
// appointments.service.ts
