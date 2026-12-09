import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type {
  UpdateStudentProfileInput,
  UpdateCompanyProfileInput,
  UpdateConsultantProfileInput,
  UpdateAdminProfileInput,
  ListUsersQueryInput,
} from './users.schema.js';

const PROFILE_SELECT = {
  student:
    'SELECT id, user_id, first_name, last_name, phone, gender, date_of_birth, avatar_url, bio, address, city, country, university, faculty, degree, graduation_year, gpa, skills, linkedin_url, github_url, portfolio_url, created_at, updated_at FROM student_profiles WHERE user_id = $1',
  company:
    'SELECT id, user_id, company_name, logo_url, website_url, industry, company_size, founded_year, description, address, city, country, phone, registration_number, is_verified, verified_at, verified_by, created_at, updated_at FROM company_profiles WHERE user_id = $1',
  consultant:
    'SELECT id, user_id, first_name, last_name, phone, avatar_url, bio, specializations, qualifications, years_experience, hourly_rate, is_available, avg_rating, total_sessions, linkedin_url, created_at, updated_at FROM consultant_profiles WHERE user_id = $1',
  admin:
    'SELECT id, user_id, first_name, last_name, department, phone, avatar_url, created_at, updated_at FROM admin_profiles WHERE user_id = $1',
} as const;

const buildDynamicUpdate = <T extends Record<string, unknown>>(input: T) => {
  const entries = Object.entries(input).filter(
    ([, value]) => value !== undefined && !(typeof value === 'number' && Number.isNaN(value))
  );
  const assignments: string[] = [];
  const values: unknown[] = [];

  entries.forEach(([key, value], idx) => {
    assignments.push(`${key} = $${idx + 1}`);
    values.push(value === '' ? null : value);
  });

  return { assignments, values };
};

const logAudit = async (
  actorUserId: string,
  action: string,
  entity: string,
  entityId: string,
  oldValue: unknown,
  newValue: unknown
) => {
  await pool.query(
    `INSERT INTO audit_logs (user_id, action, entity, entity_id, old_value, new_value)
		 VALUES ($1, $2, $3, $4, $5, $6)`,
    [actorUserId, action, entity, entityId, oldValue, newValue]
  );
};

const getProfileByRole = async (
  role: 'student' | 'company' | 'consultant' | 'admin',
  userId: string
) => {
  const { rows } = await pool.query(PROFILE_SELECT[role], [userId]);
  return rows[0] ?? null;
};

const updateProfileByRole = async (
  role: 'student' | 'company' | 'consultant' | 'admin',
  userId: string,
  input:
    | UpdateStudentProfileInput
    | UpdateCompanyProfileInput
    | UpdateConsultantProfileInput
    | UpdateAdminProfileInput
) => {
  const profile = await getProfileByRole(role, userId);
  if (!profile) {
    throw new Error(`${role} profile not found`);
  }

  const { assignments, values } = buildDynamicUpdate(input as Record<string, unknown>);
  if (assignments.length === 0) {
    return profile;
  }

  const tableByRole = {
    student: 'student_profiles',
    company: 'company_profiles',
    consultant: 'consultant_profiles',
    admin: 'admin_profiles',
  } as const;

  values.push(userId);
  const { rows } = await pool.query(
    `UPDATE ${tableByRole[role]}
		 SET ${assignments.join(', ')}, updated_at = NOW()
		 WHERE user_id = $${values.length}
		 RETURNING *`,
    values
  );

  await logAudit(
    userId,
    `${role}_profile_updated`,
    tableByRole[role],
    profile.id,
    profile,
    rows[0]
  );

  return rows[0];
};

export const getStudentProfile = async (userId: string) => {
  return getProfileByRole('student', userId);
};

export const updateStudentProfile = async (userId: string, input: UpdateStudentProfileInput) => {
  return updateProfileByRole('student', userId, input);
};

export const getCompanyProfile = async (userId: string) => {
  return getProfileByRole('company', userId);
};

export const updateCompanyProfile = async (userId: string, input: UpdateCompanyProfileInput) => {
  return updateProfileByRole('company', userId, input);
};

export const getConsultantProfile = async (userId: string) => {
  return getProfileByRole('consultant', userId);
};

export const updateConsultantProfile = async (
  userId: string,
  input: UpdateConsultantProfileInput
) => {
  return updateProfileByRole('consultant', userId, input);
};

export const getAdminProfile = async (userId: string) => {
  return getProfileByRole('admin', userId);
};

export const updateAdminProfile = async (userId: string, input: UpdateAdminProfileInput) => {
  return updateProfileByRole('admin', userId, input);
};

export const getAdminProfileWithDetails = async (userId: string) => {
  const profileResult = await pool.query(
    `SELECT 
      ap.id, ap.user_id, ap.first_name, ap.last_name, ap.department, 
      ap.phone, ap.avatar_url, ap.bio, ap.created_at, ap.updated_at,
      u.email, u.status, u.created_at as joined_at
    FROM admin_profiles ap
    FULL OUTER JOIN users u ON ap.user_id = u.id
    WHERE ap.user_id = $1`,
    [userId]
  );

  return profileResult.rows[0] ?? null;
};

export const getAdminStats = async () => {
  const [totalUsers, totalAdmins, totalStudents, totalCompanies, totalConsultants] =
    await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM users'),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'admin'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'student'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'company'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'consultant'"),
    ]);

  return {
    totalUsers: parseInt(totalUsers.rows[0]?.count ?? 0, 10),
    totalAdmins: parseInt(totalAdmins.rows[0]?.count ?? 0, 10),
    totalStudents: parseInt(totalStudents.rows[0]?.count ?? 0, 10),
    totalCompanies: parseInt(totalCompanies.rows[0]?.count ?? 0, 10),
    totalConsultants: parseInt(totalConsultants.rows[0]?.count ?? 0, 10),
  };
};

export const getAdminList = async (page: number = 1, limit: number = 10) => {
  const { offset, pageInfo } = getPagination(page, limit);

  const [countResult, listResult] = await Promise.all([
    pool.query('SELECT COUNT(*) as total FROM admin_profiles'),
    pool.query(
      `SELECT 
        ap.id, ap.user_id, ap.first_name, ap.last_name, ap.department, 
        ap.phone, ap.avatar_url, ap.created_at, ap.updated_at,
        u.email, u.status
      FROM admin_profiles ap
      FULL OUTER JOIN users u ON ap.user_id = u.id
      ORDER BY ap.created_at DESC
      LIMIT $1 OFFSET $2`,
      [limit, offset]
    ),
  ]);

  const totalCount = parseInt(countResult.rows[0]?.total ?? 0, 10);

  return {
    data: listResult.rows,
    meta: getPaginationMeta(page, limit, totalCount),
  };
};

export const deleteOwnProfile = async (userId: string, confirmText: 'DELETE') => {
  if (confirmText !== 'DELETE') {
    throw new Error('Please type DELETE to confirm');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: users } = await client.query(
      'SELECT id, role, email, status FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (!users[0]) {
      throw new Error('User not found');
    }

    const user = users[0] as {
      id: string;
      role: 'student' | 'company' | 'consultant' | 'admin';
      email: string;
      status: 'active' | 'inactive' | 'locked' | 'archived' | 'pending_verification';
    };

    if (user.status === 'archived') {
      throw new Error('User profile is already archived');
    }

    const deletedEmail = `deleted+${user.id}@nextstep.local`;
    const deletedPasswordHash = `deleted_${user.id.replace(/-/g, '')}`;

    await client.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);

    if (user.role === 'student') {
      await client.query(
        `UPDATE student_profiles
         SET first_name = 'Deleted',
             last_name = 'User',
             phone = NULL,
             avatar_url = NULL,
             bio = NULL,
             address = NULL,
             city = NULL,
             country = NULL,
             university = NULL,
             faculty = NULL,
             degree = NULL,
             graduation_year = NULL,
             gpa = NULL,
             skills = NULL,
             linkedin_url = NULL,
             github_url = NULL,
             portfolio_url = NULL,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId]
      );
    }

    if (user.role === 'company') {
      await client.query(
        `UPDATE company_profiles
         SET company_name = 'Deleted Company',
             logo_url = NULL,
             website_url = NULL,
             industry = NULL,
             company_size = NULL,
             founded_year = NULL,
             description = NULL,
             address = NULL,
             city = NULL,
             country = NULL,
             phone = NULL,
             registration_number = NULL,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId]
      );
    }

    if (user.role === 'consultant') {
      await client.query(
        `UPDATE consultant_profiles
         SET first_name = 'Deleted',
             last_name = 'User',
             phone = NULL,
             avatar_url = NULL,
             bio = NULL,
             specializations = NULL,
             qualifications = NULL,
             years_experience = NULL,
             hourly_rate = NULL,
             linkedin_url = NULL,
             is_available = FALSE,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId]
      );
    }

    if (user.role === 'admin') {
      await client.query(
        `UPDATE admin_profiles
         SET first_name = 'Deleted',
             last_name = 'User',
             department = NULL,
             phone = NULL,
             avatar_url = NULL,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId]
      );
    }

    await client.query(
      `UPDATE users
       SET email = $1,
           password_hash = $2,
           status = 'archived',
           email_verified = FALSE,
           otp_code = NULL,
           otp_expires_at = NULL,
           login_attempts = 0,
           locked_until = NULL,
           updated_at = NOW()
       WHERE id = $3`,
      [deletedEmail, deletedPasswordHash, userId]
    );

    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id, old_value, new_value)
       VALUES ($1, 'user_profile_deleted', 'users', $1, $2, $3)`,
      [
        userId,
        {
          status: user.status,
          email: user.email,
        },
        {
          status: 'archived',
          email: deletedEmail,
        },
      ]
    );

    await client.query('COMMIT');

    return {
      id: userId,
      status: 'archived' as const,
      archivedAt: new Date().toISOString(),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const buildUploadedFileUrl = (filename: string) => {
  return `/uploads/${filename}`;
};

export const listUsers = async (query: ListUsersQueryInput) => {
  const { page, limit, offset } = getPagination(query.page, query.limit);

  const conditions: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  if (query.role) {
    conditions.push(`u.role = $${p++}`);
    values.push(query.role);
  }
  if (query.status) {
    conditions.push(`u.status = $${p++}`);
    values.push(query.status);
  }
  if (query.search) {
    conditions.push(`(
			u.email ILIKE $${p}
			OR sp.first_name ILIKE $${p}
			OR sp.last_name ILIKE $${p}
			OR cp.company_name ILIKE $${p}
			OR csp.first_name ILIKE $${p}
			OR csp.last_name ILIKE $${p}
			OR ap.first_name ILIKE $${p}
			OR ap.last_name ILIKE $${p}
		)`);
    values.push(`%${query.search}%`);
    p++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT
			u.id,
			u.email,
			u.role,
			u.status,
			u.email_verified,
			u.last_login_at,
			u.created_at,
			CASE
				WHEN u.role = 'student' THEN CONCAT(sp.first_name, ' ', sp.last_name)
				WHEN u.role = 'company' THEN cp.company_name
				WHEN u.role = 'consultant' THEN CONCAT(csp.first_name, ' ', csp.last_name)
				WHEN u.role = 'admin' THEN CONCAT(ap.first_name, ' ', ap.last_name)
				ELSE u.email
			END AS display_name,
			CASE
				WHEN u.role = 'student' THEN sp.avatar_url
				WHEN u.role = 'company' THEN cp.logo_url
				WHEN u.role = 'consultant' THEN csp.avatar_url
				WHEN u.role = 'admin' THEN ap.avatar_url
				ELSE NULL
			END AS avatar_url,
      sp.university AS campus,
			cp.is_verified
		FROM users u
		LEFT JOIN student_profiles sp ON sp.user_id = u.id
		LEFT JOIN company_profiles cp ON cp.user_id = u.id
		LEFT JOIN consultant_profiles csp ON csp.user_id = u.id
		LEFT JOIN admin_profiles ap ON ap.user_id = u.id
		${whereClause}
		ORDER BY u.created_at DESC
		LIMIT $${p} OFFSET $${p + 1}`,
    [...values, limit, offset]
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
		 FROM users u
		 LEFT JOIN student_profiles sp ON sp.user_id = u.id
		 LEFT JOIN company_profiles cp ON cp.user_id = u.id
		 LEFT JOIN consultant_profiles csp ON csp.user_id = u.id
		 LEFT JOIN admin_profiles ap ON ap.user_id = u.id
		 ${whereClause}`,
    values
  );

  return {
    data: rows,
    meta: getPaginationMeta(countRows[0].count, page, limit),
  };
};

export const getUserDetail = async (userId: string) => {
  const { rows } = await pool.query(
    `SELECT
      u.id,
      u.email,
      u.role,
      u.status,
      u.email_verified,
      u.last_login_at,
      u.created_at,
      u.updated_at,
      CASE
        WHEN u.role = 'student' THEN CONCAT(sp.first_name, ' ', sp.last_name)
        WHEN u.role = 'company' THEN cp.company_name
        WHEN u.role = 'consultant' THEN CONCAT(csp.first_name, ' ', csp.last_name)
        WHEN u.role = 'admin' THEN CONCAT(ap.first_name, ' ', ap.last_name)
        ELSE u.email
      END AS display_name,
      CASE
        WHEN u.role = 'student' THEN sp.avatar_url
        WHEN u.role = 'company' THEN cp.logo_url
        WHEN u.role = 'consultant' THEN csp.avatar_url
        WHEN u.role = 'admin' THEN ap.avatar_url
        ELSE NULL
      END AS avatar_url,
      sp.university AS campus,
      cp.is_verified
     FROM users u
     LEFT JOIN student_profiles sp ON sp.user_id = u.id
     LEFT JOIN company_profiles cp ON cp.user_id = u.id
     LEFT JOIN consultant_profiles csp ON csp.user_id = u.id
     LEFT JOIN admin_profiles ap ON ap.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );

  if (!rows[0]) {
    return null;
  }

  return rows[0];
};

const changeUserStatus = async (
  targetUserId: string,
  nextStatus: 'active' | 'locked' | 'archived',
  actorUserId: string,
  reason?: string
) => {
  const { rows: currentRows } = await pool.query('SELECT id, status FROM users WHERE id = $1', [
    targetUserId,
  ]);
  if (!currentRows[0]) {
    throw new Error('User not found');
  }

  const { rows } = await pool.query(
    `UPDATE users
     SET status = $1::user_status,
         updated_at = NOW(),
         locked_until = CASE
           WHEN $1::user_status = 'locked'::user_status THEN NOW() + INTERVAL '30 days'
           ELSE NULL
         END
		 WHERE id = $2
		 RETURNING id, email, role, status, updated_at`,
    [nextStatus, targetUserId]
  );

  await logAudit(
    actorUserId,
    'user_status_changed',
    'users',
    targetUserId,
    { status: currentRows[0].status },
    { status: nextStatus, reason: reason ?? null }
  );

  return rows[0];
};

export const activateUser = async (targetUserId: string, actorUserId: string) => {
  return changeUserStatus(targetUserId, 'active', actorUserId);
};

export const lockUser = async (targetUserId: string, actorUserId: string, reason?: string) => {
  return changeUserStatus(targetUserId, 'locked', actorUserId, reason);
};

export const archiveUser = async (targetUserId: string, actorUserId: string) => {
  return changeUserStatus(targetUserId, 'archived', actorUserId);
};

const csvEscape = (value: unknown) => {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
};

export const exportUsersCsv = async () => {
  const { rows } = await pool.query(
    `SELECT
			u.id,
			u.email,
			u.role,
			u.status,
			u.email_verified,
			u.created_at,
			CASE
				WHEN u.role = 'student' THEN CONCAT(sp.first_name, ' ', sp.last_name)
				WHEN u.role = 'company' THEN cp.company_name
				WHEN u.role = 'consultant' THEN CONCAT(csp.first_name, ' ', csp.last_name)
				WHEN u.role = 'admin' THEN CONCAT(ap.first_name, ' ', ap.last_name)
				ELSE u.email
			END AS display_name
		FROM users u
		LEFT JOIN student_profiles sp ON sp.user_id = u.id
		LEFT JOIN company_profiles cp ON cp.user_id = u.id
		LEFT JOIN consultant_profiles csp ON csp.user_id = u.id
		LEFT JOIN admin_profiles ap ON ap.user_id = u.id
		ORDER BY u.created_at DESC`
  );

  const header = ['id', 'email', 'role', 'status', 'email_verified', 'created_at', 'display_name'];
  const body = rows.map((row) =>
    [
      csvEscape(row.id),
      csvEscape(row.email),
      csvEscape(row.role),
      csvEscape(row.status),
      csvEscape(row.email_verified),
      csvEscape(row.created_at),
      csvEscape(row.display_name),
    ].join(',')
  );

  return [header.join(','), ...body].join('\n');
};

export const getPendingCompanies = async (page?: number, limit?: number) => {
  const { page: p, limit: l, offset } = getPagination(page, limit);

  const { rows } = await pool.query(
    `SELECT
			cp.id,
			cp.user_id,
			cp.company_name,
			cp.logo_url,
			cp.website_url,
			cp.industry,
			cp.company_size,
			cp.registration_number,
			cp.created_at,
			cp.updated_at,
			cp.is_verified,
			u.email,
			u.status
		FROM company_profiles cp
		JOIN users u ON u.id = cp.user_id
		WHERE cp.is_verified = FALSE
		  AND u.role = 'company'
		ORDER BY cp.created_at DESC
		LIMIT $1 OFFSET $2`,
    [l, offset]
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM company_profiles cp
     JOIN users u ON u.id = cp.user_id
     WHERE cp.is_verified = FALSE
       AND u.role = 'company'`
  );

  return {
    data: rows,
    meta: getPaginationMeta(countRows[0].count, p, l),
  };
};

export const verifyCompany = async (companyProfileId: string, adminUserId: string) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: companyRows } = await client.query(
      `SELECT cp.id, cp.user_id, cp.is_verified, u.role
       FROM company_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.id = $1`,
      [companyProfileId]
    );

    if (!companyRows[0]) {
      throw new Error('Company profile not found');
    }

    if (companyRows[0].role !== 'company') {
      throw new Error('Only company accounts can be company-verified');
    }

    const oldValue = companyRows[0];

    const { rows } = await client.query(
      `UPDATE company_profiles
			 SET is_verified = TRUE, verified_at = NOW(), verified_by = $1, updated_at = NOW()
			 WHERE id = $2
			 RETURNING *`,
      [adminUserId, companyProfileId]
    );

    await client.query(
      `UPDATE users
			 SET status = CASE WHEN status = 'pending_verification' THEN 'active' ELSE status END,
					 updated_at = NOW()
			 WHERE id = $1`,
      [companyRows[0].user_id]
    );

    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id, old_value, new_value)
			 VALUES ($1, 'company_verified', 'company_profiles', $2, $3, $4)`,
      [adminUserId, companyProfileId, oldValue, rows[0]]
    );

    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const rejectCompany = async (
  companyProfileId: string,
  adminUserId: string,
  reason: string
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: companyRows } = await client.query(
      `SELECT cp.id, cp.user_id, cp.is_verified, u.role
       FROM company_profiles cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.id = $1`,
      [companyProfileId]
    );

    if (!companyRows[0]) {
      throw new Error('Company profile not found');
    }

    if (companyRows[0].role !== 'company') {
      throw new Error('Only company accounts can be company-verified');
    }

    await client.query(
      `UPDATE users
			 SET status = 'inactive', updated_at = NOW()
			 WHERE id = $1`,
      [companyRows[0].user_id]
    );

    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id, old_value, new_value)
			 VALUES ($1, 'company_rejected', 'company_profiles', $2, $3, $4)`,
      [
        adminUserId,
        companyProfileId,
        { is_verified: companyRows[0].is_verified },
        { is_verified: false, reason },
      ]
    );

    await client.query('COMMIT');

    return {
      id: companyProfileId,
      rejected: true,
      reason,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
