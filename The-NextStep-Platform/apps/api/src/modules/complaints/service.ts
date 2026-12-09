import { pool } from '../../config/db.js';
import { QueryResult } from 'pg';

export interface Complaint {
  id: string;
  tracking_id: string;
  submitted_by: string;
  category: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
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

export class ComplaintService {
  /**
   * Create a new complaint
   */
  async createComplaint(
    submittedBy: string,
    category: string,
    subject: string,
    description: string,
    priority: string = 'medium',
    relatedEntity?: string,
    relatedEntityId?: string,
    attachmentUrls?: string[]
  ): Promise<Complaint> {
    const query = `
      INSERT INTO complaints (
        submitted_by, category, subject, description, 
        priority, related_entity, related_entity_id, attachment_urls
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await pool.query(query, [
      submittedBy,
      category,
      subject,
      description,
      priority,
      relatedEntity || null,
      relatedEntityId || null,
      attachmentUrls || null,
    ]);

    return result.rows[0];
  }

  /**
   * Get complaint by ID or tracking_id
   */
  async getComplaintById(id: string): Promise<Complaint | null> {
    // tracking_id is varchar (e.g. 'CMP-2026-00001'), id is uuid.
    // PostgreSQL cannot compare them with a single = operator, so split the query.
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    const query = isUuid
      ? `SELECT * FROM complaints WHERE id = $1::uuid`
      : `SELECT * FROM complaints WHERE tracking_id = $1`;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Get complaints by user (submitted by or assigned to)
   */
  async getComplaintsByUser(
    userId: string,
    role: string,
    status?: string,
    priority?: string,
    limit: number = 10,
    offset: number = 0
  ): Promise<{ complaints: Complaint[]; total: number }> {
    let query = `SELECT * FROM complaints WHERE `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (role === 'admin') {
      // Admin sees all complaints
      conditions.push(`1=1`);
    } else {
      // Students see only their own complaints
      conditions.push(`submitted_by = $${params.length + 1}`);
      params.push(userId);
    }

    if (status) {
      conditions.push(`status = $${params.length + 1}`);
      params.push(status);
    }

    if (priority) {
      conditions.push(`priority = $${params.length + 1}`);
      params.push(priority);
    }

    query += conditions.join(' AND ');
    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;

    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count using the same filters (without limit/offset).
    let countQuery = `SELECT COUNT(*) FROM complaints`;
    let countParams: any[] = [];

    if (!(conditions.length === 1 && conditions[0] === '1=1')) {
      countQuery += ` WHERE ${conditions.join(' AND ')}`;
      countParams = params.slice(0, -2);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    return { complaints: result.rows, total };
  }

  /**
   * Get all complaints for admin with filters
   */
  async getAllComplaints(
    status?: string,
    priority?: string,
    assignedTo?: string,
    limit: number = 10,
    offset: number = 0
  ): Promise<{ complaints: Complaint[]; total: number }> {
    const params: any[] = [];
    const conditions: string[] = [];

    if (status) {
      conditions.push(`status = $${params.length + 1}`);
      params.push(status);
    }

    if (priority) {
      conditions.push(`priority = $${params.length + 1}`);
      params.push(priority);
    }

    if (assignedTo) {
      conditions.push(`assigned_to = $${params.length + 1}`);
      params.push(assignedTo);
    }

    let query = `SELECT * FROM complaints`;
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY priority DESC, created_at DESC LIMIT $${
      params.length + 1
    } OFFSET $${params.length + 2}`;

    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) FROM complaints`;
    let countParams: any[] = [];

    if (conditions.length > 0) {
      countQuery += ` WHERE ${conditions.join(' AND ')}`;
      countParams = params.slice(0, -2);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    return { complaints: result.rows, total };
  }

  /**
   * Update complaint status
   */
  async updateComplaintStatus(
    complaintId: string,
    newStatus: string,
    adminId: string,
    notes?: string
  ): Promise<Complaint> {
    const query = `
      UPDATE complaints 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [newStatus, complaintId]);

    if (result.rows.length > 0) {
      // Log to timeline
      const complaint = result.rows[0];
      await this.addTimelineEntry(
        complaintId,
        'status_changed',
        adminId,
        notes,
        undefined, // old status can be backfilled from audit context
        newStatus
      );
    }

    return result.rows[0];
  }

  /**
   * Assign complaint to admin
   */
  async assignComplaint(
    complaintId: string,
    assignToId: string,
    assignedBy: string,
    notes?: string
  ): Promise<Complaint> {
    const query = `
      UPDATE complaints 
      SET assigned_to = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [assignToId, complaintId]);

    if (result.rows.length > 0) {
      await this.addTimelineEntry(
        complaintId,
        'assigned',
        assignedBy,
        notes || `Assigned to staff member`
      );
    }

    return result.rows[0];
  }

  /**
   * Resolve complaint
   */
  async resolveComplaint(
    complaintId: string,
    resolutionNotes: string,
    adminId: string
  ): Promise<Complaint> {
    const query = `
      UPDATE complaints 
      SET 
        status = 'resolved',
        resolved_at = NOW(),
        resolution_notes = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [resolutionNotes, complaintId]);

    if (result.rows.length > 0) {
      await this.addTimelineEntry(complaintId, 'resolved', adminId, resolutionNotes);
    }

    return result.rows[0];
  }

  /**
   * Add message to complaint thread
   */
  async addMessage(
    complaintId: string,
    senderId: string,
    message: string,
    isInternal: boolean = false,
    attachmentUrl?: string
  ): Promise<ComplaintMessage> {
    const query = `
      INSERT INTO complaint_messages (
        complaint_id, sender_id, message, is_internal, attachment_url
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pool.query(query, [
      complaintId,
      senderId,
      message,
      isInternal,
      attachmentUrl || null,
    ]);

    return result.rows[0];
  }

  /**
   * Get messages for a complaint
   */
  async getMessages(
    complaintId: string,
    includeInternal: boolean = false
  ): Promise<ComplaintMessage[]> {
    let query = `SELECT * FROM complaint_messages WHERE complaint_id = $1`;

    if (!includeInternal) {
      query += ` AND is_internal = false`;
    }

    query += ` ORDER BY created_at ASC`;

    const result = await pool.query(query, [complaintId]);
    return result.rows;
  }

  /**
   * Add timeline entry
   */
  async addTimelineEntry(
    complaintId: string,
    action: string,
    actorId: string,
    notes?: string,
    oldStatus?: string,
    newStatus?: string
  ): Promise<ComplaintTimeline> {
    const query = `
      INSERT INTO complaint_timeline (
        complaint_id, action, actor_id, notes, old_status, new_status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await pool.query(query, [
      complaintId,
      action,
      actorId,
      notes || null,
      oldStatus || null,
      newStatus || null,
    ]);

    return result.rows[0];
  }

  /**
   * Get timeline for a complaint
   */
  async getTimeline(complaintId: string): Promise<ComplaintTimeline[]> {
    const query = `
      SELECT * FROM complaint_timeline 
      WHERE complaint_id = $1 
      ORDER BY created_at ASC
    `;

    const result = await pool.query(query, [complaintId]);
    return result.rows;
  }

  /**
   * Get complaint detail with all related data
   */
  async getComplaintDetail(complaintId: string) {
    const complaint = await this.getComplaintById(complaintId);
    if (!complaint) return null;

    // Query related records using complaint UUID, not tracking ID.
    const messages = await this.getMessages(complaint.id);
    const timeline = await this.getTimeline(complaint.id);

    // users table has no full_name — names are on profile sub-tables.
    // COALESCE across student/company/consultant/admin profiles.
    const userNameQuery = `
      SELECT
        u.id,
        u.email,
        COALESCE(
          CONCAT_WS(' ', sp.first_name, sp.last_name),
          cp.company_name,
          CONCAT_WS(' ', cosp.first_name, cosp.last_name),
          CONCAT_WS(' ', ap.first_name, ap.last_name),
          u.email
        ) AS full_name
      FROM users u
      LEFT JOIN student_profiles  sp   ON sp.user_id  = u.id
      LEFT JOIN company_profiles  cp   ON cp.user_id  = u.id
      LEFT JOIN consultant_profiles cosp ON cosp.user_id = u.id
      LEFT JOIN admin_profiles     ap   ON ap.user_id  = u.id
      WHERE u.id = $1
    `;

    // Get submitter info
    const submitterResult = await pool.query(userNameQuery, [complaint.submitted_by]);

    // Get assigned admin info if any
    let assignedAdmin = null;
    if (complaint.assigned_to) {
      const adminResult = await pool.query(userNameQuery, [complaint.assigned_to]);
      assignedAdmin = adminResult.rows[0] ?? null;
    }

    return {
      complaint,
      submitter: submitterResult.rows[0],
      assignedAdmin,
      messages,
      timeline,
    };
  }
}

export default new ComplaintService();
