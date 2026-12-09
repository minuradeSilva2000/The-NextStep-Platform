import { Response, NextFunction } from 'express';
import { AuthRequest as Request } from '../../middlewares/auth.js';
import complaintService from './service.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { z } from 'zod';

// Validation schemas
const createComplaintSchema = z.object({
  category: z.string().min(3, 'Category is required').max(100, 'Category too long'),
  subject: z
    .string()
    .min(10, 'Subject must be at least 10 characters')
    .max(300, 'Subject too long'),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description too long'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  relatedEntity: z.string().optional(),
  relatedEntityId: z.string().uuid().optional(),
  attachmentUrls: z.array(z.string().url()).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed']),
  notes: z.string().optional(),
});

const assignSchema = z.object({
  assignedTo: z.string().uuid('Invalid admin ID'),
  notes: z.string().optional(),
});

const resolveSchema = z.object({
  resolutionNotes: z.string().min(1, 'Resolution notes cannot be empty'),
});

const addMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
  isInternal: z.boolean().default(false),
  attachmentUrl: z.string().url().optional(),
});

export class ComplaintController {
  /**
   * POST /api/complaints - Submit a new complaint
   */
  async createComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError(401, 'Unauthorized');
      }

      const validated = createComplaintSchema.parse(req.body);

      const complaint = await complaintService.createComplaint(
        userId,
        validated.category,
        validated.subject,
        validated.description,
        validated.priority,
        validated.relatedEntity,
        validated.relatedEntityId,
        validated.attachmentUrls
      );

      // Add timeline entry
      await complaintService.addTimelineEntry(
        complaint.id,
        'created',
        userId,
        'Complaint submitted'
      );

      res.status(201).json({
        message: 'Complaint submitted successfully',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/complaints - Get complaints
   * Students see only their own, Admins see all
   */
  async getComplaints(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const role = req.user?.role;

      if (!userId || !role) {
        throw new AppError(401, 'Unauthorized');
      }

      const { status, priority, limit = 10, offset = 0 } = req.query;

      const { complaints, total } = await complaintService.getComplaintsByUser(
        userId,
        role,
        (status as string) || undefined,
        (priority as string) || undefined,
        parseInt(limit as string) || 10,
        parseInt(offset as string) || 0
      );

      res.json({
        data: complaints,
        pagination: {
          total,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/admin/complaints - Get all complaints (Admin only)
   */
  async getAllComplaints(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const role = req.user?.role;

      if (role !== 'admin') {
        throw new AppError(403, 'Only admins can access this');
      }

      const { status, priority, assignedTo, limit = 10, offset = 0 } = req.query;

      const { complaints, total } = await complaintService.getAllComplaints(
        (status as string) || undefined,
        (priority as string) || undefined,
        (assignedTo as string) || undefined,
        parseInt(limit as string) || 10,
        parseInt(offset as string) || 0
      );

      res.json({
        data: complaints,
        pagination: {
          total,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/complaints/:trackingId - Get complaint detail
   */
  async getComplaintDetail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { trackingId } = req.params;
      const userId = req.user?.userId;
      const role = req.user?.role;

      if (!userId || !role) {
        throw new AppError(401, 'Unauthorized');
      }

      const detail = await complaintService.getComplaintDetail(trackingId);

      if (!detail) {
        throw new AppError(404, 'Complaint not found');
      }

      // Check if user has access
      if (role !== 'admin' && detail.complaint.submitted_by !== userId) {
        throw new AppError(403, 'You do not have access to this complaint');
      }

      res.json({ data: detail });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/complaints/:id/status - Update complaint status
   */
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const role = req.user?.role;
      const adminId = req.user?.userId;
      const { id } = req.params;

      if (role !== 'admin' || !adminId) {
        throw new AppError(403, 'Only admins can update status');
      }

      const validated = updateStatusSchema.parse(req.body);

      const complaint = await complaintService.updateComplaintStatus(
        id,
        validated.status,
        adminId,
        validated.notes
      );

      if (!complaint) {
        throw new AppError(404, 'Complaint not found');
      }

      res.json({
        message: 'Complaint status updated',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/complaints/:id/assign - Assign complaint to admin
   */
  async assignComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const role = req.user?.role;
      const adminId = req.user?.userId;
      const { id } = req.params;

      if (role !== 'admin' || !adminId) {
        throw new AppError(403, 'Only admins can assign complaints');
      }

      const validated = assignSchema.parse(req.body);

      const complaint = await complaintService.assignComplaint(
        id,
        validated.assignedTo,
        adminId,
        validated.notes
      );

      if (!complaint) {
        throw new AppError(404, 'Complaint not found');
      }

      res.json({
        message: 'Complaint assigned successfully',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/admin/complaints/:id/resolve - Resolve complaint
   */
  async resolveComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const role = req.user?.role;
      const adminId = req.user?.userId;
      const { id } = req.params;

      if (role !== 'admin' || !adminId) {
        throw new AppError(403, 'Only admins can resolve complaints');
      }

      const validated = resolveSchema.parse(req.body);

      const complaint = await complaintService.resolveComplaint(
        id,
        validated.resolutionNotes,
        adminId
      );

      if (!complaint) {
        throw new AppError(404, 'Complaint not found');
      }

      res.json({
        message: 'Complaint resolved successfully',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/complaints/:id/messages - Add message to complaint
   */
  async addMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const role = req.user?.role;
      const { id } = req.params;

      if (!userId || !role) {
        throw new AppError(401, 'Unauthorized');
      }

      const complaint = await complaintService.getComplaintById(id);
      if (!complaint) {
        throw new AppError(404, 'Complaint not found');
      }

      // Check access
      if (role !== 'admin' && complaint.submitted_by !== userId) {
        throw new AppError(403, 'You do not have access to this complaint');
      }

      const validated = addMessageSchema.parse(req.body);

      // Internal messages only for admins
      const isInternal = role === 'admin' ? validated.isInternal : false;

      const message = await complaintService.addMessage(
        id,
        userId,
        validated.message,
        isInternal,
        validated.attachmentUrl
      );

      res.status(201).json({
        message: 'Message added successfully',
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/complaints/:id/messages - Get messages for a complaint
   */
  async getMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const role = req.user?.role;
      const { id } = req.params;

      if (!userId || !role) {
        throw new AppError(401, 'Unauthorized');
      }

      const complaint = await complaintService.getComplaintById(id);
      if (!complaint) {
        throw new AppError(404, 'Complaint not found');
      }

      // Check access
      if (role !== 'admin' && complaint.submitted_by !== userId) {
        throw new AppError(403, 'You do not have access to this complaint');
      }

      const includeInternal = role === 'admin';
      const messages = await complaintService.getMessages(id, includeInternal);

      res.json({ data: messages });
    } catch (error) {
      next(error);
    }
  }
}

export default new ComplaintController();
