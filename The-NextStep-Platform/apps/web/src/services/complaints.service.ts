import axiosInstance from '@/lib/axios';

export interface Complaint {
  id: string;
  tracking_id: string;
  submitted_by: string;
  category: string;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  assigned_to: string | null;
  related_entity: string | null;
  related_entity_id: string | null;
  attachment_urls: string[] | null;
  resolved_at: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ComplaintMessage {
  id: string;
  complaint_id: string;
  sender_id: string;
  message: string;
  is_internal: boolean;
  attachment_url: string | null;
  created_at: string;
}

export interface ComplaintTimeline {
  id: string;
  complaint_id: string;
  action: string;
  actor_id: string | null;
  notes: string | null;
  old_status: string | null;
  new_status: string | null;
  created_at: string;
}

export interface User {
  id: string;
  full_name: string;
  email: string;
}

export interface ComplaintDetail {
  complaint: Complaint;
  submitter: User;
  assignedAdmin: User | null;
  messages: ComplaintMessage[];
  timeline: ComplaintTimeline[];
}

const complaintService = {
  /**
   * Submit a new complaint
   */
  async createComplaint(data: {
    category: string;
    subject: string;
    description: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    relatedEntity?: string;
    relatedEntityId?: string;
    attachmentUrls?: string[];
  }) {
    const response = await axiosInstance.post<{ data: Complaint }>('/complaints', data);
    return response.data.data;
  },

  /**
   * Get student's own complaints
   */
  async getComplaints(params?: {
    status?: string;
    priority?: string;
    limit?: number;
    offset?: number;
  }) {
    const response = await axiosInstance.get<{
      data: Complaint[];
      pagination: { total: number; limit: number; offset: number };
    }>('/complaints', { params });
    return response.data;
  },

  /**
   * Get all complaints (admin only)
   */
  async getAllComplaints(params?: {
    status?: string;
    priority?: string;
    assignedTo?: string;
    limit?: number;
    offset?: number;
  }) {
    const response = await axiosInstance.get<{
      data: Complaint[];
      pagination: { total: number; limit: number; offset: number };
    }>('/complaints/admin/list', { params });
    return response.data;
  },

  /**
   * Get complaint detail by tracking ID
   */
  async getComplaintDetail(trackingId: string) {
    const response = await axiosInstance.get<{ data: ComplaintDetail }>(
      `/complaints/${trackingId}`
    );
    return response.data.data;
  },

  /**
   * Update complaint status (admin only)
   */
  async updateStatus(
    complaintId: string,
    data: {
      status: string;
      notes?: string;
    }
  ) {
    const response = await axiosInstance.patch<{ data: Complaint }>(
      `/complaints/${complaintId}/status`,
      data
    );
    return response.data.data;
  },

  /**
   * Assign complaint to admin
   */
  async assignComplaint(
    complaintId: string,
    data: {
      assignedTo: string;
      notes?: string;
    }
  ) {
    const response = await axiosInstance.patch<{ data: Complaint }>(
      `/complaints/${complaintId}/assign`,
      data
    );
    return response.data.data;
  },

  /**
   * Resolve complaint (admin only)
   */
  async resolveComplaint(
    complaintId: string,
    data: {
      resolutionNotes: string;
    }
  ) {
    const response = await axiosInstance.patch<{ data: Complaint }>(
      `/complaints/${complaintId}/resolve`,
      data
    );
    return response.data.data;
  },

  /**
   * Add message to complaint thread
   */
  async addMessage(
    complaintId: string,
    data: {
      message: string;
      isInternal?: boolean;
      attachmentUrl?: string;
    }
  ) {
    const response = await axiosInstance.post<{ data: ComplaintMessage }>(
      `/complaints/${complaintId}/messages`,
      data
    );
    return response.data.data;
  },

  /**
   * Get messages for a complaint
   */
  async getMessages(complaintId: string) {
    const response = await axiosInstance.get<{ data: ComplaintMessage[] }>(
      `/complaints/${complaintId}/messages`
    );
    return response.data.data;
  },
};

export default complaintService;
