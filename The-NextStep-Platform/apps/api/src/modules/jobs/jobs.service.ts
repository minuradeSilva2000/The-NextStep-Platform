import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type { CreateJobInput, UpdateJobInput } from './jobs.schema.js';
import { createNotification } from '../notifications/notifications.module.js';

// Create a new job (company)
export const createJob = async (companyUserId: string, input: CreateJobInput) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get company_profile id from user_id
    const { rows: companyRows } = await client.query(
      'SELECT id FROM company_profiles WHERE user_id = $1',
      [companyUserId]
    );

    if (!companyRows[0]) {
      throw new Error('Company profile not found');
    }

    const companyId = companyRows[0].id;

    // Insert job
    const { rows: jobRows } = await client.query(
      `INSERT INTO jobs (
        company_id, title, description, requirements, responsibilities,
        job_type, location, salary_min, salary_max, currency,
        experience_level, skills_required, application_deadline,
        positions_available, status, has_quiz, has_mock_exam, poster_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *`,
      [
        companyId,
        input.title,
        input.description,
        input.requirements,
        input.responsibilities,
        input.job_type,
        input.location,
        input.salary_min,
        input.salary_max,
        input.currency,
        input.experience_level,
        input.skills_required,
        input.application_deadline,
        input.positions_available,
        input.status || 'pending_approval',
        input.has_quiz,
        input.has_mock_exam,
        input.poster_url,
      ]
    );

    const job = jobRows[0];

    // Insert category mappings if provided
    if (input.category_ids && input.category_ids.length > 0) {
      const categoryValues = input.category_ids
        .map((catId) => `('${job.id}', '${catId}')`)
        .join(',');
      await client.query(
        `INSERT INTO job_category_mappings (job_id, category_id) VALUES ${categoryValues}`
      );
    }

    await client.query('COMMIT');
    return job;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// Get job by ID (public - increments view count)
export const getJobById = async (id: string, incrementViews = true) => {
  const client = await pool.connect();
  try {
    if (incrementViews) {
      // Increment view count
      await client.query('UPDATE jobs SET views_count = views_count + 1 WHERE id = $1', [id]);
    }

    // Fetch job with company details and categories
    const { rows } = await client.query(
      `SELECT
        j.*,
        cp.company_name,
        cp.logo_url,
        cp.website_url,
        cp.is_verified,
        COALESCE(
          json_agg(
            json_build_object('id', jc.id, 'name', jc.name, 'slug', jc.slug)
          ) FILTER (WHERE jc.id IS NOT NULL),
          '[]'
        ) as categories
      FROM jobs j
      JOIN company_profiles cp ON j.company_id = cp.id
      LEFT JOIN job_category_mappings jcm ON j.id = jcm.job_id
      LEFT JOIN job_categories jc ON jcm.category_id = jc.id
      WHERE j.id = $1
      GROUP BY j.id, cp.company_name, cp.logo_url, cp.website_url, cp.is_verified`,
      [id]
    );

    return rows[0] ?? null;
  } finally {
    client.release();
  }
};

// List active jobs (public) with filters
export const listActiveJobs = async (filters: {
  search?: string;
  job_type?: string;
  location?: string;
  experience_level?: string;
  salary_min?: number;
  salary_max?: number;
  category_id?: string;
  skills?: string[];
  page?: number;
  limit?: number;
}) => {
  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const conditions: string[] = ["j.status = 'active'"];
  const params: unknown[] = [];
  let paramIndex = 1;

  // Search in title and description
  if (filters.search) {
    conditions.push(`(j.title ILIKE $${paramIndex} OR j.description ILIKE $${paramIndex})`);
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  // Filter by job type
  if (filters.job_type) {
    conditions.push(`j.job_type = $${paramIndex}`);
    params.push(filters.job_type);
    paramIndex++;
  }

  // Filter by location
  if (filters.location) {
    conditions.push(`j.location ILIKE $${paramIndex}`);
    params.push(`%${filters.location}%`);
    paramIndex++;
  }

  // Filter by experience level
  if (filters.experience_level) {
    conditions.push(`j.experience_level = $${paramIndex}`);
    params.push(filters.experience_level);
    paramIndex++;
  }

  // Filter by salary range
  if (filters.salary_min) {
    conditions.push(`j.salary_max >= $${paramIndex}`);
    params.push(filters.salary_min);
    paramIndex++;
  }

  if (filters.salary_max) {
    conditions.push(`j.salary_min <= $${paramIndex}`);
    params.push(filters.salary_max);
    paramIndex++;
  }

  // Filter by category
  if (filters.category_id) {
    conditions.push(
      `j.id IN (SELECT job_id FROM job_category_mappings WHERE category_id = $${paramIndex})`
    );
    params.push(filters.category_id);
    paramIndex++;
  }

  // Filter by skills (any match)
  if (filters.skills && filters.skills.length > 0) {
    conditions.push(`j.skills_required && $${paramIndex}::text[]`);
    params.push(filters.skills);
    paramIndex++;
  }

  const whereClause = conditions.join(' AND ');
  params.push(limit, offset);

  // Fetch jobs
  const { rows } = await pool.query(
    `SELECT
      j.*,
      cp.company_name,
      cp.logo_url,
      cp.is_verified,
      COALESCE(
        json_agg(
          json_build_object('id', jc.id, 'name', jc.name, 'slug', jc.slug)
        ) FILTER (WHERE jc.id IS NOT NULL),
        '[]'
      ) as categories
    FROM jobs j
    JOIN company_profiles cp ON j.company_id = cp.id
    LEFT JOIN job_category_mappings jcm ON j.id = jcm.job_id
    LEFT JOIN job_categories jc ON jcm.category_id = jc.id
    WHERE ${whereClause}
    GROUP BY j.id, cp.company_name, cp.logo_url, cp.is_verified
    ORDER BY j.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    params
  );

  // Get total count
  const { rows: countRows } = await pool.query(
    `SELECT COUNT(DISTINCT j.id) as count FROM jobs j WHERE ${whereClause}`,
    params.slice(0, -2)
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), page, limit),
  };
};

// Get company's own jobs
export const getCompanyJobs = async (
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
  const params: unknown[] = [companyId];
  let paramIndex = 2;
  let statusCondition = '';

  if (statusFilter) {
    statusCondition = `AND j.status = $${paramIndex}`;
    params.push(statusFilter);
    paramIndex++;
  }

  params.push(l, offset);

  const { rows } = await pool.query(
    `SELECT
      j.*,
      (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
    FROM jobs j
    WHERE j.company_id = $1 ${statusCondition}
    ORDER BY j.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    params
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) as count FROM jobs j WHERE j.company_id = $1 ${statusCondition}`,
    params.slice(0, statusFilter ? 2 : 1)
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), p, l),
  };
};

// Update job (company - only if draft or rejected)
export const updateJob = async (jobId: string, companyUserId: string, input: UpdateJobInput) => {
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

    // Check ownership and status
    const { rows: jobRows } = await client.query(
      'SELECT * FROM jobs WHERE id = $1 AND company_id = $2',
      [jobId, companyId]
    );

    if (!jobRows[0]) {
      throw new Error('Job not found or access denied');
    }

    const job = jobRows[0];

    if (!['draft', 'rejected'].includes(job.status)) {
      throw new Error('Can only edit jobs with draft or rejected status');
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: unknown[] = [];
    let valueIndex = 1;

    const fieldsToUpdate = [
      'title',
      'description',
      'requirements',
      'responsibilities',
      'job_type',
      'location',
      'salary_min',
      'salary_max',
      'currency',
      'experience_level',
      'skills_required',
      'application_deadline',
      'positions_available',
      'has_quiz',
      'has_mock_exam',
      'poster_url',
    ];

    for (const field of fieldsToUpdate) {
      if (input[field as keyof UpdateJobInput] !== undefined) {
        updates.push(`${field} = $${valueIndex}`);
        values.push(input[field as keyof UpdateJobInput]);
        valueIndex++;
      }
    }

    // Set status to pending_approval if it was rejected
    if (job.status === 'rejected' && updates.length > 0) {
      updates.push(`status = $${valueIndex}`);
      values.push('pending_approval');
      valueIndex++;
      updates.push(`rejection_reason = $${valueIndex}`);
      values.push(null);
      valueIndex++;
    }

    if (updates.length === 0) {
      return job; // No changes
    }

    updates.push(`updated_at = NOW()`);
    values.push(jobId, companyId);

    const { rows: updatedRows } = await client.query(
      `UPDATE jobs SET ${updates.join(', ')}
       WHERE id = $${valueIndex} AND company_id = $${valueIndex + 1}
       RETURNING *`,
      values
    );

    // Update category mappings if provided
    if (input.category_ids !== undefined) {
      await client.query('DELETE FROM job_category_mappings WHERE job_id = $1', [jobId]);
      if (input.category_ids.length > 0) {
        const categoryValues = input.category_ids
          .map((catId) => `('${jobId}', '${catId}')`)
          .join(',');
        await client.query(
          `INSERT INTO job_category_mappings (job_id, category_id) VALUES ${categoryValues}`
        );
      }
    }

    await client.query('COMMIT');
    return updatedRows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// Close job (company)
export const closeJob = async (jobId: string, companyUserId: string) => {
  // Get company_profile id
  const { rows: companyRows } = await pool.query(
    'SELECT id FROM company_profiles WHERE user_id = $1',
    [companyUserId]
  );

  if (!companyRows[0]) {
    throw new Error('Company profile not found');
  }

  const companyId = companyRows[0].id;

  const { rows } = await pool.query(
    `UPDATE jobs
     SET status = 'closed', updated_at = NOW()
     WHERE id = $1 AND company_id = $2
     RETURNING *`,
    [jobId, companyId]
  );

  if (!rows[0]) {
    throw new Error('Job not found or access denied');
  }

  return rows[0];
};

// Get pending jobs for admin approval
export const getPendingJobs = async (page?: number, limit?: number) => {
  const { page: p, limit: l, offset } = getPagination(page, limit);
  const params: unknown[] = [l, offset];

  const { rows } = await pool.query(
    `SELECT
      j.*,
      cp.company_name,
      cp.logo_url,
      cp.is_verified
    FROM jobs j
    JOIN company_profiles cp ON j.company_id = cp.id
    WHERE j.status = 'pending_approval'
    ORDER BY j.created_at ASC
    LIMIT $1 OFFSET $2`,
    params
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) as count FROM jobs WHERE status = 'pending_approval'`
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), p, l),
  };
};

// Approve job (admin)
export const approveJob = async (jobId: string, adminUserId: string) => {
  const { rows } = await pool.query(
    `UPDATE jobs
     SET status = 'active', approved_by = $2, approved_at = NOW(), updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [jobId, adminUserId]
  );

  if (!rows[0]) {
    throw new Error('Job not found');
  }

  const job = rows[0];

  const { rows: ownerRows } = await pool.query(
    `SELECT cp.user_id, j.title
     FROM jobs j
     INNER JOIN company_profiles cp ON cp.id = j.company_id
     WHERE j.id = $1`,
    [jobId]
  );

  if (ownerRows[0]) {
    await createNotification({
      userId: ownerRows[0].user_id,
      title: 'Job approved',
      message: `Your job posting "${ownerRows[0].title}" has been approved and is now live.`,
      type: 'job_approved',
      entity: 'job',
      entityId: job.id,
    });
  }

  return job;
};

// Reject job (admin)
export const rejectJob = async (jobId: string, adminUserId: string, reason: string) => {
  const { rows } = await pool.query(
    `UPDATE jobs
     SET status = 'rejected', rejection_reason = $2, approved_by = $3, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [jobId, reason, adminUserId]
  );

  if (!rows[0]) {
    throw new Error('Job not found');
  }

  const job = rows[0];

  const { rows: ownerRows } = await pool.query(
    `SELECT cp.user_id, j.title
     FROM jobs j
     INNER JOIN company_profiles cp ON cp.id = j.company_id
     WHERE j.id = $1`,
    [jobId]
  );

  if (ownerRows[0]) {
    await createNotification({
      userId: ownerRows[0].user_id,
      title: 'Job rejected',
      message: `Your job posting "${ownerRows[0].title}" was rejected. Reason: ${reason}`,
      type: 'job_rejected',
      entity: 'job',
      entityId: job.id,
    });
  }

  return job;
};

// Get all jobs (admin) with filters
export const getAllJobsAdmin = async (filters: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) => {
  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (filters.search) {
    conditions.push(
      `(j.title ILIKE $${paramIndex} OR j.description ILIKE $${paramIndex} OR cp.company_name ILIKE $${paramIndex})`
    );
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  if (filters.status) {
    conditions.push(`j.status = $${paramIndex}`);
    params.push(filters.status);
    paramIndex++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT
      j.*,
      cp.company_name,
      cp.logo_url,
      cp.is_verified,
      (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applications_count
    FROM jobs j
    JOIN company_profiles cp ON j.company_id = cp.id
    ${whereClause}
    ORDER BY j.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    params
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) as count FROM jobs j JOIN company_profiles cp ON j.company_id = cp.id ${whereClause}`,
    params.slice(0, -2)
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), page, limit),
  };
};
