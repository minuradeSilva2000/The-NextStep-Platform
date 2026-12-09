// exams.service.ts
import { pool } from '../../config/db.js';
import type {
  CreateExamInput,
  AddExamQuestionsInput,
  ScheduleExamInput,
  SubmitExamInput,
  LogViolationInput,
  ShortlistCandidatesInput,
} from './exams.schema.js';

// Create mock exam for a job
export const createExam = async (jobId: string, companyUserId: string, input: CreateExamInput) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify the job belongs to the company
    const { rows: jobRows } = await client.query(
      `SELECT j.id FROM jobs j
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE j.id = $1 AND cp.user_id = $2`,
      [jobId, companyUserId]
    );

    if (!jobRows[0]) {
      throw new Error('Job not found or access denied');
    }

    // Check if exam already exists for this job
    const { rows: existingExam } = await client.query(
      'SELECT id FROM mock_exams WHERE job_id = $1',
      [jobId]
    );

    if (existingExam[0]) {
      throw new Error('Exam already exists for this job');
    }

    // Create exam
    const { rows } = await client.query(
      `INSERT INTO mock_exams (
        job_id, title, description, instructions, duration_minutes,
        total_marks, passing_marks, shortlist_top_n, shortlist_percentage,
        anti_cheat_enabled, full_screen_required, tab_switch_limit
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        jobId,
        input.title,
        input.description,
        input.instructions,
        input.duration_minutes,
        input.total_marks,
        input.passing_marks,
        input.shortlist_top_n,
        input.shortlist_percentage,
        input.anti_cheat_enabled,
        input.full_screen_required,
        input.tab_switch_limit,
      ]
    );

    // Update job's has_exam flag
    await client.query('UPDATE jobs SET has_exam = TRUE WHERE id = $1', [jobId]);

    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Get exam by id
export const getExamById = async (examId: string) => {
  const { rows } = await pool.query(
    `SELECT e.*, j.title as job_title, j.company_id,
     c.company_name, c.logo_url
     FROM mock_exams e
     INNER JOIN jobs j ON e.job_id = j.id
     INNER JOIN company_profiles c ON j.company_id = c.id
     WHERE e.id = $1`,
    [examId]
  );

  if (!rows[0]) {
    throw new Error('Exam not found');
  }

  return rows[0];
};

// Get exam by job id
export const getExamByJobId = async (jobId: string, companyUserId: string) => {
  const { rows } = await pool.query(
    `SELECT e.*, j.title as job_title
     FROM mock_exams e
     INNER JOIN jobs j ON e.job_id = j.id
     INNER JOIN company_profiles cp ON j.company_id = cp.id
     WHERE e.job_id = $1 AND cp.user_id = $2`,
    [jobId, companyUserId]
  );

  return rows[0] || null;
};

// Add questions to exam (bulk)
export const addExamQuestions = async (
  examId: string,
  companyUserId: string,
  input: AddExamQuestionsInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify exam belongs to company
    const { rows: examRows } = await client.query(
      `SELECT e.id FROM mock_exams e
       INNER JOIN jobs j ON e.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE e.id = $1 AND cp.user_id = $2`,
      [examId, companyUserId]
    );

    if (!examRows[0]) {
      throw new Error('Exam not found or access denied');
    }

    // Insert all questions
    const insertedQuestions = [];
    for (const question of input.questions) {
      const { rows } = await client.query(
        `INSERT INTO exam_questions (
          exam_id, question_text, question_type, options,
          correct_answer, marks, order_index
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          examId,
          question.question_text,
          question.question_type,
          JSON.stringify(question.options || null),
          question.correct_answer,
          question.marks,
          question.order_index,
        ]
      );
      insertedQuestions.push(rows[0]);
    }

    await client.query('COMMIT');
    return insertedQuestions;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Get exam questions
export const getExamQuestions = async (examId: string, includeAnswers = false) => {
  const selectFields = includeAnswers
    ? 'id, exam_id, question_text, question_type, options, correct_answer, marks, order_index'
    : 'id, exam_id, question_text, question_type, options, marks, order_index';

  const { rows } = await pool.query(
    `SELECT ${selectFields}
     FROM exam_questions
     WHERE exam_id = $1
     ORDER BY order_index ASC`,
    [examId]
  );

  // Remove is_correct from options if not including answers
  if (!includeAnswers) {
    return rows.map((q) => ({
      ...q,
      options: q.options?.map(({ text }: { text: string }) => ({ text })),
    }));
  }

  return rows;
};

// Schedule exam
export const scheduleExam = async (
  examId: string,
  companyUserId: string,
  input: ScheduleExamInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify exam belongs to company
    const { rows: examRows } = await client.query(
      `SELECT e.id FROM mock_exams e
       INNER JOIN jobs j ON e.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE e.id = $1 AND cp.user_id = $2`,
      [examId, companyUserId]
    );

    if (!examRows[0]) {
      throw new Error('Exam not found or access denied');
    }

    // Update exam with schedule
    const { rows } = await client.query(
      `UPDATE mock_exams
       SET scheduled_at = $1, starts_at = $2, ends_at = $3, is_active = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [input.scheduled_at, input.starts_at, input.ends_at, input.is_active, examId]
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

// Start exam attempt
export const startExamAttempt = async (
  examId: string,
  studentUserId: string,
  applicationId: string
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get student profile
    const { rows: studentRows } = await client.query(
      'SELECT id FROM student_profiles WHERE user_id = $1',
      [studentUserId]
    );

    if (!studentRows[0]) {
      throw new Error('Student profile not found');
    }

    const studentId = studentRows[0].id;

    // Verify application belongs to student
    const { rows: appRows } = await client.query(
      'SELECT id FROM applications WHERE id = $1 AND student_id = $2',
      [applicationId, studentId]
    );

    if (!appRows[0]) {
      throw new Error('Application not found or access denied');
    }

    // Get exam details and check if it's active and within time window
    const { rows: examRows } = await client.query(
      'SELECT is_active, starts_at, ends_at FROM mock_exams WHERE id = $1',
      [examId]
    );

    if (!examRows[0]) {
      throw new Error('Exam not found');
    }

    const exam = examRows[0];

    if (!exam.is_active) {
      throw new Error('Exam is not active');
    }

    const now = new Date();
    if (exam.starts_at && new Date(exam.starts_at) > now) {
      throw new Error('Exam has not started yet');
    }

    if (exam.ends_at && new Date(exam.ends_at) < now) {
      throw new Error('Exam has ended');
    }

    // Check for existing active attempt
    const { rows: activeAttemptRows } = await client.query(
      `SELECT id FROM exam_attempts
       WHERE exam_id = $1 AND student_id = $2 AND submitted_at IS NULL`,
      [examId, studentId]
    );

    if (activeAttemptRows[0]) {
      throw new Error('You already have an active attempt for this exam');
    }

    // Check for existing completed attempt
    const { rows: completedAttemptRows } = await client.query(
      `SELECT id FROM exam_attempts
       WHERE exam_id = $1 AND student_id = $2 AND submitted_at IS NOT NULL`,
      [examId, studentId]
    );

    if (completedAttemptRows[0]) {
      throw new Error('You have already completed this exam');
    }

    // Create attempt
    const { rows } = await client.query(
      `INSERT INTO exam_attempts (
        exam_id, student_id, application_id
      ) VALUES ($1, $2, $3)
      RETURNING *`,
      [examId, studentId, applicationId]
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

// Submit exam attempt
export const submitExamAttempt = async (
  attemptId: string,
  studentUserId: string,
  submission: SubmitExamInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify attempt belongs to student
    const { rows: attemptRows } = await client.query(
      `SELECT ea.*, sp.user_id
       FROM exam_attempts ea
       INNER JOIN student_profiles sp ON ea.student_id = sp.id
       WHERE ea.id = $1`,
      [attemptId]
    );

    if (!attemptRows[0]) {
      throw new Error('Attempt not found');
    }

    if (attemptRows[0].user_id !== studentUserId) {
      throw new Error('Access denied');
    }

    if (attemptRows[0].submitted_at) {
      throw new Error('Exam already submitted');
    }

    if (attemptRows[0].is_disqualified) {
      throw new Error('You have been disqualified from this exam');
    }

    const attempt = attemptRows[0];

    // Get all questions with answers
    const { rows: questions } = await client.query(
      `SELECT id, question_type, options, correct_answer, marks
       FROM exam_questions
       WHERE exam_id = $1`,
      [attempt.exam_id]
    );

    // Grade answers
    const gradedAnswers = questions.map((question: any) => {
      const studentAnswer = submission.answers.find((a: any) => a.question_id === question.id);

      if (!studentAnswer) {
        return {
          question_id: question.id,
          answer: null,
          is_correct: false,
          marks: 0,
        };
      }

      let isCorrect = false;

      if (question.question_type === 'mcq') {
        const studentOptionIndex = studentAnswer.answer;
        isCorrect = question.options?.[studentOptionIndex]?.is_correct || false;
      } else if (question.question_type === 'true_false') {
        const correctOption = question.options?.find((opt: any) => opt.is_correct);
        isCorrect =
          correctOption?.text.toLowerCase() === studentAnswer.answer.toString().toLowerCase();
      } else if (question.question_type === 'short_answer') {
        // Simple string comparison (case-insensitive)
        isCorrect =
          question.correct_answer?.toLowerCase().trim() ===
          studentAnswer.answer.toString().toLowerCase().trim();
      }

      return {
        question_id: question.id,
        answer: studentAnswer.answer,
        is_correct: isCorrect,
        marks: isCorrect ? question.marks : 0,
      };
    });

    const totalMarks = questions.reduce((sum: number, q: any) => sum + q.marks, 0);
    const earnedMarks = gradedAnswers.reduce((sum: number, a: any) => sum + a.marks, 0);
    const score = (earnedMarks / totalMarks) * 100;

    // Update attempt
    const { rows: updatedAttempt } = await client.query(
      `UPDATE exam_attempts
       SET submitted_at = NOW(),
           answers = $1,
           score = $2
       WHERE id = $3
       RETURNING *`,
      [JSON.stringify(gradedAnswers), score, attemptId]
    );

    await client.query('COMMIT');
    return updatedAttempt[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Log violation
export const logViolation = async (
  attemptId: string,
  studentUserId: string,
  violation: LogViolationInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify attempt belongs to student
    const { rows: attemptRows } = await client.query(
      `SELECT ea.*, sp.user_id, me.tab_switch_limit
       FROM exam_attempts ea
       INNER JOIN student_profiles sp ON ea.student_id = sp.id
       INNER JOIN mock_exams me ON ea.exam_id = me.id
       WHERE ea.id = $1`,
      [attemptId]
    );

    if (!attemptRows[0]) {
      throw new Error('Attempt not found');
    }

    if (attemptRows[0].user_id !== studentUserId) {
      throw new Error('Access denied');
    }

    const attempt = attemptRows[0];

    // Log violation
    await client.query(
      `INSERT INTO exam_violations (attempt_id, type, details)
       VALUES ($1, $2, $3)`,
      [attemptId, violation.type, JSON.stringify(violation.details || {})]
    );

    // Update tab_switches counter if violation is tab_switch
    if (violation.type === 'tab_switch') {
      const newTabSwitches = attempt.tab_switches + 1;

      // Check if exceeds limit
      if (newTabSwitches > attempt.tab_switch_limit) {
        // Disqualify student
        await client.query(
          `UPDATE exam_attempts
           SET tab_switches = $1,
               is_disqualified = TRUE,
               disqualify_reason = $2
           WHERE id = $3`,
          [newTabSwitches, 'Exceeded tab switch limit', attemptId]
        );
      } else {
        await client.query(
          `UPDATE exam_attempts
           SET tab_switches = $1
           WHERE id = $2`,
          [newTabSwitches, attemptId]
        );
      }
    }

    await client.query('COMMIT');
    return { message: 'Violation logged successfully' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Get exam results (leaderboard)
export const getExamResults = async (examId: string, companyUserId: string) => {
  // Verify exam belongs to company
  const { rows: examRows } = await pool.query(
    `SELECT e.id FROM mock_exams e
     INNER JOIN jobs j ON e.job_id = j.id
     INNER JOIN company_profiles cp ON j.company_id = cp.id
     WHERE e.id = $1 AND cp.user_id = $2`,
    [examId, companyUserId]
  );

  if (!examRows[0]) {
    throw new Error('Exam not found or access denied');
  }

  // Get all attempts with student info, ranked by score
  const { rows } = await pool.query(
    `SELECT
      ea.id,
      ea.student_id,
      sp.first_name,
      sp.last_name,
      u.email,
      ea.started_at,
      ea.submitted_at,
      ea.score,
      ea.tab_switches,
      ea.is_disqualified,
      ea.is_shortlisted,
      ROW_NUMBER() OVER (ORDER BY ea.score DESC, ea.submitted_at ASC) as rank
     FROM exam_attempts ea
     INNER JOIN student_profiles sp ON ea.student_id = sp.id
     INNER JOIN users u ON sp.user_id = u.id
     WHERE ea.exam_id = $1 AND ea.submitted_at IS NOT NULL AND ea.is_disqualified = FALSE
     ORDER BY ea.score DESC, ea.submitted_at ASC`,
    [examId]
  );

  return rows;
};

// Shortlist top candidates
export const shortlistTopCandidates = async (
  examId: string,
  companyUserId: string,
  criteria: ShortlistCandidatesInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify exam belongs to company
    const { rows: examRows } = await client.query(
      `SELECT e.id FROM mock_exams e
       INNER JOIN jobs j ON e.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE e.id = $1 AND cp.user_id = $2`,
      [examId, companyUserId]
    );

    if (!examRows[0]) {
      throw new Error('Exam not found or access denied');
    }

    // Get ranked results
    const { rows: rankedAttempts } = await client.query(
      `SELECT
        ea.id,
        ea.application_id,
        ROW_NUMBER() OVER (ORDER BY ea.score DESC, ea.submitted_at ASC) as rank
       FROM exam_attempts ea
       WHERE ea.exam_id = $1 AND ea.submitted_at IS NOT NULL AND ea.is_disqualified = FALSE
       ORDER BY ea.score DESC, ea.submitted_at ASC`,
      [examId]
    );

    if (rankedAttempts.length === 0) {
      throw new Error('No completed attempts found');
    }

    // Determine how many to shortlist
    let numToShortlist = 0;
    if (criteria.criteria === 'top_n') {
      numToShortlist = Math.min(criteria.value, rankedAttempts.length);
    } else if (criteria.criteria === 'top_percentage') {
      numToShortlist = Math.ceil((criteria.value / 100) * rankedAttempts.length);
    }

    // Shortlist top N candidates
    const shortlistedIds = rankedAttempts.slice(0, numToShortlist).map((a: any) => a.id);

    for (const attemptId of shortlistedIds) {
      // Update exam_attempts
      await client.query(
        `UPDATE exam_attempts
         SET is_shortlisted = TRUE, rank = (
           SELECT rank FROM (
             SELECT id, ROW_NUMBER() OVER (ORDER BY score DESC, submitted_at ASC) as rank
             FROM exam_attempts
             WHERE exam_id = $1 AND submitted_at IS NOT NULL AND is_disqualified = FALSE
           ) ranked WHERE id = $2
         )
         WHERE id = $2`,
        [examId, attemptId]
      );

      // Update application status
      const { rows: attemptData } = await client.query(
        'SELECT application_id FROM exam_attempts WHERE id = $1',
        [attemptId]
      );

      if (attemptData[0]) {
        await client.query(
          `UPDATE applications
           SET status = 'shortlisted'
           WHERE id = $1`,
          [attemptData[0].application_id]
        );

        // Log status change
        await client.query(
          `INSERT INTO application_status_history (application_id, status, changed_by_user_id)
           VALUES ($1, 'shortlisted', $2)`,
          [attemptData[0].application_id, companyUserId]
        );
      }
    }

    await client.query('COMMIT');
    return {
      message: 'Candidates shortlisted successfully',
      shortlisted_count: numToShortlist,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
