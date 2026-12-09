import crypto from 'crypto';
import { PoolClient } from 'pg';
import { pool } from '../../config/db.js';
import { AppError } from '../../middlewares/errorHandler.js';
import type {
  ListFreelanceProjectsQuery,
  CreateFreelanceProjectInput,
  UpdateFreelanceProjectInput,
  CreateFreelanceBidInput,
  CreateWorkAgreementInput,
  CreateMilestoneInput,
  SubmitMilestoneInput,
} from './freelance.schema.js';

type Queryable = PoolClient | typeof pool;

const getCompanyProfileForUser = async (userId: string, db: Queryable = pool) => {
  const { rows } = await db.query(
    `SELECT id, user_id, company_name
		 FROM company_profiles
		 WHERE user_id = $1`,
    [userId]
  );

  if (rows.length === 0) {
    throw new AppError(403, 'Company profile not found for current user');
  }

  return rows[0];
};

const getStudentProfileForUser = async (userId: string, db: Queryable = pool) => {
  const { rows } = await db.query(
    `SELECT id, user_id, first_name, last_name
		 FROM student_profiles
		 WHERE user_id = $1`,
    [userId]
  );

  if (rows.length === 0) {
    throw new AppError(403, 'Student profile not found for current user');
  }

  return rows[0];
};

export const listOpenProjects = async (query: ListFreelanceProjectsQuery) => {
  const values: unknown[] = [];
  const where: string[] = [`fp.status = 'open'`];

  if (query.search) {
    values.push(`%${query.search}%`);
    where.push(`(fp.title ILIKE $${values.length} OR fp.description ILIKE $${values.length})`);
  }

  if (query.skill) {
    values.push(query.skill);
    where.push(`$${values.length} = ANY(fp.skills_required)`);
  }

  if (query.minBudget !== undefined) {
    values.push(query.minBudget);
    where.push(`(fp.budget_max IS NULL OR fp.budget_max >= $${values.length})`);
  }

  if (query.maxBudget !== undefined) {
    values.push(query.maxBudget);
    where.push(`(fp.budget_min IS NULL OR fp.budget_min <= $${values.length})`);
  }

  const { rows } = await pool.query(
    `SELECT
			 fp.*,
			 cp.company_name
		 FROM freelance_projects fp
		 INNER JOIN company_profiles cp ON cp.id = fp.company_id
		 WHERE ${where.join(' AND ')}
		 ORDER BY fp.created_at DESC`,
    values
  );

  return rows;
};

export const listOwnProjects = async (userId: string) => {
  const company = await getCompanyProfileForUser(userId);

  const { rows } = await pool.query(
    `SELECT *
		 FROM freelance_projects
		 WHERE company_id = $1
		 ORDER BY created_at DESC`,
    [company.id]
  );

  return rows;
};

export const getProjectById = async (projectId: string) => {
  const { rows } = await pool.query(
    `SELECT
			 fp.*,
			 cp.company_name,
			 sp.first_name AS assigned_first_name,
			 sp.last_name AS assigned_last_name
		 FROM freelance_projects fp
		 INNER JOIN company_profiles cp ON cp.id = fp.company_id
		 LEFT JOIN student_profiles sp ON sp.id = fp.assigned_student_id
		 WHERE fp.id = $1`,
    [projectId]
  );

  if (rows.length === 0) {
    throw new AppError(404, 'Freelance project not found');
  }

  return rows[0];
};

export const createProject = async (userId: string, input: CreateFreelanceProjectInput) => {
  const company = await getCompanyProfileForUser(userId);

  if (
    input.budgetMin !== undefined &&
    input.budgetMax !== undefined &&
    input.budgetMin > input.budgetMax
  ) {
    throw new AppError(400, 'budgetMin cannot be greater than budgetMax');
  }

  const { rows } = await pool.query(
    `INSERT INTO freelance_projects
			 (company_id, title, description, skills_required, budget_min, budget_max, currency, deadline)
		 VALUES
			 ($1, $2, $3, $4, $5, $6, $7, $8)
		 RETURNING *`,
    [
      company.id,
      input.title,
      input.description,
      input.skillsRequired,
      input.budgetMin ?? null,
      input.budgetMax ?? null,
      input.currency,
      input.deadline ?? null,
    ]
  );

  return rows[0];
};

export const updateProject = async (
  userId: string,
  projectId: string,
  input: UpdateFreelanceProjectInput
) => {
  const company = await getCompanyProfileForUser(userId);

  const { rows: existingProjects } = await pool.query(
    `SELECT *
		 FROM freelance_projects
		 WHERE id = $1 AND company_id = $2`,
    [projectId, company.id]
  );

  if (existingProjects.length === 0) {
    throw new AppError(404, 'Freelance project not found');
  }

  const current = existingProjects[0];

  const budgetMin = input.budgetMin ?? current.budget_min;
  const budgetMax = input.budgetMax ?? current.budget_max;
  if (budgetMin !== null && budgetMax !== null && Number(budgetMin) > Number(budgetMax)) {
    throw new AppError(400, 'budgetMin cannot be greater than budgetMax');
  }

  const { rows } = await pool.query(
    `UPDATE freelance_projects
		 SET
			 title = COALESCE($1, title),
			 description = COALESCE($2, description),
			 skills_required = COALESCE($3, skills_required),
			 budget_min = COALESCE($4, budget_min),
			 budget_max = COALESCE($5, budget_max),
			 currency = COALESCE($6, currency),
			 deadline = COALESCE($7, deadline)
		 WHERE id = $8
		 RETURNING *`,
    [
      input.title ?? null,
      input.description ?? null,
      input.skillsRequired ?? null,
      input.budgetMin ?? null,
      input.budgetMax ?? null,
      input.currency ?? null,
      input.deadline ?? null,
      projectId,
    ]
  );

  return rows[0];
};

export const createBid = async (
  userId: string,
  projectId: string,
  input: CreateFreelanceBidInput
) => {
  const student = await getStudentProfileForUser(userId);

  const project = await getProjectById(projectId);
  if (project.status !== 'open') {
    throw new AppError(400, 'Bids are only allowed for open projects');
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO freelance_bids (project_id, student_id, bid_amount, proposal, timeline_days)
			 VALUES ($1, $2, $3, $4, $5)
			 RETURNING *`,
      [projectId, student.id, input.bidAmount, input.proposal, input.timelineDays ?? null]
    );

    return rows[0];
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message.includes('freelance_bids_project_id_student_id_key')
    ) {
      throw new AppError(409, 'You already submitted a bid for this project');
    }
    throw error;
  }
};

export const listBidsByProject = async (userId: string, projectId: string) => {
  const company = await getCompanyProfileForUser(userId);

  const { rows: projects } = await pool.query(
    `SELECT id FROM freelance_projects WHERE id = $1 AND company_id = $2`,
    [projectId, company.id]
  );

  if (projects.length === 0) {
    throw new AppError(404, 'Freelance project not found');
  }

  const { rows } = await pool.query(
    `SELECT
			 fb.*,
			 sp.first_name,
			 sp.last_name,
			 u.email AS student_email
		 FROM freelance_bids fb
		 INNER JOIN student_profiles sp ON sp.id = fb.student_id
		 INNER JOIN users u ON u.id = sp.user_id
		 WHERE fb.project_id = $1
		 ORDER BY fb.created_at DESC`,
    [projectId]
  );

  return rows;
};

export const acceptBid = async (userId: string, projectId: string, bidId: string) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const company = await getCompanyProfileForUser(userId, client);

    const { rows: projects } = await client.query(
      `SELECT * FROM freelance_projects WHERE id = $1 AND company_id = $2 FOR UPDATE`,
      [projectId, company.id]
    );

    if (projects.length === 0) {
      throw new AppError(404, 'Freelance project not found');
    }

    const project = projects[0];
    if (project.status !== 'open') {
      throw new AppError(400, 'Only open projects can accept bids');
    }

    const { rows: bids } = await client.query(
      `SELECT *
			 FROM freelance_bids
			 WHERE id = $1 AND project_id = $2
			 FOR UPDATE`,
      [bidId, projectId]
    );

    if (bids.length === 0) {
      throw new AppError(404, 'Bid not found for this project');
    }

    const acceptedBid = bids[0];

    await client.query(
      `UPDATE freelance_bids
			 SET status = CASE WHEN id = $1 THEN 'accepted' ELSE 'rejected' END
			 WHERE project_id = $2`,
      [bidId, projectId]
    );

    const { rows: updatedProjects } = await client.query(
      `UPDATE freelance_projects
			 SET
				 assigned_student_id = $1,
				 agreed_amount = $2
			 WHERE id = $3
			 RETURNING *`,
      [acceptedBid.student_id, acceptedBid.bid_amount, projectId]
    );

    await client.query('COMMIT');

    return {
      project: updatedProjects[0],
      acceptedBid,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const rejectBid = async (userId: string, projectId: string, bidId: string) => {
  const company = await getCompanyProfileForUser(userId);

  const { rows: projects } = await pool.query(
    `SELECT id
		 FROM freelance_projects
		 WHERE id = $1 AND company_id = $2`,
    [projectId, company.id]
  );

  if (projects.length === 0) {
    throw new AppError(404, 'Freelance project not found');
  }

  const { rows } = await pool.query(
    `UPDATE freelance_bids
		 SET status = 'rejected'
		 WHERE id = $1 AND project_id = $2 AND status = 'pending'
		 RETURNING *`,
    [bidId, projectId]
  );

  if (rows.length === 0) {
    throw new AppError(400, 'Bid cannot be rejected in current state');
  }

  return rows[0];
};

export const createAgreement = async (
  userId: string,
  projectId: string,
  input: CreateWorkAgreementInput
) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const company = await getCompanyProfileForUser(userId, client);

    const { rows: projects } = await client.query(
      `SELECT *
			 FROM freelance_projects
			 WHERE id = $1 AND company_id = $2
			 FOR UPDATE`,
      [projectId, company.id]
    );

    if (projects.length === 0) {
      throw new AppError(404, 'Freelance project not found');
    }

    const project = projects[0];
    if (!project.assigned_student_id) {
      throw new AppError(400, 'A bid must be accepted before creating an agreement');
    }

    const agreedAmount = input.agreedAmount ?? Number(project.agreed_amount || 0);
    if (!agreedAmount || agreedAmount <= 0) {
      throw new AppError(400, 'Agreement amount must be greater than zero');
    }

    const terms =
      input.terms ??
      `This agreement confirms freelance work delivery for project "${project.title}". ` +
        `Payment will follow milestone approvals.`;

    const hash = crypto
      .createHash('sha256')
      .update(`${projectId}:${agreedAmount}:${terms}`)
      .digest('hex');

    const { rows } = await client.query(
      `INSERT INTO work_agreements
				 (project_id, company_id, student_id, agreed_amount, currency, terms, agreement_hash)
			 VALUES
				 ($1, $2, $3, $4, $5, $6, $7)
			 ON CONFLICT (project_id)
			 DO UPDATE SET
				 agreed_amount = EXCLUDED.agreed_amount,
				 currency = EXCLUDED.currency,
				 terms = EXCLUDED.terms,
				 agreement_hash = EXCLUDED.agreement_hash,
				 company_signed = FALSE,
				 student_signed = FALSE,
				 company_signed_at = NULL,
				 student_signed_at = NULL
			 RETURNING *`,
      [
        projectId,
        company.id,
        project.assigned_student_id,
        agreedAmount,
        input.currency ?? project.currency,
        terms,
        hash,
      ]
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

export const getAgreementByProject = async (projectId: string) => {
  const { rows } = await pool.query(
    `SELECT *
		 FROM work_agreements
		 WHERE project_id = $1`,
    [projectId]
  );

  if (rows.length === 0) {
    throw new AppError(404, 'Work agreement not found for this project');
  }

  return rows[0];
};

export const signAgreement = async (userId: string, projectId: string) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: agreements } = await client.query(
      `SELECT
				 wa.*,
				 cp.user_id AS company_user_id,
				 sp.user_id AS student_user_id
			 FROM work_agreements wa
			 INNER JOIN company_profiles cp ON cp.id = wa.company_id
			 INNER JOIN student_profiles sp ON sp.id = wa.student_id
			 WHERE wa.project_id = $1
			 FOR UPDATE`,
      [projectId]
    );

    if (agreements.length === 0) {
      throw new AppError(404, 'Work agreement not found for this project');
    }

    const agreement = agreements[0];
    if (agreement.company_user_id !== userId && agreement.student_user_id !== userId) {
      throw new AppError(403, 'You are not allowed to sign this agreement');
    }

    const isCompanySigner = agreement.company_user_id === userId;
    const { rows: updatedRows } = await client.query(
      `UPDATE work_agreements
			 SET
				 company_signed = CASE WHEN $1 THEN TRUE ELSE company_signed END,
				 student_signed = CASE WHEN $1 THEN student_signed ELSE TRUE END,
				 company_signed_at = CASE WHEN $1 THEN NOW() ELSE company_signed_at END,
				 student_signed_at = CASE WHEN $1 THEN student_signed_at ELSE NOW() END
			 WHERE id = $2
			 RETURNING *`,
      [isCompanySigner, agreement.id]
    );

    const updatedAgreement = updatedRows[0];

    if (updatedAgreement.company_signed && updatedAgreement.student_signed) {
      await client.query(
        `UPDATE freelance_projects
				 SET
					 status = 'in_progress',
					 contract_signed_at = NOW(),
					 agreed_amount = $1
				 WHERE id = $2`,
        [updatedAgreement.agreed_amount, projectId]
      );
    }

    await client.query('COMMIT');

    return updatedAgreement;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listMilestones = async (projectId: string) => {
  const { rows } = await pool.query(
    `SELECT *
		 FROM milestones
		 WHERE project_id = $1
		 ORDER BY order_index ASC, created_at ASC`,
    [projectId]
  );

  return rows;
};

export const createMilestone = async (
  userId: string,
  projectId: string,
  input: CreateMilestoneInput
) => {
  const company = await getCompanyProfileForUser(userId);

  const { rows: projects } = await pool.query(
    `SELECT id
		 FROM freelance_projects
		 WHERE id = $1 AND company_id = $2`,
    [projectId, company.id]
  );

  if (projects.length === 0) {
    throw new AppError(404, 'Freelance project not found');
  }

  const nextOrderIndex =
    input.orderIndex ??
    (
      await pool.query(
        `SELECT COALESCE(MAX(order_index), 0) + 1 AS next_index
				 FROM milestones
				 WHERE project_id = $1`,
        [projectId]
      )
    ).rows[0].next_index;

  const { rows } = await pool.query(
    `INSERT INTO milestones (project_id, title, description, amount, due_date, order_index)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 RETURNING *`,
    [
      projectId,
      input.title,
      input.description ?? null,
      input.amount,
      input.dueDate ?? null,
      nextOrderIndex,
    ]
  );

  return rows[0];
};

export const submitMilestone = async (
  userId: string,
  milestoneId: string,
  input: SubmitMilestoneInput
) => {
  const student = await getStudentProfileForUser(userId);

  const { rows: milestones } = await pool.query(
    `SELECT m.*, fp.assigned_student_id
		 FROM milestones m
		 INNER JOIN freelance_projects fp ON fp.id = m.project_id
		 WHERE m.id = $1`,
    [milestoneId]
  );

  if (milestones.length === 0) {
    throw new AppError(404, 'Milestone not found');
  }

  const milestone = milestones[0];
  if (milestone.assigned_student_id !== student.id) {
    throw new AppError(403, 'Only the assigned student can submit this milestone');
  }

  const { rows } = await pool.query(
    `UPDATE milestones
		 SET
			 status = 'submitted',
			 submission_notes = $1,
			 submitted_at = NOW()
		 WHERE id = $2
		 RETURNING *`,
    [input.submissionNotes, milestoneId]
  );

  return rows[0];
};

export const approveMilestone = async (userId: string, milestoneId: string) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const company = await getCompanyProfileForUser(userId, client);

    const { rows: milestoneRows } = await client.query(
      `SELECT
				 m.*,
				 fp.company_id,
				 fp.assigned_student_id,
				 fp.id AS project_id,
				 cp.user_id AS payer_user_id,
				 sp.user_id AS payee_user_id,
				 fp.currency
			 FROM milestones m
			 INNER JOIN freelance_projects fp ON fp.id = m.project_id
			 INNER JOIN company_profiles cp ON cp.id = fp.company_id
			 INNER JOIN student_profiles sp ON sp.id = fp.assigned_student_id
			 WHERE m.id = $1
			 FOR UPDATE`,
      [milestoneId]
    );

    if (milestoneRows.length === 0) {
      throw new AppError(404, 'Milestone not found');
    }

    const milestone = milestoneRows[0];
    if (milestone.company_id !== company.id) {
      throw new AppError(403, 'Only the project owner company can approve this milestone');
    }

    if (milestone.status !== 'submitted') {
      throw new AppError(400, 'Only submitted milestones can be approved');
    }

    const { rows: updatedMilestones } = await client.query(
      `UPDATE milestones
			 SET status = 'approved', reviewed_at = NOW()
			 WHERE id = $1
			 RETURNING *`,
      [milestoneId]
    );

    const { rows: existingPayments } = await client.query(
      `SELECT id
			 FROM payments
			 WHERE milestone_id = $1`,
      [milestoneId]
    );

    let payment;
    if (existingPayments.length > 0) {
      const { rows } = await client.query(`SELECT * FROM payments WHERE id = $1`, [
        existingPayments[0].id,
      ]);
      payment = rows[0];
    } else {
      const { rows } = await client.query(
        `INSERT INTO payments
					 (milestone_id, project_id, payer_id, payee_id, amount, currency, status, notes)
				 VALUES
					 ($1, $2, $3, $4, $5, $6, 'pending', 'Auto-created on milestone approval')
				 RETURNING *`,
        [
          milestoneId,
          milestone.project_id,
          milestone.payer_user_id,
          milestone.payee_user_id,
          milestone.amount,
          milestone.currency,
        ]
      );
      payment = rows[0];
    }

    await client.query('COMMIT');

    return {
      milestone: updatedMilestones[0],
      payment,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
