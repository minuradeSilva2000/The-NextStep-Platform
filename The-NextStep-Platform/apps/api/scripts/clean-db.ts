import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function cleanDatabase() {
  const client = await pool.connect();
  try {
    console.log('Cleaning database...');

    // Disable triggers to avoid foreign key issues during truncate if needed,
    // but CASCADE is usually enough and safer for relational integrity.

    const tables = [
      'audit_logs',
      'refresh_tokens',
      'notice_reads',
      'notices',
      'contributions',
      'campaign_items',
      'campaigns',
      'cv_certifications',
      'cv_projects',
      'cv_skills',
      'cv_experience',
      'cv_education',
      'cvs',
      'appointment_feedback',
      'appointments',
      'consultant_blocked_dates',
      'consultant_availability',
      'payments',
      'milestones',
      'work_agreements',
      'freelance_bids',
      'freelance_projects',
      'exam_violations',
      'exam_attempts',
      'exam_questions',
      'mock_exams',
      'quiz_attempts',
      'quiz_questions',
      'quizzes',
      'application_status_history',
      'applications',
      'job_category_mappings',
      'job_categories',
      'jobs',
      'admin_profiles',
      'consultant_profiles',
      'company_profiles',
      'student_profiles',
      'complaint_messages',
      'complaint_timeline',
      'complaints',
      'notifications',
      'file_uploads',
      'users',
    ];

    for (const table of tables) {
      await client.query(`TRUNCATE TABLE ${table} RESTART IDENTITY CASCADE`);
      console.log(`Truncated table: ${table}`);
    }

    console.log('Database cleaned successfully!');
  } catch (err) {
    console.error('Error cleaning database:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

cleanDatabase();
