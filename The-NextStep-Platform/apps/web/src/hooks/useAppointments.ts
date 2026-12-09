import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import * as appointmentsService from '@/services/appointments.service';
import type {
  AvailabilitySettingsInput,
  BlockedDateInput,
  BookAppointmentInput,
  CancelAppointmentInput,
  ConfirmAppointmentInput,
  FeedbackInput,
} from '@/types/appointment.types';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error as { response?: { data?: { message?: string } } };
    return response.response?.data?.message || fallback;
  }

  return fallback;
};

export const appointmentKeys = {
  all: ['appointments'] as const,
  consultants: () => [...appointmentKeys.all, 'consultants'] as const,
  consultantDetail: (id: string) => [...appointmentKeys.all, 'consultant', id] as const,
  consultantAvailability: (id: string, params: { start_date?: string; end_date?: string }) =>
    [...appointmentKeys.all, 'availability', id, params] as const,
  myAppointments: () => [...appointmentKeys.all, 'my'] as const,
  myAvailability: () => [...appointmentKeys.all, 'my-availability'] as const,
};

export const useConsultants = (
  filters: { search?: string; specialization?: string; available?: boolean } = {}
) =>
  useQuery({
    queryKey: [...appointmentKeys.consultants(), filters],
    queryFn: () => appointmentsService.getConsultants(filters),
    staleTime: 1000 * 30,
  });

export const useConsultant = (id: string) =>
  useQuery({
    queryKey: appointmentKeys.consultantDetail(id),
    queryFn: () => appointmentsService.getConsultant(id),
    enabled: !!id,
    staleTime: 1000 * 30,
  });

export const useConsultantAvailability = (
  id: string,
  params: { start_date?: string; end_date?: string }
) =>
  useQuery({
    queryKey: appointmentKeys.consultantAvailability(id, params),
    queryFn: () => appointmentsService.getConsultantAvailability(id, params),
    enabled: !!id,
    staleTime: 1000 * 15,
  });

export const useMyAppointments = () =>
  useQuery({
    queryKey: appointmentKeys.myAppointments(),
    queryFn: appointmentsService.getMyAppointments,
    staleTime: 1000 * 20,
  });

export const useBookAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BookAppointmentInput) => appointmentsService.bookAppointment(payload),
    onSuccess: () => {
      toast.success('Appointment booked');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to book appointment'));
    },
  });
};

export const useCancelAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CancelAppointmentInput }) =>
      appointmentsService.cancelAppointment(id, payload),
    onSuccess: () => {
      toast.success('Appointment cancelled');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to cancel appointment'));
    },
  });
};

export const useConfirmAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: ConfirmAppointmentInput }) =>
      appointmentsService.confirmAppointment(id, payload),
    onSuccess: () => {
      toast.success('Appointment confirmed');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to confirm appointment'));
    },
  });
};

export const useSubmitFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: FeedbackInput }) =>
      appointmentsService.submitAppointmentFeedback(id, payload),
    onSuccess: () => {
      toast.success('Feedback submitted');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to submit feedback'));
    },
  });
};

export const useMyConsultantAvailability = () =>
  useQuery({
    queryKey: appointmentKeys.myAvailability(),
    queryFn: appointmentsService.getMyConsultantAvailability,
    staleTime: 1000 * 20,
  });

export const useUpdateConsultantAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AvailabilitySettingsInput) =>
      appointmentsService.updateMyAvailability(payload),
    onSuccess: () => {
      toast.success('Availability updated');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update availability'));
    },
  });
};

export const useAddBlockedDate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BlockedDateInput) => appointmentsService.addBlockedDate(payload),
    onSuccess: () => {
      toast.success('Blocked date added');
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add blocked date'));
    },
  });
};
