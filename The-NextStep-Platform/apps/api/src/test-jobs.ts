import { pool } from './config/db.js';

async function testJobs() {
  try {
    // Check all jobs
    const { rows: allJobs } = await pool.query(
      'SELECT id, title, status, created_at FROM jobs ORDER BY created_at DESC'
    );
    console.log('\n=== ALL JOBS ===');
    console.log(allJobs);

    // Check pending jobs
    const { rows: pendingJobs } = await pool.query(
      "SELECT id, title, status, created_at FROM jobs WHERE status = 'pending_approval'"
    );
    console.log('\n=== PENDING JOBS ===');
    console.log(pendingJobs);

    // Check company profiles
    const { rows: companies } = await pool.query(
      'SELECT id, user_id, company_name FROM company_profiles'
    );
    console.log('\n=== COMPANY PROFILES ===');
    console.log(companies);

    // If you have a specific user_id, check their company jobs
    const userId = 'YOUR_USER_ID_HERE'; // Replace with actual user ID
    const { rows: companyJobs } = await pool.query(
      `
      SELECT j.id, j.title, j.status, j.created_at
      FROM jobs j
      JOIN company_profiles cp ON j.company_id = cp.id
      WHERE cp.user_id = $1
      ORDER BY j.created_at DESC
    `,
      [userId]
    );
    console.log(`\n=== JOBS FOR USER ${userId} ===`);
    console.log(companyJobs);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testJobs();
