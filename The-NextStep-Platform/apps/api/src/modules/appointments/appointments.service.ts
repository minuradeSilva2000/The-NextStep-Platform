import { pool } from '../../config/db.js';
import { createNotification } from '../notifications/notifications.module.js';
import type { PoolClient } from 'pg';
import type {
  BookAppointmentInput,
  BlockedDateInput,
  CancelAppointmentInput,
  ConfirmAppointmentInput,
  ConsultantAvailabilityInput,
  ConsultantAvailabilityQuery,
  ConsultantDirectoryQuery,
  FeedbackInput,
} from './appointments.schema.js';

type DbClient = PoolClient;

type AppointmentContext = {
  userId: string;
  role: 'student' | 'consultant';
};

const pad = (value: number) => String(value).padStart(2, '0');

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseDateOnly = (value: string) => new Date(`${value}T00:00:00`);

const parseTimeToMinutes = (time: string) => {
  const [hours, minutes, seconds = '0'] = time.split(':');
  return Number(hours) * 60 + Number(minutes) + Math.floor(Number(seconds) / 60);
};

const formatMinutesToTime = (minutes: number) => {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const remainingMinutes = normalized % 60;
  return `${pad(hours)}:${pad(remainingMinutes)}:00`;
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const getProfileId = async (client: DbClient, role: 'student' | 'consultant', userId: string) => {
  const table = role === 'student' ? 'student_profiles' : 'consultant_profiles';
  const { rows } = await client.query(`SELECT id FROM ${table} WHERE user_id = $1`, [userId]);
  return rows[0]?.id as string | undefined;
};

const getConsultantByUserId = async (userId: string) => {
  const { rows } = await pool.query(
    `SELECT cp.*, u.email
     FROM consultant_profiles cp
     INNER JOIN users u ON u.id = cp.user_id
     WHERE cp.user_id = $1`,
    [userId]
  );
  return rows[0];
};

const getConsultantById = async (consultantId: string) => {
  const { rows } = await pool.query(
    `SELECT cp.*, u.email
     FROM consultant_profiles cp
     INNER JOIN users u ON u.id = cp.user_id
     WHERE cp.id = $1`,
    [consultantId]
  );
  return rows[0];
};

const getAvailabilityRows = async (consultantId: string) => {
  const { rows } = await pool.query(
    `SELECT id, consultant_id, day_of_week, start_time, end_time, slot_duration, is_active, created_at
     FROM consultant_availability
     WHERE consultant_id = $1
     ORDER BY day_of_week ASC, start_time ASC`,
    [consultantId]
  );
  return rows;
};

const getBlockedDates = async (consultantId: string, startDate: string, endDate: string) => {
  const { rows } = await pool.query(
    `SELECT blocked_date, reason
     FROM consultant_blocked_dates
     WHERE consultant_id = $1
       AND blocked_date BETWEEN $2::date AND $3::date`,
    [consultantId, startDate, endDate]
  );
  return rows;
};

const getAppointmentsInRange = async (consultantId: string, startDate: string, endDate: string) => {
  const { rows } = await pool.query(
    `SELECT scheduled_date, start_time, end_time
     FROM appointments
     WHERE consultant_id = $1
       AND scheduled_date BETWEEN $2::date AND $3::date
       AND status IN ('pending', 'confirmed')`,
    [consultantId, startDate, endDate]
  );
  return rows;
};

const buildAvailabilityCalendar = async (
  consultantId: string,
  startDate: string,
  endDate: string
) => {
  const availabilityRows = await getAvailabilityRows(consultantId);
  const blockedRows = await getBlockedDates(consultantId, startDate, endDate);
  const appointmentRows = await getAppointmentsInRange(consultantId, startDate, endDate);

  const blockedMap = new Map<string, string | null>();
  for (const row of blockedRows as Array<{ blocked_date: string | Date; reason?: string | null }>) {
    blockedMap.set(formatDate(new Date(row.blocked_date)), row.reason ?? null);
  }

  const appointmentMap = new Map<string, Array<{ start_time: string; end_time: string }>>();
  for (const appointment of appointmentRows as Array<{
    scheduled_date: string | Date;
    start_time: string;
    end_time: string;
  }>) {
    const dateKey = formatDate(new Date(appointment.scheduled_date));
    const existing = appointmentMap.get(dateKey) ?? [];
    existing.push({ start_time: appointment.start_time, end_time: appointment.end_time });
    appointmentMap.set(dateKey, existing);
  }

  const calendar: Array<{
    date: string;
    day_of_week: number;
    blocked: boolean;
    slots: Array<{
      start_time: string;
      end_time: string;
      available: boolean;
      reason?: string | null;
    }>;
  }> = [];

  const today = parseDateOnly(startDate);
  const lastDate = parseDateOnly(endDate);

  for (let cursor = new Date(today); cursor <= lastDate; cursor = addDays(cursor, 1)) {
    const dateKey = formatDate(cursor);
    const blockedReason = blockedMap.get(dateKey) ?? null;
    const dayOfWeek = cursor.getDay();
    const slots: Array<{
      start_time: string;
      end_time: string;
      available: boolean;
      reason?: string | null;
    }> = [];

    if (!blockedReason) {
      const matchingAvailability = availabilityRows.filter(
        (row) => row.is_active && row.day_of_week === dayOfWeek
      );

      for (const availability of matchingAvailability) {
        const availabilityStart = parseTimeToMinutes(availability.start_time);
        const availabilityEnd = parseTimeToMinutes(availability.end_time);
        const slotDuration = Number(availability.slot_duration ?? 60);
        const currentAppointments = appointmentMap.get(dateKey) ?? [];

        for (
          let slotStart = availabilityStart;
          slotStart + slotDuration <= availabilityEnd;
          slotStart += slotDuration
        ) {
          const startTime = formatMinutesToTime(slotStart);
          const endTime = formatMinutesToTime(slotStart + slotDuration);
          const hasConflict = currentAppointments.some(
            (appointment) => startTime < appointment.end_time && endTime > appointment.start_time
          );

          slots.push({
            start_time: startTime,
            end_time: endTime,
            available: !hasConflict,
          });
        }
      }
    }

    calendar.push({
      date: dateKey,
      day_of_week: dayOfWeek,
      blocked: Boolean(blockedReason),
      slots: blockedReason
        ? [{ start_time: '', end_time: '', available: false, reason: blockedReason }]
        : slots,
    });
  }

  return calendar;
};

const ensureSlotAvailability = async (
  client: DbClient,
  consultantId: string,
  scheduledDate: string,
  startTime: string,
  endTime: string
) => {
  const { rows: blockedRows } = await client.query(
    `SELECT 1
     FROM consultant_blocked_dates
     WHERE consultant_id = $1 AND blocked_date = $2::date
     LIMIT 1`,
    [consultantId, scheduledDate]
  );

  if (blockedRows[0]) {
    throw new Error('Selected date is blocked');
  }

  const dayOfWeek = parseDateOnly(scheduledDate).getDay();
  const { rows: availabilityRows } = await client.query(
    `SELECT start_time, end_time, slot_duration
     FROM consultant_availability
     WHERE consultant_id = $1 AND day_of_week = $2 AND is_active = TRUE`,
    [consultantId, dayOfWeek]
  );

  const requestedStart = parseTimeToMinutes(startTime);
  const requestedEnd = parseTimeToMinutes(endTime);
  const hasMatchingAvailability = (
    availabilityRows as Array<{
      start_time: string;
      end_time: string;
      slot_duration?: number;
    }>
  ).some((availability) => {
    const availabilityStart = parseTimeToMinutes(availability.start_time);
    const availabilityEnd = parseTimeToMinutes(availability.end_time);
    const slotDuration = Number(availability.slot_duration ?? 60);
    return (
      requestedStart >= availabilityStart &&
      requestedEnd <= availabilityEnd &&
      requestedEnd - requestedStart === slotDuration
    );
  });

  if (!hasMatchingAvailability) {
    throw new Error('Selected time slot is not available');
  }

  const { rows: conflicts } = await client.query(
    `SELECT 1
     FROM appointments
     WHERE consultant_id = $1
       AND scheduled_date = $2::date
       AND status IN ('pending', 'confirmed')
       AND start_time < $4::time
       AND end_time > $3::time
     LIMIT 1`,
    [consultantId, scheduledDate, startTime, endTime]
  );

  if (conflicts[0]) {
    throw new Error('Selected time slot is no longer available');
  }
};

export const listConsultants = async (query: ConsultantDirectoryQuery) => {
  const conditions: string[] = [];
  const values: Array<string | boolean> = [];

  if (query.available !== undefined) {
    conditions.push(`cp.is_available = $${values.length + 1}`);
    values.push(query.available);
  }

  if (query.search) {
    conditions.push(`(
      cp.first_name ILIKE $${values.length + 1}
      OR cp.last_name ILIKE $${values.length + 1}
      OR COALESCE(cp.bio, '') ILIKE $${values.length + 1}
      OR EXISTS (
        SELECT 1
        FROM unnest(COALESCE(cp.specializations, ARRAY[]::text[])) item
        WHERE item ILIKE $${values.length + 1}
      )
    )`);
    values.push(`%${query.search}%`);
  }

  if (query.specialization) {
    conditions.push(`EXISTS (
      SELECT 1
      FROM unnest(COALESCE(cp.specializations, ARRAY[]::text[])) item
      WHERE item ILIKE $${values.length + 1}
    )`);
    values.push(`%${query.specialization}%`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT
       cp.id,
       cp.user_id,
       cp.first_name,
       cp.last_name,
       cp.phone,
       cp.avatar_url,
       cp.bio,
       cp.specializations,
       cp.qualifications,
       cp.years_experience,
       cp.hourly_rate,
       cp.is_available,
       cp.avg_rating,
       cp.total_sessions,
       cp.linkedin_url,
       cp.created_at,
       cp.updated_at,
       COALESCE(COUNT(a.id) FILTER (WHERE a.status IN ('pending', 'confirmed') AND a.scheduled_date >= CURRENT_DATE), 0)::int AS upcoming_appointments
     FROM consultant_profiles cp
     LEFT JOIN appointments a ON a.consultant_id = cp.id
     ${whereClause}
     GROUP BY cp.id
     ORDER BY cp.avg_rating DESC, cp.total_sessions DESC, cp.years_experience DESC NULLS LAST, cp.first_name ASC`,
    values
  );

  return rows;
};

export const getConsultantDetail = async (consultantId: string) => {
  const consultant = await getConsultantById(consultantId);
  if (!consultant) {
    return null;
  }

  const [availabilityRows, feedbackRows] = await Promise.all([
    getAvailabilityRows(consultant.id),
    pool.query(
      `SELECT
         af.id,
         af.rating,
         af.comment,
         af.is_anonymous,
         af.created_at,
         ap.scheduled_date,
         ap.type,
         sp.first_name,
         sp.last_name,
         sp.avatar_url
       FROM appointment_feedback af
       INNER JOIN appointments ap ON ap.id = af.appointment_id
       INNER JOIN student_profiles sp ON sp.id = af.student_id
       WHERE ap.consultant_id = $1
       ORDER BY af.created_at DESC
       LIMIT 10`,
      [consultant.id]
    ),
  ]);

  return {
    ...consultant,
    availability: availabilityRows,
    feedback: feedbackRows.rows,
  };
};

export const getConsultantAvailability = async (
  consultantId: string,
  query: ConsultantAvailabilityQuery
) => {
  const consultant = await getConsultantById(consultantId);
  if (!consultant) {
    return null;
  }

  const startDate = query.start_date ?? formatDate(new Date());
  const endDate = query.end_date ?? formatDate(addDays(parseDateOnly(startDate), 13));
  const slots = await buildAvailabilityCalendar(consultant.id, startDate, endDate);

  return {
    consultant,
    start_date: startDate,
    end_date: endDate,
    slots,
  };
};

export const getMyAvailability = async (consultantUserId: string) => {
  const consultant = await getConsultantByUserId(consultantUserId);
  if (!consultant) {
    throw new Error('Consultant profile not found');
  }

  const [availabilityRows, blockedRows] = await Promise.all([
    getAvailabilityRows(consultant.id),
    pool.query(
      `SELECT id, blocked_date, reason, created_at
       FROM consultant_blocked_dates
       WHERE consultant_id = $1
       ORDER BY blocked_date DESC`,
      [consultant.id]
    ),
  ]);

  return {
    consultant,
    availability: availabilityRows,
    blocked_dates: blockedRows.rows,
  };
};

export const createAppointment = async (userId: string, input: BookAppointmentInput) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const studentId = await getProfileId(client, 'student', userId);
    if (!studentId) {
      throw new Error('Student profile not found');
    }

    const consultant = await getConsultantById(input.consultant_id);
    if (!consultant) {
      throw new Error('Consultant profile not found');
    }

    if (!consultant.is_available) {
      throw new Error('Consultant is not available for appointments');
    }

    await ensureSlotAvailability(
      client,
      consultant.id,
      input.scheduled_date,
      input.start_time,
      input.end_time
    );

    const { rows } = await client.query(
      `INSERT INTO appointments (
         student_id,
         consultant_id,
         scheduled_date,
         start_time,
         end_time,
         type,
         notes,
         status
       )
       VALUES ($1, $2, $3::date, $4::time, $5::time, $6, $7, 'pending')
       RETURNING *`,
      [
        studentId,
        consultant.id,
        input.scheduled_date,
        input.start_time,
        input.end_time,
        input.type,
        input.notes ?? null,
      ]
    );

    const appointment = rows[0];
    await client.query('COMMIT');

    await createNotification({
      userId: consultant.user_id,
      title: 'New appointment request',
      message: `You have a new ${input.type.replaceAll('_', ' ')} appointment request for ${input.scheduled_date}.`,
      type: 'appointment_created',
      entity: 'appointment',
      entityId: appointment.id,
    });

    return appointment;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listAppointments = async (context: AppointmentContext) => {
  if (context.role === 'student') {
    const { rows } = await pool.query(
      `SELECT
         a.*,
         cp.first_name AS consultant_first_name,
         cp.last_name AS consultant_last_name,
         cp.avatar_url AS consultant_avatar_url,
         cp.hourly_rate AS consultant_hourly_rate,
         cp.specializations AS consultant_specializations,
         af.rating AS feedback_rating,
         af.comment AS feedback_comment,
         af.created_at AS feedback_created_at
       FROM appointments a
       INNER JOIN student_profiles sp ON sp.id = a.student_id
       INNER JOIN consultant_profiles cp ON cp.id = a.consultant_id
       LEFT JOIN appointment_feedback af ON af.appointment_id = a.id
       WHERE sp.user_id = $1
       ORDER BY a.scheduled_date DESC, a.start_time DESC`,
      [context.userId]
    );
    return rows;
  }

  const { rows } = await pool.query(
    `SELECT
       a.*,
       sp.first_name AS student_first_name,
       sp.last_name AS student_last_name,
       sp.avatar_url AS student_avatar_url,
       sp.university AS student_university,
       cp.hourly_rate AS consultant_hourly_rate
     FROM appointments a
     INNER JOIN consultant_profiles cp ON cp.id = a.consultant_id
     INNER JOIN student_profiles sp ON sp.id = a.student_id
     WHERE cp.user_id = $1
     ORDER BY a.scheduled_date DESC, a.start_time DESC`,
    [context.userId]
  );

  return rows;
};

export const confirmAppointment = async (
  appointmentId: string,
  consultantUserId: string,
  input: ConfirmAppointmentInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const consultant = await getConsultantByUserId(consultantUserId);
    if (!consultant) {
      throw new Error('Consultant profile not found');
    }

    const { rows } = await client.query(
      `UPDATE appointments
       SET status = 'confirmed',
           meeting_link = COALESCE($3, meeting_link),
           updated_at = NOW()
       WHERE id = $1 AND consultant_id = $2
       RETURNING *`,
      [appointmentId, consultant.id, input.meeting_link ?? null]
    );

    if (!rows[0]) {
      throw new Error('Appointment not found or access denied');
    }

    const appointment = rows[0];
    const { rows: studentRows } = await client.query(
      `SELECT sp.user_id
       FROM appointments a
       INNER JOIN student_profiles sp ON sp.id = a.student_id
       WHERE a.id = $1`,
      [appointmentId]
    );

    await client.query('COMMIT');

    if (studentRows[0]) {
      await createNotification({
        userId: studentRows[0].user_id,
        title: 'Appointment confirmed',
        message: `Your appointment on ${new Date(appointment.scheduled_date).toLocaleDateString()} has been confirmed.`,
        type: 'appointment_confirmed',
        entity: 'appointment',
        entityId: appointment.id,
      });
    }

    return appointment;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const cancelAppointment = async (
  appointmentId: string,
  context: AppointmentContext,
  input: CancelAppointmentInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const profileId = await getProfileId(client, context.role, context.userId);
    if (!profileId) {
      throw new Error(`${context.role === 'student' ? 'Student' : 'Consultant'} profile not found`);
    }

    const whereClause =
      context.role === 'student'
        ? 'WHERE id = $1 AND student_id = $2'
        : 'WHERE id = $1 AND consultant_id = $2';

    const { rows } = await client.query(
      `UPDATE appointments
       SET status = 'cancelled',
           cancelled_by = $3,
           cancel_reason = $4,
           updated_at = NOW()
       ${whereClause}
       RETURNING *`,
      [appointmentId, profileId, context.userId, input.reason]
    );

    if (!rows[0]) {
      throw new Error('Appointment not found or access denied');
    }

    const appointment = rows[0];
    const { rows: peopleRows } = await client.query(
      `SELECT sp.user_id AS student_user_id, cp.user_id AS consultant_user_id
       FROM appointments a
       INNER JOIN student_profiles sp ON sp.id = a.student_id
       INNER JOIN consultant_profiles cp ON cp.id = a.consultant_id
       WHERE a.id = $1`,
      [appointmentId]
    );

    await client.query('COMMIT');

    const booking = peopleRows[0];
    if (booking) {
      const recipientUserId =
        context.role === 'student' ? booking.consultant_user_id : booking.student_user_id;

      await createNotification({
        userId: recipientUserId,
        title: 'Appointment cancelled',
        message: `An appointment scheduled for ${new Date(appointment.scheduled_date).toLocaleDateString()} was cancelled.`,
        type: 'appointment_cancelled',
        entity: 'appointment',
        entityId: appointment.id,
      });
    }

    return appointment;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const submitFeedback = async (
  appointmentId: string,
  studentUserId: string,
  input: FeedbackInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const studentId = await getProfileId(client, 'student', studentUserId);
    if (!studentId) {
      throw new Error('Student profile not found');
    }

    const { rows: appointmentRows } = await client.query(
      `SELECT id, consultant_id, student_id, status
       FROM appointments
       WHERE id = $1 AND student_id = $2`,
      [appointmentId, studentId]
    );

    const appointment = appointmentRows[0];
    if (!appointment) {
      throw new Error('Appointment not found or access denied');
    }

    if (!['completed', 'confirmed'].includes(appointment.status)) {
      throw new Error('Feedback can only be submitted after the appointment is completed');
    }

    const { rows } = await client.query(
      `INSERT INTO appointment_feedback (appointment_id, student_id, rating, comment, is_anonymous)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (appointment_id)
       DO UPDATE SET rating = EXCLUDED.rating,
                     comment = EXCLUDED.comment,
                     is_anonymous = EXCLUDED.is_anonymous,
                     created_at = NOW()
       RETURNING *`,
      [appointmentId, studentId, input.rating, input.comment ?? null, input.is_anonymous ?? false]
    );

    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const updateConsultantAvailability = async (
  consultantUserId: string,
  input: ConsultantAvailabilityInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const consultant = await getConsultantByUserId(consultantUserId);
    if (!consultant) {
      throw new Error('Consultant profile not found');
    }

    await client.query('DELETE FROM consultant_availability WHERE consultant_id = $1', [
      consultant.id,
    ]);

    for (const slot of input.slots) {
      await client.query(
        `INSERT INTO consultant_availability (
           consultant_id,
           day_of_week,
           start_time,
           end_time,
           slot_duration,
           is_active
         ) VALUES ($1, $2, $3::time, $4::time, $5, $6)`,
        [
          consultant.id,
          slot.day_of_week,
          slot.start_time,
          slot.end_time,
          slot.slot_duration ?? 60,
          slot.is_active ?? true,
        ]
      );
    }

    const availability = await getAvailabilityRows(consultant.id);
    await client.query('COMMIT');
    return { consultant, availability };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const addBlockedDate = async (consultantUserId: string, input: BlockedDateInput) => {
  const consultant = await getConsultantByUserId(consultantUserId);
  if (!consultant) {
    throw new Error('Consultant profile not found');
  }

  const { rows } = await pool.query(
    `INSERT INTO consultant_blocked_dates (consultant_id, blocked_date, reason)
     VALUES ($1, $2::date, $3)
     RETURNING *`,
    [consultant.id, input.blocked_date, input.reason ?? null]
  );

  return rows[0];
};
