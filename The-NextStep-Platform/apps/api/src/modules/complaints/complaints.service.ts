import { pool } from '../../config/db.js';
import { createNotification } from '../notifications/notifications.module.js';
import type { UpdateComplaintStatusInput } from './complaints.schema.js';

export const updateComplaintStatus = async (
  complaintId: string,
  adminUserId: string,
  input: UpdateComplaintStatusInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: complaintRows } = await client.query('SELECT * FROM complaints WHERE id = $1', [
      complaintId,
    ]);

    if (!complaintRows[0]) {
      throw new Error('Complaint not found');
    }

    const oldStatus = complaintRows[0].status;

    const { rows } = await client.query(
      `UPDATE complaints
			 SET status = $1,
					 updated_at = NOW(),
					 resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE resolved_at END,
					 resolution_notes = COALESCE($2, resolution_notes)
			 WHERE id = $3
			 RETURNING *`,
      [input.status, input.notes ?? null, complaintId]
    );

    await client.query(
      `INSERT INTO complaint_timeline (complaint_id, action, actor_id, notes, old_status, new_status)
			 VALUES ($1, 'status_updated', $2, $3, $4, $5)`,
      [complaintId, adminUserId, input.notes ?? null, oldStatus, input.status]
    );

    await client.query('COMMIT');

    await createNotification({
      userId: rows[0].submitted_by,
      title: 'Complaint status updated',
      message: `Your complaint ${rows[0].tracking_id} is now ${input.status.replaceAll('_', ' ')}.`,
      type: 'complaint_updated',
      entity: 'complaint',
      entityId: rows[0].id,
    });

    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
