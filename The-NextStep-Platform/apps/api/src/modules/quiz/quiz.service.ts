// quiz.service.ts
import { pool } from '../../config/db.js';
import type {
  CreateQuizInput,
  AddQuestionInput,
  UpdateQuestionInput,
  SubmitQuizInput,
} from './quiz.schema.js';

// Create quiz for a job
export const createQuiz = async (jobId: string, companyUserId: string, input: CreateQuizInput) => {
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

    // Check if quiz already exists for this job
    const { rows: existingQuiz } = await client.query('SELECT id FROM quizzes WHERE job_id = $1', [
      jobId,
    ]);

    if (existingQuiz[0]) {
      throw new Error('Quiz already exists for this job');
    }

    // Create quiz
    const { rows } = await client.query(
      `INSERT INTO quizzes (
        job_id, title, description, time_limit_minutes,
        passing_score, max_attempts, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        jobId,
        input.title,
        input.description,
        input.time_limit_minutes,
        input.passing_score,
        input.max_attempts,
        input.is_active,
      ]
    );

    // Update job's has_quiz flag
    await client.query('UPDATE jobs SET has_quiz = TRUE WHERE id = $1', [jobId]);

    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Get quiz by id
export const getQuizById = async (quizId: string) => {
  const { rows } = await pool.query(
    `SELECT q.*, j.title as job_title, j.company_id,
     c.company_name, c.logo_url
     FROM quizzes q
     INNER JOIN jobs j ON q.job_id = j.id
     INNER JOIN company_profiles c ON j.company_id = c.id
     WHERE q.id = $1`,
    [quizId]
  );

  if (!rows[0]) {
    throw new Error('Quiz not found');
  }

  return rows[0];
};

// Get quiz by job id
export const getQuizByJobId = async (jobId: string, companyUserId: string) => {
  const { rows } = await pool.query(
    `SELECT q.*, j.title as job_title
     FROM quizzes q
     INNER JOIN jobs j ON q.job_id = j.id
     INNER JOIN company_profiles cp ON j.company_id = cp.id
     WHERE q.job_id = $1 AND cp.user_id = $2`,
    [jobId, companyUserId]
  );

  return rows[0] || null;
};

// Get quiz questions
export const getQuizQuestions = async (quizId: string, includeAnswers = false) => {
  const selectFields = includeAnswers
    ? 'id, quiz_id, question_text, question_type, options, correct_answer, points, order_index'
    : 'id, quiz_id, question_text, question_type, options, points, order_index';

  const { rows } = await pool.query(
    `SELECT ${selectFields}
     FROM quiz_questions
     WHERE quiz_id = $1
     ORDER BY order_index ASC`,
    [quizId]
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

// Add question to quiz
export const addQuestion = async (
  quizId: string,
  companyUserId: string,
  input: AddQuestionInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify quiz belongs to company
    const { rows: quizRows } = await client.query(
      `SELECT q.id FROM quizzes q
       INNER JOIN jobs j ON q.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE q.id = $1 AND cp.user_id = $2`,
      [quizId, companyUserId]
    );

    if (!quizRows[0]) {
      throw new Error('Quiz not found or access denied');
    }

    // Insert question
    const { rows } = await client.query(
      `INSERT INTO quiz_questions (
        quiz_id, question_text, question_type, options,
        correct_answer, points, order_index
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        quizId,
        input.question_text,
        input.question_type,
        JSON.stringify(input.options || null),
        input.correct_answer,
        input.points,
        input.order_index,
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

// Update question
export const updateQuestion = async (
  quizId: string,
  questionId: string,
  companyUserId: string,
  input: UpdateQuestionInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify quiz belongs to company
    const { rows: quizRows } = await client.query(
      `SELECT q.id FROM quizzes q
       INNER JOIN jobs j ON q.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE q.id = $1 AND cp.user_id = $2`,
      [quizId, companyUserId]
    );

    if (!quizRows[0]) {
      throw new Error('Quiz not found or access denied');
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (input.question_text !== undefined) {
      updates.push(`question_text = $${paramIndex++}`);
      values.push(input.question_text);
    }
    if (input.question_type !== undefined) {
      updates.push(`question_type = $${paramIndex++}`);
      values.push(input.question_type);
    }
    if (input.options !== undefined) {
      updates.push(`options = $${paramIndex++}`);
      values.push(JSON.stringify(input.options));
    }
    if (input.correct_answer !== undefined) {
      updates.push(`correct_answer = $${paramIndex++}`);
      values.push(input.correct_answer);
    }
    if (input.points !== undefined) {
      updates.push(`points = $${paramIndex++}`);
      values.push(input.points);
    }
    if (input.order_index !== undefined) {
      updates.push(`order_index = $${paramIndex++}`);
      values.push(input.order_index);
    }

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(questionId, quizId);

    const { rows } = await client.query(
      `UPDATE quiz_questions
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex++} AND quiz_id = $${paramIndex}
       RETURNING *`,
      values
    );

    if (!rows[0]) {
      throw new Error('Question not found');
    }

    await client.query('COMMIT');
    return rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Delete question
export const deleteQuestion = async (quizId: string, questionId: string, companyUserId: string) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify quiz belongs to company
    const { rows: quizRows } = await client.query(
      `SELECT q.id FROM quizzes q
       INNER JOIN jobs j ON q.job_id = j.id
       INNER JOIN company_profiles cp ON j.company_id = cp.id
       WHERE q.id = $1 AND cp.user_id = $2`,
      [quizId, companyUserId]
    );

    if (!quizRows[0]) {
      throw new Error('Quiz not found or access denied');
    }

    const { rowCount } = await client.query(
      'DELETE FROM quiz_questions WHERE id = $1 AND quiz_id = $2',
      [questionId, quizId]
    );

    if (rowCount === 0) {
      throw new Error('Question not found');
    }

    await client.query('COMMIT');
    return { message: 'Question deleted successfully' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Start quiz attempt
export const startQuizAttempt = async (
  quizId: string,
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

    // Get quiz details
    const { rows: quizRows } = await client.query(
      'SELECT max_attempts FROM quizzes WHERE id = $1',
      [quizId]
    );

    if (!quizRows[0]) {
      throw new Error('Quiz not found');
    }

    // Check if max attempts exceeded
    const { rows: attemptCountRows } = await client.query(
      'SELECT COUNT(*) as count FROM quiz_attempts WHERE quiz_id = $1 AND student_id = $2',
      [quizId, studentId]
    );

    const attemptCount = parseInt(attemptCountRows[0].count);
    if (attemptCount >= quizRows[0].max_attempts) {
      throw new Error('Maximum attempts exceeded');
    }

    // Create attempt
    const { rows } = await client.query(
      `INSERT INTO quiz_attempts (
        quiz_id, student_id, application_id, attempt_number
      ) VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [quizId, studentId, applicationId, attemptCount + 1]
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

// Submit quiz attempt
export const submitQuizAttempt = async (
  attemptId: string,
  studentUserId: string,
  submission: SubmitQuizInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify attempt belongs to student
    const { rows: attemptRows } = await client.query(
      `SELECT qa.*, sp.user_id
       FROM quiz_attempts qa
       INNER JOIN student_profiles sp ON qa.student_id = sp.id
       WHERE qa.id = $1`,
      [attemptId]
    );

    if (!attemptRows[0]) {
      throw new Error('Attempt not found');
    }

    if (attemptRows[0].user_id !== studentUserId) {
      throw new Error('Access denied');
    }

    if (attemptRows[0].submitted_at) {
      throw new Error('Quiz already submitted');
    }

    const attempt = attemptRows[0];

    // Get all questions with answers
    const { rows: questions } = await client.query(
      `SELECT id, question_type, options, correct_answer, points
       FROM quiz_questions
       WHERE quiz_id = $1`,
      [attempt.quiz_id]
    );

    // Grade answers
    const gradedAnswers = questions.map((question: any) => {
      const studentAnswer = submission.answers.find((a: any) => a.question_id === question.id);

      if (!studentAnswer) {
        return {
          question_id: question.id,
          answer: null,
          is_correct: false,
          points: 0,
        };
      }

      let isCorrect = false;

      if (question.question_type === 'mcq') {
        const correctOption = question.options?.find((opt: any) => opt.is_correct);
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
        points: isCorrect ? question.points : 0,
      };
    });

    const totalPoints = questions.reduce((sum: number, q: any) => sum + q.points, 0);
    const earnedPoints = gradedAnswers.reduce((sum: number, a: any) => sum + a.points, 0);
    const score = (earnedPoints / totalPoints) * 100;

    // Get passing score
    const { rows: quizRows } = await client.query(
      'SELECT passing_score FROM quizzes WHERE id = $1',
      [attempt.quiz_id]
    );

    const isPassed = score >= quizRows[0].passing_score;

    // Update attempt
    const { rows: updatedAttempt } = await client.query(
      `UPDATE quiz_attempts
       SET submitted_at = NOW(),
           answers = $1,
           score = $2,
           total_points = $3,
           is_passed = $4
       WHERE id = $5
       RETURNING *`,
      [JSON.stringify(gradedAnswers), score, totalPoints, isPassed, attemptId]
    );

    // Update application status
    await client.query(
      `UPDATE applications
       SET status = $1
       WHERE id = $2`,
      [isPassed ? 'quiz_completed' : 'quiz_pending', attempt.application_id]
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

// Get quiz attempts for a student
export const getStudentAttempts = async (quizId: string, studentUserId: string) => {
  const { rows } = await pool.query(
    `SELECT qa.*
     FROM quiz_attempts qa
     INNER JOIN student_profiles sp ON qa.student_id = sp.id
     WHERE qa.quiz_id = $1 AND sp.user_id = $2
     ORDER BY qa.started_at DESC`,
    [quizId, studentUserId]
  );

  return rows;
};
