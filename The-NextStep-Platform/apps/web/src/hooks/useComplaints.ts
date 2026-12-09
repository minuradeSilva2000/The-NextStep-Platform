import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import complaintService, { Complaint } from '@/services/complaints.service';
import toast from 'react-hot-toast';

type CreateComplaintInput = {
  category: string;
  subject: string;
  description: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  relatedEntity?: string;
  relatedEntityId?: string;
  attachmentUrls?: string[];
};

type AddMessageInput = {
  message: string;
  isInternal?: boolean;
  attachmentUrl?: string;
};

type UpdateStatusInput = {
  status: string;
  notes?: string;
};

type AssignComplaintInput = {
  assignedTo: string;
  notes?: string;
};

type ResolveComplaintInput = {
  resolutionNotes: string;
};

type ApiLikeError = {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiLikeError;
  return apiError?.response?.data?.message || fallback;
};

const getErrorStatus = (error: unknown): number | undefined => {
  const apiError = error as ApiLikeError;
  return apiError?.response?.status;
};

type ComplaintFilters = {
  status?: string;
  priority?: string;
};

export const useComplaints = (filters: ComplaintFilters = {}) => {
  const queryClient = useQueryClient();
  const { status, priority } = filters;

  // Get student complaints
  const {
    data: complaintsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['complaints', status || '', priority || ''],
    queryFn: () =>
      complaintService.getComplaints({
        limit: 50,
        offset: 0,
        status,
        priority,
      }),
  });

  // Create complaint
  const createMutation = useMutation({
    mutationFn: complaintService.createComplaint,
    onSuccess: (data) => {
      toast.success('Complaint submitted successfully');
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      return data;
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to submit complaint'));
    },
  });

  // Add message
  const addMessageMutation = useMutation({
    mutationFn: ({
      complaintId,
      data,
    }: {
      complaintId: string;
      data: { message: string; isInternal?: boolean; attachmentUrl?: string };
    }) => complaintService.addMessage(complaintId, data),
    onSuccess: () => {
      toast.success('Message added successfully');
      queryClient.invalidateQueries({ queryKey: ['complaintDetail'] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add message'));
    },
  });

  return {
    complaints: complaintsData?.data || [],
    total: complaintsData?.pagination.total || 0,
    isLoading,
    error,
    refetch,
    createComplaint: (data: CreateComplaintInput) => createMutation.mutateAsync(data),
    isCreating: createMutation.isPending,
    addMessage: (complaintId: string, data: AddMessageInput) =>
      addMessageMutation.mutateAsync({ complaintId, data }),
    isAddingMessage: addMessageMutation.isPending,
  };
};

export const useComplaintDetail = (trackingId?: string, enabled: boolean = true) => {
  const {
    data: complaintDetail,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['complaintDetail', trackingId],
    queryFn: () => complaintService.getComplaintDetail(trackingId!),
    enabled: !!trackingId && enabled,
  });

  const complaintId = complaintDetail?.complaint?.id;

  // Add message
  const addMessageMutation = useMutation({
    mutationFn: (data: AddMessageInput) => {
      if (!complaintId) {
        return Promise.reject(new Error('Complaint not loaded'));
      }
      return complaintService.addMessage(complaintId, data);
    },
    onSuccess: () => {
      toast.success('Message added successfully');
      refetch();
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add message'));
    },
  });

  // Get messages
  const {
    data: messages,
    isLoading: loadingMessages,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ['complaintMessages', complaintId],
    queryFn: () => (complaintId ? complaintService.getMessages(complaintId) : Promise.resolve([])),
    enabled: !!complaintId,
  });

  return {
    complaintDetail,
    messages: messages || [],
    isLoading,
    loadingMessages,
    error,
    refetch,
    refetchMessages,
    addMessage: (data: AddMessageInput) => addMessageMutation.mutateAsync(data),
    isAddingMessage: addMessageMutation.isPending,
  };
};

type AdminComplaintFilters = {
  status?: string;
  priority?: string;
  assignedTo?: string;
};

export const useAdminComplaints = (
  enabled: boolean = true,
  filters: AdminComplaintFilters = {}
) => {
  const queryClient = useQueryClient();
  const defaultParams = { limit: 50, offset: 0 };
  const { status, priority, assignedTo } = filters;

  const emptyAdminResponse = {
    data: [] as Complaint[],
    pagination: { total: 0, limit: defaultParams.limit, offset: defaultParams.offset },
  };

  const {
    data: complaintsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['adminComplaints', status || '', priority || '', assignedTo || ''],
    queryFn: () =>
      enabled
        ? complaintService.getAllComplaints({
            ...defaultParams,
            status,
            priority,
            assignedTo,
          })
        : Promise.resolve(emptyAdminResponse),
    enabled,
    retry: (failureCount, error: unknown) => {
      const status = getErrorStatus(error);
      if (status === 403 || status === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });

  // Update status
  const updateStatusMutation = useMutation({
    mutationFn: ({
      complaintId,
      data,
    }: {
      complaintId: string;
      data: { status: string; notes?: string };
    }) => complaintService.updateStatus(complaintId, data),
    onSuccess: () => {
      toast.success('Complaint status updated');
      queryClient.invalidateQueries({ queryKey: ['adminComplaints'] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    },
  });

  // Assign complaint
  const assignMutation = useMutation({
    mutationFn: ({
      complaintId,
      data,
    }: {
      complaintId: string;
      data: { assignedTo: string; notes?: string };
    }) => complaintService.assignComplaint(complaintId, data),
    onSuccess: () => {
      toast.success('Complaint assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['adminComplaints'] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to assign complaint'));
    },
  });

  // Resolve complaint
  const resolveMutation = useMutation({
    mutationFn: ({
      complaintId,
      data,
    }: {
      complaintId: string;
      data: { resolutionNotes: string };
    }) => complaintService.resolveComplaint(complaintId, data),
    onSuccess: () => {
      toast.success('Complaint resolved successfully');
      queryClient.invalidateQueries({ queryKey: ['adminComplaints'] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to resolve complaint'));
    },
  });

  return {
    complaints: complaintsData?.data || [],
    total: complaintsData?.pagination.total || 0,
    isLoading,
    error,
    refetch: () => (enabled ? refetch() : Promise.resolve()),
    updateStatus: (complaintId: string, data: UpdateStatusInput) =>
      updateStatusMutation.mutateAsync({ complaintId, data }),
    isUpdatingStatus: updateStatusMutation.isPending,
    assignComplaint: (complaintId: string, data: AssignComplaintInput) =>
      assignMutation.mutateAsync({ complaintId, data }),
    isAssigning: assignMutation.isPending,
    resolveComplaint: (complaintId: string, data: ResolveComplaintInput) =>
      resolveMutation.mutateAsync({ complaintId, data }),
    isResolving: resolveMutation.isPending,
  };
};
