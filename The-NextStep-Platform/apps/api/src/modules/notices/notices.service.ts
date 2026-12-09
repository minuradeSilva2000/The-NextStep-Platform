import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type {
  CreateNoticeInput,
  NoticeListQueryInput,
  PublishNoticeInput,
  UpdateNoticeInput,
} from './notices.schema.js';

const priorityOrderSql = `
	CASE n.priority
		WHEN 'urgent' THEN 3
		WHEN 'important' THEN 2
		ELSE 1
	END DESC
`;

const normalizeArray = <T>(value?: T[] | null): T[] | null => {
  if (!value || value.length === 0) return null;
  return value;
};

const normalizeString = (value?: string | null) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

export const getNoticesForUser = async (
  userId: string,
  userRole: string,
  query: NoticeListQueryInput
) => {
  const { page, limit, offset } = getPagination(query.page, query.limit);

  const conditions: string[] = [
    `n.status = 'published'`,
    `n.published_at IS NOT NULL`,
    `n.published_at <= NOW()`,
    `(n.expires_at IS NULL OR n.expires_at > NOW())`,
    `(n.target_roles IS NULL OR cardinality(n.target_roles) = 0 OR $2::user_role = ANY(n.target_roles))`,
    `(n.target_users IS NULL OR cardinality(n.target_users) = 0 OR $1::uuid = ANY(n.target_users))`,
  ];

  const values: unknown[] = [userId, userRole];
  let paramIndex = 3;

  if (query.read_status === 'read') {
    conditions.push('nr.read_at IS NOT NULL');
  }
  if (query.read_status === 'unread') {
    conditions.push('nr.read_at IS NULL');
  }
  if (query.search) {
    conditions.push(`(n.title ILIKE $${paramIndex} OR n.content ILIKE $${paramIndex})`);
    values.push(`%${query.search}%`);
    paramIndex++;
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const { rows } = await pool.query(
    `SELECT
			n.*,
			COALESCE(nr.read_at IS NOT NULL, FALSE) AS is_read,
			nr.read_at
		 FROM notices n
		 LEFT JOIN notice_reads nr ON nr.notice_id = n.id AND nr.user_id = $1
		 ${whereClause}
		 ORDER BY ${priorityOrderSql}, n.published_at DESC, n.created_at DESC
		 LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    [...values, limit, offset]
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
		 FROM notices n
		 LEFT JOIN notice_reads nr ON nr.notice_id = n.id AND nr.user_id = $1
		 ${whereClause}`,
    values
  );

  return {
    data: rows,
    meta: getPaginationMeta(countRows[0].count, page, limit),
  };
};

export const getUnreadNoticeCount = async (userId: string, userRole: string) => {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
		 FROM notices n
		 LEFT JOIN notice_reads nr ON nr.notice_id = n.id AND nr.user_id = $1
		 WHERE n.status = 'published'
			 AND n.published_at IS NOT NULL
			 AND n.published_at <= NOW()
			 AND (n.expires_at IS NULL OR n.expires_at > NOW())
			 AND (n.target_roles IS NULL OR cardinality(n.target_roles) = 0 OR $2::user_role = ANY(n.target_roles))
			 AND (n.target_users IS NULL OR cardinality(n.target_users) = 0 OR $1::uuid = ANY(n.target_users))
			 AND nr.read_at IS NULL`,
    [userId, userRole]
  );

  return rows[0]?.count ?? 0;
};

export const createNotice = async (authorId: string, input: CreateNoticeInput) => {
  const now = new Date();
  const initialStatus = input.status ?? 'draft';
  const scheduledAt = normalizeString(input.scheduled_at ?? null);
  const isScheduled =
    initialStatus === 'scheduled' || (!!scheduledAt && initialStatus !== 'published');

  const status = isScheduled ? 'scheduled' : initialStatus;
  const publishedAt = status === 'published' ? now.toISOString() : null;

  const { rows } = await pool.query(
    `INSERT INTO notices (
			author_id,
			title,
			content,
			priority,
			status,
			target_roles,
			target_users,
			scheduled_at,
			published_at,
			expires_at,
			attachment_url
		) VALUES (
			$1,
			$2,
			$3,
			$4::notice_priority,
			$5::notice_status,
			$6::user_role[],
			$7::uuid[],
			$8,
			$9,
			$10,
			$11
		)
		RETURNING *`,
    [
      authorId,
      input.title,
      input.content,
      input.priority,
      status,
      normalizeArray(input.target_roles),
      normalizeArray(input.target_users),
      status === 'scheduled' ? scheduledAt : null,
      publishedAt,
      normalizeString(input.expires_at ?? null),
      normalizeString(input.attachment_url ?? null),
    ]
  );

  return rows[0];
};

export const updateNotice = async (noticeId: string, input: UpdateNoticeInput) => {
  const updates: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  const pushField = (field: string, value: unknown, cast?: string) => {
    updates.push(`${field} = $${paramIndex}${cast ? `::${cast}` : ''}`);
    values.push(value);
    paramIndex++;
  };

  if (input.title !== undefined) pushField('title', input.title);
  if (input.content !== undefined) pushField('content', input.content);
  if (input.priority !== undefined) pushField('priority', input.priority, 'notice_priority');
  if (input.status !== undefined) pushField('status', input.status, 'notice_status');
  if (input.target_roles !== undefined) {
    pushField('target_roles', normalizeArray(input.target_roles), 'user_role[]');
  }
  if (input.target_users !== undefined) {
    pushField('target_users', normalizeArray(input.target_users), 'uuid[]');
  }
  if (input.scheduled_at !== undefined) {
    pushField('scheduled_at', normalizeString(input.scheduled_at));
  }
  if (input.expires_at !== undefined) {
    pushField('expires_at', normalizeString(input.expires_at));
  }
  if (input.attachment_url !== undefined) {
    pushField('attachment_url', normalizeString(input.attachment_url));
  }

  if (input.status === 'published') {
    pushField('published_at', new Date().toISOString());
  }

  if (updates.length === 0) {
    throw new Error('No fields to update');
  }

  values.push(noticeId);
  const { rows } = await pool.query(
    `UPDATE notices
		 SET ${updates.join(', ')}, updated_at = NOW()
		 WHERE id = $${paramIndex}
		 RETURNING *`,
    values
  );

  if (!rows[0]) {
    throw new Error('Notice not found');
  }

  return rows[0];
};

export const deleteNotice = async (noticeId: string) => {
  const { rows } = await pool.query('DELETE FROM notices WHERE id = $1 RETURNING id, title', [
    noticeId,
  ]);
  if (!rows[0]) {
    throw new Error('Notice not found');
  }
  return rows[0];
};

export const publishNotice = async (noticeId: string, input: PublishNoticeInput) => {
  const scheduledAt = normalizeString(input.scheduled_at ?? null);
  const now = new Date();

  const isFutureSchedule = scheduledAt ? new Date(scheduledAt).getTime() > now.getTime() : false;
  const status = isFutureSchedule ? 'scheduled' : 'published';
  const publishedAt = isFutureSchedule ? null : now.toISOString();

  const { rows } = await pool.query(
    `UPDATE notices
		 SET status = $1::notice_status,
				 scheduled_at = $2,
				 published_at = $3,
				 updated_at = NOW()
		 WHERE id = $4
		 RETURNING *`,
    [status, isFutureSchedule ? scheduledAt : null, publishedAt, noticeId]
  );

  if (!rows[0]) {
    throw new Error('Notice not found');
  }

  return rows[0];
};

export const markNoticeAsRead = async (noticeId: string, userId: string, userRole: string) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: noticeRows } = await client.query(
      `SELECT id
			 FROM notices
			 WHERE id = $1
				 AND status = 'published'
				 AND published_at IS NOT NULL
				 AND published_at <= NOW()
				 AND (expires_at IS NULL OR expires_at > NOW())
				 AND (target_roles IS NULL OR cardinality(target_roles) = 0 OR $3::user_role = ANY(target_roles))
				 AND (target_users IS NULL OR cardinality(target_users) = 0 OR $2::uuid = ANY(target_users))`,
      [noticeId, userId, userRole]
    );

    if (!noticeRows[0]) {
      throw new Error('Notice not found or not accessible');
    }

    const { rows: existingReadRows } = await client.query(
      'SELECT id FROM notice_reads WHERE notice_id = $1 AND user_id = $2',
      [noticeId, userId]
    );

    const isFirstRead = !existingReadRows[0];

    const { rows } = await client.query(
      `INSERT INTO notice_reads (notice_id, user_id, read_at)
			 VALUES ($1, $2, NOW())
			 ON CONFLICT (notice_id, user_id)
			 DO UPDATE SET read_at = NOW()
			 RETURNING notice_id, user_id, read_at`,
      [noticeId, userId]
    );

    if (isFirstRead) {
      await client.query('UPDATE notices SET views_count = views_count + 1 WHERE id = $1', [
        noticeId,
      ]);
    }

    await client.query('COMMIT');
    return {
      ...rows[0],
      is_first_read: isFirstRead,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getAdminNotices = async (query: NoticeListQueryInput) => {
  const { page, limit, offset } = getPagination(query.page, query.limit);
  const conditions: string[] = [];
  const values: unknown[] = [];
  let p = 1;

  if (query.status) {
    conditions.push(`n.status = $${p++}::notice_status`);
    values.push(query.status);
  }

  if (query.search) {
    conditions.push(`(n.title ILIKE $${p} OR n.content ILIKE $${p})`);
    values.push(`%${query.search}%`);
    p++;
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT
			n.*,
			u.email AS author_email,
			stats.read_count,
			stats.target_count,
			CASE
				WHEN stats.target_count > 0 THEN ROUND((stats.read_count::numeric / stats.target_count::numeric) * 100, 2)
				ELSE 0
			END AS read_rate
		 FROM notices n
		 JOIN users u ON u.id = n.author_id
		 LEFT JOIN LATERAL (
			 SELECT
				 (SELECT COUNT(*)::int FROM notice_reads nr WHERE nr.notice_id = n.id) AS read_count,
				 CASE
					 WHEN n.target_users IS NOT NULL AND cardinality(n.target_users) > 0 THEN cardinality(n.target_users)
					 WHEN n.target_roles IS NOT NULL AND cardinality(n.target_roles) > 0 THEN (
						 SELECT COUNT(*)::int FROM users ru
						 WHERE ru.role = ANY(n.target_roles) AND ru.status = 'active'
					 )
					 ELSE (SELECT COUNT(*)::int FROM users au WHERE au.status = 'active')
				 END AS target_count
		 ) stats ON TRUE
		 ${whereClause}
		 ORDER BY n.created_at DESC
		 LIMIT $${p} OFFSET $${p + 1}`,
    [...values, limit, offset]
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
		 FROM notices n
		 ${whereClause}`,
    values
  );

  return {
    data: rows,
    meta: getPaginationMeta(countRows[0].count, page, limit),
  };
};

export const getNoticeByIdForAdmin = async (noticeId: string) => {
  const { rows } = await pool.query(
    `SELECT
			n.*,
			u.email AS author_email,
			stats.read_count,
			stats.target_count,
			CASE
				WHEN stats.target_count > 0 THEN ROUND((stats.read_count::numeric / stats.target_count::numeric) * 100, 2)
				ELSE 0
			END AS read_rate
		 FROM notices n
		 JOIN users u ON u.id = n.author_id
		 LEFT JOIN LATERAL (
			 SELECT
				 (SELECT COUNT(*)::int FROM notice_reads nr WHERE nr.notice_id = n.id) AS read_count,
				 CASE
					 WHEN n.target_users IS NOT NULL AND cardinality(n.target_users) > 0 THEN cardinality(n.target_users)
					 WHEN n.target_roles IS NOT NULL AND cardinality(n.target_roles) > 0 THEN (
						 SELECT COUNT(*)::int FROM users ru
						 WHERE ru.role = ANY(n.target_roles) AND ru.status = 'active'
					 )
					 ELSE (SELECT COUNT(*)::int FROM users au WHERE au.status = 'active')
				 END AS target_count
		 ) stats ON TRUE
		 WHERE n.id = $1`,
    [noticeId]
  );

  if (!rows[0]) {
    throw new Error('Notice not found');
  }

  return rows[0];
};

export const getNoticeAnalytics = async () => {
  const { rows } = await pool.query(
    `SELECT
			n.id,
			n.title,
			n.priority,
			n.status,
			n.views_count,
			n.created_at,
			n.published_at,
			stats.read_count,
			stats.target_count,
			CASE
				WHEN stats.target_count > 0 THEN ROUND((stats.read_count::numeric / stats.target_count::numeric) * 100, 2)
				ELSE 0
			END AS read_rate
		 FROM notices n
		 LEFT JOIN LATERAL (
			 SELECT
				 (SELECT COUNT(*)::int FROM notice_reads nr WHERE nr.notice_id = n.id) AS read_count,
				 CASE
					 WHEN n.target_users IS NOT NULL AND cardinality(n.target_users) > 0 THEN cardinality(n.target_users)
					 WHEN n.target_roles IS NOT NULL AND cardinality(n.target_roles) > 0 THEN (
						 SELECT COUNT(*)::int FROM users ru
						 WHERE ru.role = ANY(n.target_roles) AND ru.status = 'active'
					 )
					 ELSE (SELECT COUNT(*)::int FROM users au WHERE au.status = 'active')
				 END AS target_count
		 ) stats ON TRUE
		 ORDER BY n.created_at DESC`
  );

  return rows;
};

export const publishScheduledNotices = async () => {
  const { rowCount } = await pool.query(
    `UPDATE notices
		 SET status = 'published'::notice_status,
				 published_at = NOW(),
				 updated_at = NOW()
		 WHERE status = 'scheduled'::notice_status
			 AND scheduled_at IS NOT NULL
			 AND scheduled_at <= NOW()`
  );

  return rowCount ?? 0;
};

export const startScheduledNoticesPublisher = (intervalMs = 60_000) => {
  return setInterval(async () => {
    try {
      const publishedCount = await publishScheduledNotices();
      if (publishedCount > 0) {
        console.log(`[notices] Auto-published ${publishedCount} scheduled notice(s)`);
      }
    } catch (error) {
      console.error('[notices] Failed to publish scheduled notices:', (error as Error).message);
    }
  }, intervalMs);
};
