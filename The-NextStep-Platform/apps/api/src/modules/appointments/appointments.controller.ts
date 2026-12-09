import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  consultantDirectoryQuerySchema,
  consultantAvailabilityQuerySchema,
  type BookAppointmentInput,
  type BlockedDateInput,
  type CancelAppointmentInput,
  type ConfirmAppointmentInput,
  type ConsultantAvailabilityInput,
  type FeedbackInput,
} from './appointments.schema.js';
import * as appointmentsService from './appointments.service.js';

const ensureUser = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }

  return req.user;
};

export const listConsultants = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const query = consultantDirectoryQuerySchema.parse(req.query);
    const consultants = await appointmentsService.listConsultants(query);
    return sendSuccess(res, consultants, 'Consultants retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getConsultantDetail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const consultant = await appointmentsService.getConsultantDetail(String(req.params.id));
    if (!consultant) {
      return next(new AppError(404, 'Consultant profile not found'));
    }
    return sendSuccess(res, consultant, 'Consultant profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getConsultantAvailability = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = consultantAvailabilityQuerySchema.parse(req.query);
    const availability = await appointmentsService.getConsultantAvailability(
      String(req.params.id),
      query
    );

    if (!availability) {
      return next(new AppError(404, 'Consultant profile not found'));
    }

    return sendSuccess(res, availability, 'Consultant availability retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getMyAvailability = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const availability = await appointmentsService.getMyAvailability(user.userId);
    return sendSuccess(res, availability, 'Availability retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const bookAppointment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const appointment = await appointmentsService.createAppointment(
      user.userId,
      req.body as BookAppointmentInput
    );
    return sendSuccess(res, appointment, 'Appointment booked successfully');
  } catch (error) {
    if (
      (error as Error).message.includes('not found') ||
      (error as Error).message.includes('available')
    ) {
      return next(new AppError(400, (error as Error).message));
    }
    next(error);
  }
};

export const listAppointments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const appointments = await appointmentsService.listAppointments({
      userId: user.userId,
      role: user.role as 'student' | 'consultant',
    });
    return sendSuccess(res, appointments, 'Appointments retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const confirmAppointment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);

    const appointment = await appointmentsService.confirmAppointment(
      String(req.params.id),
      user.userId,
      req.body as ConfirmAppointmentInput
    );

    return sendSuccess(res, appointment, 'Appointment confirmed successfully');
  } catch (error) {
    if (
      (error as Error).message.includes('not found') ||
      (error as Error).message.includes('denied')
    ) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const appointment = await appointmentsService.cancelAppointment(
      String(req.params.id),
      { userId: user.userId, role: user.role as 'student' | 'consultant' },
      req.body as CancelAppointmentInput
    );
    return sendSuccess(res, appointment, 'Appointment cancelled successfully');
  } catch (error) {
    if (
      (error as Error).message.includes('not found') ||
      (error as Error).message.includes('denied')
    ) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const submitFeedback = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const feedback = await appointmentsService.submitFeedback(
      String(req.params.id),
      user.userId,
      req.body as FeedbackInput
    );
    return sendSuccess(res, feedback, 'Feedback submitted successfully');
  } catch (error) {
    if (
      (error as Error).message.includes('not found') ||
      (error as Error).message.includes('completed')
    ) {
      return next(new AppError(400, (error as Error).message));
    }
    next(error);
  }
};

export const updateConsultantAvailability = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = ensureUser(req);
    const availability = await appointmentsService.updateConsultantAvailability(
      user.userId,
      req.body as ConsultantAvailabilityInput
    );
    return sendSuccess(res, availability, 'Availability updated successfully');
  } catch (error) {
    next(error);
  }
};

export const addBlockedDate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const blockedDate = await appointmentsService.addBlockedDate(
      user.userId,
      req.body as BlockedDateInput
    );
    return sendSuccess(res, blockedDate, 'Blocked date added successfully');
  } catch (error) {
    next(error);
  }
};
