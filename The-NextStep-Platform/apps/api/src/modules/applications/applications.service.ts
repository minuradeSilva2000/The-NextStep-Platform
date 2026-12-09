import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import { createNotification } from '../notifications/notifications.module.js';
import type {
  CreateApplicationInput,
  UpdateApplicationStatusInput,
} from './applications.schema.js';

// Submit application (student)
export const createApplication = async (studentUserId: string, input: CreateApplicationInput) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get student_profile id
    const { rows: studentRows } = await client.query(
      'SELECT id FROM student_profiles WHERE user_id = $1',
      [studentUserId]
    );

    if (!studentRows[0]) {
      throw new Error('Student profile not found');
    }

    const studentId = studentRows[0].id;

    // Check if job exists and is active
    const { rows: jobRows } = await client.query(
      `SELECT id, status, application_deadline, company_id
       FROM jobs WHERE id = $1`,
      [input.job_id]
    );

    if (!jobRows[0]) {
      throw new Error('Job not found');
    }

    const job = jobRows[0];

    if (job.status !== 'active') {
      throw new Error('This job is not accepting applications');
    }

    // Check deadline
    if (job.application_deadline) {
      const deadline = new Date(job.application_deadline);
      if (deadline < new Date()) {
        throw new Error('Application deadline has passed');
      }
    }

    // Check for duplicate application
    const { rows: existingRows } = await client.query(
      'SELECT id FROM applications WHERE job_id = $1 AND student_id = $2',
      [input.job_id, studentId]
    );

    if (existingRows.length > 0) {
      throw new Error('You have already applied to this job');
    }

    // Create application
    const { rows: applicationRows } = await client.query(
      `INSERT INTO applications (job_id, student_id, cv_id, cover_letter, status)
       VALUES ($1, $2, $3, $4, 'submitted')
       RETURNING *`,
      [input.job_id, studentId, input.cv_id, input.cover_letter]
    );

    const application = applicationRows[0];

    // Log status history
    await client.query(
      `INSERT INTO application_status_history (application_id, new_status, notes)
       VALUES ($1, 'submitted', 'Application submitted')`,
      [application.id]
    );

    await client.query('COMMIT');
    return application;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// Get student's own applications
export const getStudentApplications = async (
  studentUserId: string,
  page?: number,
  limit?: number
) => {
  const { page: p, limit: l, offset } = getPagination(page, limit);

  // Get student_profile id
  const { rows: studentRows } = await pool.query(
    'SELECT id FROM student_profiles WHERE user_id = $1',
    [studentUserId]
  );

  if (!studentRows[0]) {
    throw new Error('Student profile not found');
  }

  const studentId = studentRows[0].id;

  const { rows } = await pool.query(
    `SELECT
      a.*,
      j.title as job_title,
      j.job_type,
      j.location,
      cp.company_name,
      cp.logo_url as company_logo
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    JOIN company_profiles cp ON j.company_id = cp.id
    WHERE a.student_id = $1
    ORDER BY a.applied_at DESC
    LIMIT $2 OFFSET $3`,
    [studentId, l, offset]
  );

  const { rows: countRows } = await pool.query(
    'SELECT COUNT(*) as count FROM applications WHERE student_id = $1',
    [studentId]
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), p, l),
  };
};

// Get application with status history
export const getApplicationWithHistory = async (
  applicationId: string,
  userId: string,
  userRole: string
) => {
  const { rows } = await pool.query(
    `SELECT
      a.*,
      j.title as job_title,
      j.company_id,
      cp.company_name,
      cp.logo_url as company_logo,
      sp.first_name || ' ' || sp.last_name as student_name,
      sp.user_id as student_user_id,
      u.email as student_email
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    JOIN company_profiles cp ON j.company_id = cp.id
    JOIN student_profiles sp ON a.student_id = sp.id
    JOIN users u ON sp.user_id = u.id
    WHERE a.id = $1`,
    [applicationId]
  );

  if (!rows[0]) {
    throw new Error('Application not found');
  }

  const application = rows[0];

  // Check permissions
  if (userRole === 'student' && application.student_user_id !== userId) {
    throw new Error('Access denied');
  } else if (userRole === 'company') {
    // Get company_profile id
    const { rows: companyRows } = await pool.query(
      'SELECT id FROM company_profiles WHERE user_id = $1',
      [userId]
    );
    if (!companyRows[0] || companyRows[0].id !== application.company_id) {
      throw new Error('Access denied');
    }
  }

  // Get status history
  const { rows: historyRows } = await pool.query(
    `SELECT * FROM application_status_history
     WHERE application_id = $1
     ORDER BY created_at ASC`,
    [applicationId]
  );

  return {
    ...application,
    status_history: historyRows,
  };
};

// Get applicants for a job (company)
export const getJobApplicants = async (
  jobId: string,
  companyUserId: string,
  statusFilter?: string,
  page?: number,
  limit?: number
) => {
  const { page: p, limit: l, offset } = getPagination(page, limit);

  // Get company_profile id
  const { rows: companyRows } = await pool.query(
    'SELECT id FROM company_profiles WHERE user_id = $1',
    [companyUserId]
  );

  if (!companyRows[0]) {
    throw new Error('Company profile not found');
  }

  const companyId = companyRows[0].id;

  // Verify job ownership
  const { rows: jobRows } = await pool.query(
    'SELECT id FROM jobs WHERE id = $1 AND company_id = $2',
    [jobId, companyId]
  );

  if (!jobRows[0]) {
    throw new Error('Job not found or access denied');
  }

  const params: unknown[] = [jobId];
  let paramIndex = 2;
  let statusCondition = '';

  if (statusFilter) {
    statusCondition = `AND a.status = $${paramIndex}`;
    params.push(statusFilter);
    paramIndex++;
  }

  params.push(l, offset);

  const { rows } = await pool.query(
    `SELECT
      a.*,
      sp.first_name || ' ' || sp.last_name as student_name,
      sp.avatar_url as student_avatar,
      sp.university,
      sp.degree,
      sp.graduation_year,
      sp.gpa,
      sp.skills,
      u.email as student_email
    FROM applications a
    JOIN student_profiles sp ON a.student_id = sp.id
    JOIN users u ON sp.user_id = u.id
    WHERE a.job_id = $1 ${statusCondition}
    ORDER BY a.applied_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    params
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) as count FROM applications WHERE job_id = $1 ${statusCondition}`,
    params.slice(0, statusFilter ? 2 : 1)
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), p, l),
  };
};

// Update application status (company)
export const updateApplicationStatus = async (
  applicationId: string,
  companyUserId: string,
  input: UpdateApplicationStatusInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get company_profile id
    const { rows: companyRows } = await client.query(
      'SELECT id FROM company_profiles WHERE user_id = $1',
      [companyUserId]
    );

    if (!companyRows[0]) {
      throw new Error('Company profile not found');
    }

    const companyId = companyRows[0].id;

    // Verify ownership
    const { rows: appRows } = await client.query(
      `SELECT a.*, j.company_id
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.id = $1`,
      [applicationId]
    );

    if (!appRows[0]) {
      throw new Error('Application not found');
    }

    if (appRows[0].company_id !== companyId) {
      throw new Error('Access denied');
    }

    const oldStatus = appRows[0].status;

    // Update application
    const { rows: updatedRows } = await client.query(
      `UPDATE applications
       SET status = $1, notes = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [input.status, input.notes, applicationId]
    );

    // Log status history
    await client.query(
      `INSERT INTO application_status_history
       (application_id, old_status, new_status, changed_by, notes)
       VALUES ($1, $2, $3, $4, $5)`,
      [applicationId, oldStatus, input.status, companyUserId, input.notes]
    );

    await client.query('COMMIT');

    const { rows: notifyRows } = await pool.query(
      `SELECT
         sp.user_id,
         j.title AS job_title
       FROM applications a
       INNER JOIN student_profiles sp ON sp.id = a.student_id
       INNER JOIN jobs j ON j.id = a.job_id
       WHERE a.id = $1`,
      [applicationId]
    );

    if (notifyRows[0]) {
      await createNotification({
        userId: notifyRows[0].user_id,
        title: 'Application status updated',
        message: `Your application for "${notifyRows[0].job_title}" moved from ${oldStatus.replace('_', ' ')} to ${input.status.replace('_', ' ')}.`,
        type: 'application_status_changed',
        entity: 'application',
        entityId: updatedRows[0].id,
      });
    }

    return updatedRows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
