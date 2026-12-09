import { pool } from '../../config/db.js';

const emptyCompanyAnalytics = {
  kpis: {
    total_jobs: 0,
    total_job_views: 0,
    total_applications: 0,
    total_hires: 0,
    hire_rate: 0,
  },
  application_funnel: [],
  recent_applications: [],
  top_jobs: [],
};

export const getAdminAnalytics = async () => {
  const [usersRes, jobsRes, appsRes, revenueRes, complaintsRes, activityRes] = await Promise.all([
    pool.query(
      `SELECT role, COUNT(*)::int AS count
       FROM users
       GROUP BY role`
    ),
    pool.query(
      `SELECT
         COUNT(*)::int AS total_jobs,
         COUNT(*) FILTER (WHERE status = 'active')::int AS active_jobs,
         COUNT(*) FILTER (WHERE status = 'pending_approval')::int AS pending_jobs
       FROM jobs`
    ),
    pool.query(
      `SELECT
         COUNT(*)::int AS total_applications,
         COUNT(*) FILTER (WHERE status = 'hired')::int AS hired_applications
       FROM applications`
    ),
    pool.query(
      `SELECT COALESCE(SUM(amount), 0)::numeric(12,2) AS total_revenue
       FROM payments
       WHERE status = 'completed'`
    ),
    pool.query(
      `SELECT
         COUNT(*)::int AS total_complaints,
         COUNT(*) FILTER (WHERE status IN ('open', 'assigned', 'in_progress', 'escalated'))::int AS unresolved_complaints
       FROM complaints`
    ),
    pool.query(
      `SELECT action, entity, created_at
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 8`
    ),
  ]);

  const usersByRole = {
    student: 0,
    company: 0,
    consultant: 0,
    admin: 0,
  };

  for (const row of usersRes.rows) {
    if (row.role in usersByRole) {
      usersByRole[row.role as keyof typeof usersByRole] = row.count;
    }
  }

  const totalUsers = Object.values(usersByRole).reduce((acc, value) => acc + value, 0);

  return {
    kpis: {
      total_users: totalUsers,
      users_by_role: usersByRole,
      total_jobs: jobsRes.rows[0].total_jobs,
      active_jobs: jobsRes.rows[0].active_jobs,
      pending_jobs: jobsRes.rows[0].pending_jobs,
      total_applications: appsRes.rows[0].total_applications,
      hired_applications: appsRes.rows[0].hired_applications,
      total_revenue: Number(revenueRes.rows[0].total_revenue),
      total_complaints: complaintsRes.rows[0].total_complaints,
      unresolved_complaints: complaintsRes.rows[0].unresolved_complaints,
    },
    recent_activity: activityRes.rows,
  };
};

export const getCompanyAnalytics = async (companyUserId: string) => {
  try {
    const { rows: companyRows } = await pool.query(
      'SELECT id FROM company_profiles WHERE user_id = $1',
      [companyUserId]
    );

    if (!companyRows[0]) {
      return emptyCompanyAnalytics;
    }

    const companyId = companyRows[0].id;

    const [summaryRes, funnelRes, recentApplicationsRes, topJobsRes] = await Promise.all([
      pool.query(
        `SELECT
           COUNT(*)::int AS total_jobs,
           COALESCE(SUM(j.views_count), 0)::int AS total_job_views,
           COALESCE(SUM(app_counts.count), 0)::int AS total_applications,
           COALESCE(SUM(CASE WHEN app_counts.hired_count > 0 THEN app_counts.hired_count ELSE 0 END), 0)::int AS total_hires
         FROM jobs j
         LEFT JOIN LATERAL (
           SELECT
             COUNT(*)::int AS count,
             COUNT(*) FILTER (WHERE a.status = 'hired')::int AS hired_count
           FROM applications a
           WHERE a.job_id = j.id
         ) app_counts ON TRUE
         WHERE j.company_id = $1`,
        [companyId]
      ),
      pool.query(
        `SELECT status, COUNT(*)::int AS count
         FROM applications a
         INNER JOIN jobs j ON j.id = a.job_id
         WHERE j.company_id = $1
         GROUP BY status`,
        [companyId]
      ),
      pool.query(
        `SELECT
           a.id,
           a.status,
           a.applied_at,
           j.id AS job_id,
           j.title AS job_title,
           (sp.first_name || ' ' || sp.last_name) AS candidate_name
         FROM applications a
         INNER JOIN jobs j ON j.id = a.job_id
         INNER JOIN student_profiles sp ON sp.id = a.student_id
         WHERE j.company_id = $1
         ORDER BY a.applied_at DESC
         LIMIT 8`,
        [companyId]
      ),
      pool.query(
        `SELECT
           j.id,
           j.title,
           j.status,
           j.views_count,
           COUNT(a.id)::int AS applications_count
         FROM jobs j
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE j.company_id = $1
         GROUP BY j.id, j.title, j.status, j.views_count
         ORDER BY applications_count DESC, j.views_count DESC
         LIMIT 5`,
        [companyId]
      ),
    ]);

    const summary = summaryRes.rows[0];
    const hireRate =
      summary.total_applications > 0
        ? Number(((summary.total_hires / summary.total_applications) * 100).toFixed(2))
        : 0;

    return {
      kpis: {
        total_jobs: summary.total_jobs,
        total_job_views: summary.total_job_views,
        total_applications: summary.total_applications,
        total_hires: summary.total_hires,
        hire_rate: hireRate,
      },
      application_funnel: funnelRes.rows,
      recent_applications: recentApplicationsRes.rows,
      top_jobs: topJobsRes.rows,
    };
  } catch (error) {
    const pgCode = (error as { code?: string })?.code;
    if (pgCode && ['42703', '42P01', '42803', '42883'].includes(pgCode)) {
      return emptyCompanyAnalytics;
    }
    console.error('[analytics][company] fallback due to unexpected error:', error);
    return emptyCompanyAnalytics;
  }
};

export const getStudentAnalytics = async (studentUserId: string) => {
  const { rows: studentRows } = await pool.query(
    'SELECT id, skills FROM student_profiles WHERE user_id = $1',
    [studentUserId]
  );

  if (!studentRows[0]) {
    throw new Error('Student profile not found');
  }

  const studentId = studentRows[0].id;
  const studentSkills = studentRows[0].skills ?? [];

  const [appsRes, statusRes, scoreRes, appointmentsRes, recentAppsRes, recommendedJobsRes] =
    await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS total_applications
         FROM applications
         WHERE student_id = $1`,
        [studentId]
      ),
      pool.query(
        `SELECT status, COUNT(*)::int AS count
         FROM applications
         WHERE student_id = $1
         GROUP BY status`,
        [studentId]
      ),
      pool.query(
        `SELECT COALESCE(AVG(score), 0)::numeric(5,2) AS avg_quiz_score
         FROM quiz_attempts
         WHERE student_id = $1 AND score IS NOT NULL`,
        [studentId]
      ),
      pool.query(
        `SELECT
           COUNT(*) FILTER (
             WHERE status IN ('pending', 'confirmed')
               AND scheduled_date >= CURRENT_DATE
           )::int AS upcoming_appointments,
           COUNT(*)::int AS appointment_history_count
         FROM appointments
         WHERE student_id = $1`,
        [studentId]
      ),
      pool.query(
        `SELECT
           a.id,
           a.status,
           a.applied_at,
           j.id AS job_id,
           j.title AS job_title,
           cp.company_name
         FROM applications a
         INNER JOIN jobs j ON j.id = a.job_id
         INNER JOIN company_profiles cp ON cp.id = j.company_id
         WHERE a.student_id = $1
         ORDER BY a.applied_at DESC
         LIMIT 6`,
        [studentId]
      ),
      pool.query(
        `SELECT
           j.id,
           j.title,
           j.location,
           j.job_type,
           j.created_at,
           cp.company_name,
           (
             SELECT COUNT(*)::int
             FROM unnest(COALESCE(j.skills_required, ARRAY[]::text[])) AS skill
             WHERE skill = ANY($1::text[])
           ) AS skill_match_count
         FROM jobs j
         INNER JOIN company_profiles cp ON cp.id = j.company_id
         WHERE j.status = 'active'
         ORDER BY skill_match_count DESC, j.created_at DESC
         LIMIT 6`,
        [studentSkills]
      ),
    ]);

  return {
    kpis: {
      total_applications: appsRes.rows[0].total_applications,
      avg_quiz_score: Number(scoreRes.rows[0].avg_quiz_score),
      upcoming_appointments: appointmentsRes.rows[0].upcoming_appointments,
      appointment_history_count: appointmentsRes.rows[0].appointment_history_count,
    },
    application_status_summary: statusRes.rows,
    recent_applications: recentAppsRes.rows,
    recommended_jobs: recommendedJobsRes.rows,
  };
};

export const getConsultantAnalytics = async (consultantUserId: string) => {
  const { rows: consultantRows } = await pool.query(
    `SELECT id, avg_rating, total_sessions, hourly_rate
     FROM consultant_profiles
     WHERE user_id = $1`,
    [consultantUserId]
  );

  if (!consultantRows[0]) {
    throw new Error('Consultant profile not found');
  }

  const consultant = consultantRows[0];

  const [appointmentsRes, upcomingRes] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*)::int AS total_appointments,
         COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_appointments,
         COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled_appointments
       FROM appointments
       WHERE consultant_id = $1`,
      [consultant.id]
    ),
    pool.query(
      `SELECT
         id,
         scheduled_date,
         start_time,
         end_time,
         type,
         status
       FROM appointments
       WHERE consultant_id = $1
         AND status IN ('pending', 'confirmed')
         AND scheduled_date >= CURRENT_DATE
       ORDER BY scheduled_date ASC, start_time ASC
       LIMIT 8`,
      [consultant.id]
    ),
  ]);

  const totalEarnings =
    Number(consultant.hourly_rate ?? 0) *
    Number(appointmentsRes.rows[0].completed_appointments ?? 0);

  return {
    kpis: {
      avg_rating: Number(consultant.avg_rating ?? 0),
      total_sessions: Number(consultant.total_sessions ?? 0),
      total_appointments: appointmentsRes.rows[0].total_appointments,
      completed_appointments: appointmentsRes.rows[0].completed_appointments,
      cancelled_appointments: appointmentsRes.rows[0].cancelled_appointments,
      estimated_earnings: totalEarnings,
    },
    upcoming_appointments: upcomingRes.rows,
  };
};
