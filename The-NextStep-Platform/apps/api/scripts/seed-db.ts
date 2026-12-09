import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const { Pool } = pg;

const connectionString = (process.env.DATABASE_URL || '').replace(
  'sslmode=require',
  'sslmode=verify-full'
);

const pool = new Pool({
  connectionString,
  ssl: connectionString ? { rejectUnauthorized: false } : undefined,
});

const emailDomain = process.env.SEED_EMAIL_DOMAIN || 'nextstep.lk';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@2026!';
const userPassword = process.env.SEED_USER_PASSWORD || 'NextStep@2026';

const tableNames = [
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
] as const;

type Role = 'admin' | 'student' | 'company' | 'consultant';

type SeedUser = {
  id: string;
  email: string;
  role: Role;
};

const email = (localPart: string) => `${localPart}@${emailDomain}`;
const json = (value: unknown) =>
  value === null || value === undefined ? null : JSON.stringify(value);

async function createUser(
  client: pg.PoolClient,
  localPart: string,
  role: Role,
  passwordHash: string
): Promise<SeedUser> {
  const { rows } = await client.query(
    `INSERT INTO users (email, password_hash, role, status, email_verified, last_login_at)
     VALUES ($1, $2, $3, 'active', TRUE, NOW() - INTERVAL '2 days')
     RETURNING id, email, role`,
    [email(localPart), passwordHash, role]
  );

  return rows[0];
}

async function clearDatabase(client: pg.PoolClient) {
  for (const table of tableNames) {
    await client.query(`TRUNCATE TABLE ${table} RESTART IDENTITY CASCADE`);
  }
}

async function seedDatabase() {
  if (!connectionString) {
    throw new Error('DATABASE_URL is required in apps/api/.env before running the seed script.');
  }

  const client = await pool.connect();

  try {
    console.log('Resetting and seeding NextStep demo database...');
    await client.query('BEGIN');

    await clearDatabase(client);

    const adminHash = await bcrypt.hash(adminPassword, 10);
    const userHash = await bcrypt.hash(userPassword, 10);

    const admin = await createUser(client, 'admin', 'admin', adminHash);
    await client.query(
      `INSERT INTO admin_profiles (user_id, first_name, last_name, department, phone)
       VALUES ($1, 'System', 'Admin', 'Platform Operations', '+94 11 555 0100')`,
      [admin.id]
    );

    const studentSeeds = [
      {
        local: 'ayesha.perera',
        first: 'Ayesha',
        last: 'Perera',
        degree: 'BSc Computer Science',
        faculty: 'Computing',
        gpa: 3.72,
        skills: ['React', 'Node.js', 'PostgreSQL', 'Figma'],
      },
      {
        local: 'naveen.silva',
        first: 'Naveen',
        last: 'Silva',
        degree: 'BSc Data Science',
        faculty: 'Engineering',
        gpa: 3.58,
        skills: ['Python', 'Machine Learning', 'SQL', 'Power BI'],
      },
      {
        local: 'tharushi.jayawardena',
        first: 'Tharushi',
        last: 'Jayawardena',
        degree: 'BBA Marketing',
        faculty: 'Management',
        gpa: 3.44,
        skills: ['Digital Marketing', 'SEO', 'Content Strategy', 'Analytics'],
      },
      {
        local: 'imran.hameed',
        first: 'Imran',
        last: 'Hameed',
        degree: 'BSc Information Systems',
        faculty: 'Computing',
        gpa: 3.66,
        skills: ['Java', 'Spring Boot', 'AWS', 'Docker'],
      },
      {
        local: 'dinithi.fernando',
        first: 'Dinithi',
        last: 'Fernando',
        degree: 'BA UX Design',
        faculty: 'Architecture',
        gpa: 3.81,
        skills: ['UX Research', 'Wireframing', 'Figma', 'Design Systems'],
      },
    ];

    const students = [];
    for (const seed of studentSeeds) {
      const user = await createUser(client, seed.local, 'student', userHash);
      const { rows } = await client.query(
        `INSERT INTO student_profiles (
           user_id, first_name, last_name, phone, gender, date_of_birth, bio, address, city,
           country, university, faculty, degree, graduation_year, gpa, skills, linkedin_url,
           github_url, portfolio_url
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Sri Lanka', $10, $11, $12, $13, $14, $15, $16, $17, $18)
         RETURNING id`,
        [
          user.id,
          seed.first,
          seed.last,
          '+94 77 555 01' + String(students.length + 1).padStart(2, '0'),
          students.length % 2 === 0 ? 'female' : 'male',
          `200${students.length + 1}-0${(students.length % 8) + 1}-15`,
          `${seed.degree} undergraduate seeking high-impact early career opportunities.`,
          `${25 + students.length} Galle Road`,
          ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Negombo'][students.length],
          [
            'University of Colombo',
            'University of Moratuwa',
            'University of Kelaniya',
            'University of Peradeniya',
            'SLIIT',
          ][students.length],
          seed.faculty,
          seed.degree,
          2026,
          seed.gpa,
          seed.skills,
          `https://linkedin.com/in/${seed.local}`,
          seed.skills.includes('Figma') ? null : `https://github.com/${seed.local}`,
          `https://${seed.local.replace('.', '-')}.portfolio.dev`,
        ]
      );
      students.push({ ...seed, user, profileId: rows[0].id });
    }

    const companySeeds = [
      {
        local: 'company.virtusa',
        name: 'Virtusa Digital Labs',
        industry: 'Information Technology',
        size: '1001-5000',
        city: 'Colombo',
      },
      {
        local: 'company.millenniumit',
        name: 'MillenniumIT ESP',
        industry: 'Financial Technology',
        size: '501-1000',
        city: 'Malabe',
      },
      {
        local: 'company.dialog',
        name: 'Dialog Innovation Hub',
        industry: 'Telecommunications',
        size: '5000+',
        city: 'Colombo',
      },
    ];

    const companies = [];
    for (const seed of companySeeds) {
      const user = await createUser(client, seed.local, 'company', userHash);
      const { rows } = await client.query(
        `INSERT INTO company_profiles (
           user_id, company_name, website_url, industry, company_size, founded_year,
           description, address, city, country, phone, registration_number, is_verified,
           verified_at, verified_by
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Sri Lanka', $10, $11, TRUE, NOW(), $12)
         RETURNING id`,
        [
          user.id,
          seed.name,
          `https://www.${seed.local.replace('company.', '')}.lk`,
          seed.industry,
          seed.size,
          2002 + companies.length * 4,
          `${seed.name} hires emerging Sri Lankan talent for modern product, engineering, and business teams.`,
          `${10 + companies.length} Business Park`,
          seed.city,
          '+94 11 555 02' + String(companies.length + 1).padStart(2, '0'),
          `PV-${2026}${companies.length + 100}`,
          admin.id,
        ]
      );
      companies.push({ ...seed, user, profileId: rows[0].id });
    }

    const consultantSeeds = [
      {
        local: 'consultant.malith',
        first: 'Malith',
        last: 'Wijesinghe',
        specs: ['Career Strategy', 'Technical Interviews', 'LinkedIn Optimization'],
        rate: 6500,
      },
      {
        local: 'consultant.renuka',
        first: 'Renuka',
        last: 'Fernando',
        specs: ['CV Review', 'Graduate Hiring', 'Communication Coaching'],
        rate: 5500,
      },
    ];

    const consultants = [];
    for (const seed of consultantSeeds) {
      const user = await createUser(client, seed.local, 'consultant', userHash);
      const { rows } = await client.query(
        `INSERT INTO consultant_profiles (
           user_id, first_name, last_name, phone, bio, specializations, qualifications,
           years_experience, hourly_rate, is_available, avg_rating, total_sessions, linkedin_url
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, $10, $11, $12)
         RETURNING id`,
        [
          user.id,
          seed.first,
          seed.last,
          '+94 77 555 03' + String(consultants.length + 1).padStart(2, '0'),
          `${seed.first} has coached hundreds of graduates into internships and first full-time roles.`,
          seed.specs,
          ['MBA', 'Certified Career Coach', 'SHRM Talent Acquisition Certificate'],
          8 + consultants.length * 3,
          seed.rate,
          4.7 + consultants.length * 0.1,
          120 + consultants.length * 45,
          `https://linkedin.com/in/${seed.local}`,
        ]
      );
      consultants.push({ ...seed, user, profileId: rows[0].id });
    }

    const categories = [
      ['Software Engineering', 'software-engineering', 'code'],
      ['Data Science and AI', 'data-science-ai', 'brain'],
      ['Design and UX', 'design-ux', 'palette'],
      ['Marketing', 'marketing', 'megaphone'],
      ['Finance and Accounting', 'finance-accounting', 'wallet'],
      ['Human Resources', 'human-resources', 'users'],
      ['Sales', 'sales', 'chart'],
      ['Customer Support', 'customer-support', 'headphones'],
      ['Operations', 'operations', 'settings'],
      ['Healthcare', 'healthcare', 'heart'],
    ];

    const categoryIds = new Map<string, string>();
    for (const [name, slug, icon] of categories) {
      const { rows } = await client.query(
        'INSERT INTO job_categories (name, slug, icon) VALUES ($1, $2, $3) RETURNING id',
        [name, slug, icon]
      );
      categoryIds.set(slug, rows[0].id);
    }

    const jobSeeds = [
      {
        company: 0,
        category: 'software-engineering',
        title: 'Associate Full Stack Engineer',
        type: 'full-time',
        skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
        status: 'active',
        quiz: true,
        exam: true,
      },
      {
        company: 1,
        category: 'data-science-ai',
        title: 'Data Analyst Intern',
        type: 'internship',
        skills: ['Python', 'SQL', 'Power BI', 'Statistics'],
        status: 'active',
        quiz: true,
        exam: false,
      },
      {
        company: 2,
        category: 'design-ux',
        title: 'Junior UX Designer',
        type: 'full-time',
        skills: ['Figma', 'UX Research', 'Prototyping', 'Design Systems'],
        status: 'active',
        quiz: false,
        exam: false,
      },
      {
        company: 0,
        category: 'marketing',
        title: 'Digital Marketing Executive',
        type: 'part-time',
        skills: ['SEO', 'Content Strategy', 'Analytics', 'Campaigns'],
        status: 'pending_approval',
        quiz: false,
        exam: false,
      },
      {
        company: 1,
        category: 'software-engineering',
        title: 'Cloud Engineering Trainee',
        type: 'internship',
        skills: ['AWS', 'Docker', 'Linux', 'CI/CD'],
        status: 'active',
        quiz: true,
        exam: true,
      },
    ];

    const jobs = [];
    for (const seed of jobSeeds) {
      const { rows } = await client.query(
        `INSERT INTO jobs (
           company_id, title, description, requirements, responsibilities, job_type, location,
           salary_min, salary_max, currency, experience_level, skills_required,
           application_deadline, positions_available, status, has_quiz, has_mock_exam,
           approved_by, approved_at, views_count
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, 'LKR', 'entry', $10,
           CURRENT_DATE + INTERVAL '45 days', $11, $12::job_status, $13, $14,
           $15, CASE WHEN $12::job_status = 'active'::job_status THEN NOW() - INTERVAL '4 days' ELSE NULL END, $16
         )
         RETURNING id`,
        [
          companies[seed.company].profileId,
          seed.title,
          `${companies[seed.company].name} is hiring a ${seed.title} to work with product teams on real client projects.`,
          `Strong fundamentals in ${seed.skills.slice(0, 2).join(' and ')}. Final year students and fresh graduates are welcome.`,
          'Collaborate with senior team members, deliver production-ready work, document progress, and participate in reviews.',
          seed.type,
          companies[seed.company].city,
          seed.type === 'internship' ? 45000 : 95000,
          seed.type === 'internship' ? 75000 : 180000,
          seed.skills,
          seed.type === 'internship' ? 3 : 2,
          seed.status,
          seed.quiz,
          seed.exam,
          seed.status === 'active' ? admin.id : null,
          180 + jobs.length * 37,
        ]
      );
      await client.query(
        'INSERT INTO job_category_mappings (job_id, category_id) VALUES ($1, $2)',
        [rows[0].id, categoryIds.get(seed.category)]
      );
      jobs.push({ ...seed, id: rows[0].id });
    }

    const cvs = [];
    for (const [index, student] of students.entries()) {
      const data = {
        summary: `${student.first} is a ${student.degree} student with practical project experience.`,
        contact: { email: student.user.email, phone: '+94 77 555 0100' },
        skills: student.skills,
      };
      const { rows } = await client.query(
        `INSERT INTO cvs (student_id, title, template, is_primary, data, last_exported)
         VALUES ($1, $2, $3, TRUE, $4, NOW() - INTERVAL '1 day')
         RETURNING id`,
        [
          student.profileId,
          `${student.first} ${student.last} - Graduate CV`,
          index % 2 === 0 ? 'modern' : 'classic',
          json(data),
        ]
      );
      const cvId = rows[0].id;
      cvs.push({ studentId: student.profileId, id: cvId });

      await client.query(
        `INSERT INTO cv_education (cv_id, institution, degree, field_of_study, start_date, end_date, gpa, description)
         VALUES ($1, $2, $3, $4, '2022-02-01', '2026-08-31', $5, $6)`,
        [
          cvId,
          'University of Colombo',
          student.degree,
          student.faculty,
          student.gpa,
          'Coursework focused on practical projects, teamwork, and industry readiness.',
        ]
      );
      await client.query(
        `INSERT INTO cv_experience (cv_id, company, position, start_date, end_date, description)
         VALUES ($1, $2, $3, '2025-06-01', '2025-12-31', $4)`,
        [
          cvId,
          index % 2 === 0 ? 'WSO2 Student Labs' : 'Creative Software Academy',
          index % 2 === 0 ? 'Software Engineering Intern' : 'Project Intern',
          'Delivered a semester project with weekly demos, code reviews, and stakeholder feedback.',
        ]
      );
      for (const [skillIndex, skill] of student.skills.entries()) {
        await client.query(
          'INSERT INTO cv_skills (cv_id, name, level, category) VALUES ($1, $2, $3, $4)',
          [cvId, skill, skillIndex < 2 ? 'advanced' : 'intermediate', 'Professional']
        );
      }
      await client.query(
        `INSERT INTO cv_projects (cv_id, title, description, technologies, url, start_date, end_date)
         VALUES ($1, $2, $3, $4, $5, '2025-01-01', '2025-04-30')`,
        [
          cvId,
          'Campus Career Portal',
          'Built a role-based job portal prototype for students, companies, and advisors.',
          student.skills.slice(0, 3),
          `https://github.com/${student.local}/career-portal`,
        ]
      );
      await client.query(
        `INSERT INTO cv_certifications (cv_id, name, issuer, issue_date, credential_id, url)
         VALUES ($1, 'Career Essentials in Generative AI', 'Microsoft and LinkedIn', '2025-03-10', $2, $3)`,
        [cvId, `NEXT-${index + 1000}`, 'https://www.linkedin.com/learning/']
      );
    }

    const applications = [];
    const applicationPairs = [
      [0, 0, 'quiz_completed', 82, null],
      [0, 1, 'shortlisted', 91, 86],
      [1, 1, 'submitted', null, null],
      [2, 4, 'interview', null, null],
      [4, 3, 'quiz_pending', null, null],
      [4, 0, 'rejected', 54, 48],
    ] as const;

    for (const [jobIndex, studentIndex, status, quizScore, examScore] of applicationPairs) {
      const { rows } = await client.query(
        `INSERT INTO applications (
           job_id, student_id, cv_id, cover_letter, status, quiz_score, exam_score, exam_rank, notes
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id`,
        [
          jobs[jobIndex].id,
          students[studentIndex].profileId,
          cvs[studentIndex].id,
          `I am excited to apply for ${jobs[jobIndex].title} and contribute with my project experience.`,
          status,
          quizScore,
          examScore,
          examScore ? studentIndex + 1 : null,
          status === 'rejected' ? 'Needs stronger fundamentals for this role.' : null,
        ]
      );
      applications.push({ id: rows[0].id, jobIndex, studentIndex, status });
      await client.query(
        `INSERT INTO application_status_history (application_id, new_status, changed_by, notes)
         VALUES ($1, $2, $3, 'Seeded demo application status')`,
        [rows[0].id, status, admin.id]
      );
    }

    for (const job of jobs.filter((item) => item.quiz)) {
      const { rows } = await client.query(
        `INSERT INTO quizzes (job_id, title, description, time_limit_minutes, passing_score, max_attempts, is_active)
         VALUES ($1, $2, $3, 20, 60, 1, TRUE)
         RETURNING id`,
        [job.id, `${job.title} Screening Quiz`, 'Short screening quiz for entry-level applicants.']
      );
      const quizId = rows[0].id;
      const questions = [
        [
          'Which practice improves maintainability in a team codebase?',
          'mcq',
          [
            { text: 'Clear naming and tests', is_correct: true },
            { text: 'Large unreviewed commits', is_correct: false },
            { text: 'Ignoring documentation', is_correct: false },
          ],
          null,
          1,
        ],
        [
          'Unit tests help catch regressions before release.',
          'true_false',
          [
            { text: 'True', is_correct: true },
            { text: 'False', is_correct: false },
          ],
          null,
          2,
        ],
        ['Name one database indexing benefit.', 'short_answer', null, 'Faster query lookup', 3],
      ] as const;
      for (const [text, type, options, answer, order] of questions) {
        await client.query(
          `INSERT INTO quiz_questions (quiz_id, question_text, question_type, options, correct_answer, points, order_index)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [quizId, text, type, json(options), answer, 5, order]
        );
      }
      const relatedApp = applications.find(
        (item) => item.jobIndex === jobs.indexOf(job) && item.status !== 'submitted'
      );
      if (relatedApp) {
        await client.query(
          `INSERT INTO quiz_attempts (
             quiz_id, student_id, application_id, submitted_at, score, total_points, is_passed, answers, attempt_number
           )
           VALUES ($1, $2, $3, NOW() - INTERVAL '3 hours', $4, 15, $5, $6, 1)`,
          [
            quizId,
            students[relatedApp.studentIndex].profileId,
            relatedApp.id,
            relatedApp.status === 'rejected' ? 54 : 86,
            relatedApp.status !== 'rejected',
            json([{ question: 'maintainability', answer: 'Clear naming and tests', points: 5 }]),
          ]
        );
      }
    }

    for (const job of jobs.filter((item) => item.exam)) {
      const { rows } = await client.query(
        `INSERT INTO mock_exams (
           job_id, title, description, instructions, duration_minutes, total_marks, passing_marks,
           shortlist_top_n, anti_cheat_enabled, full_screen_required, tab_switch_limit,
           scheduled_at, starts_at, ends_at, is_active
         )
         VALUES (
           $1, $2, 'Timed technical assessment for shortlisted candidates.',
           'Answer all questions. Keep the exam tab active until submission.',
           60, 100, 60, 5, TRUE, TRUE, 3,
           NOW() + INTERVAL '5 days', NOW() - INTERVAL '1 day', NOW() + INTERVAL '10 days', TRUE
         )
         RETURNING id`,
        [job.id, `${job.title} Mock Exam`]
      );
      const examId = rows[0].id;
      await client.query(
        `INSERT INTO exam_questions (exam_id, question_text, question_type, options, correct_answer, marks, order_index)
         VALUES
         ($1, 'Choose the best HTTP status for successful creation.', 'mcq', $2, NULL, 10, 1),
         ($1, 'Explain one way to reduce API latency.', 'short_answer', NULL, 'Use caching or optimize queries.', 20, 2)`,
        [
          examId,
          json([
            { text: '200', is_correct: false },
            { text: '201', is_correct: true },
            { text: '500', is_correct: false },
          ]),
        ]
      );
      const relatedApps = applications.filter((item) => item.jobIndex === jobs.indexOf(job));
      for (const [rankIndex, app] of relatedApps.entries()) {
        const { rows: attemptRows } = await client.query(
          `INSERT INTO exam_attempts (
             exam_id, student_id, application_id, submitted_at, score, rank, is_shortlisted,
             tab_switches, answers
           )
           VALUES ($1, $2, $3, NOW() - INTERVAL '1 hour', $4, $5, $6, $7, $8)
           RETURNING id`,
          [
            examId,
            students[app.studentIndex].profileId,
            app.id,
            app.status === 'rejected' ? 48 : 86,
            rankIndex + 1,
            app.status !== 'rejected',
            app.status === 'rejected' ? 2 : 0,
            json([{ question: 'HTTP status', answer: '201', marks: 10 }]),
          ]
        );
        if (app.status === 'rejected') {
          await client.query(
            `INSERT INTO exam_violations (attempt_id, type, details)
             VALUES ($1, 'tab_switch', $2)`,
            [attemptRows[0].id, json({ count: 2, source: 'seed' })]
          );
        }
      }
    }

    const freelanceProjects = [
      {
        company: 0,
        title: 'Build a Student Event Landing Page',
        status: 'open',
        skills: ['Next.js', 'Tailwind CSS', 'Responsive Design'],
        assigned: null,
      },
      {
        company: 2,
        title: 'Power BI Dashboard for Internship Metrics',
        status: 'in_progress',
        skills: ['Power BI', 'SQL', 'Data Cleaning'],
        assigned: 1,
      },
    ];

    for (const [projectIndex, seed] of freelanceProjects.entries()) {
      const { rows } = await client.query(
        `INSERT INTO freelance_projects (
           company_id, title, description, skills_required, budget_min, budget_max, currency,
           deadline, status, assigned_student_id, agreed_amount, contract_signed_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, 'LKR', CURRENT_DATE + INTERVAL '30 days', $7, $8, $9, $10)
         RETURNING id`,
        [
          companies[seed.company].profileId,
          seed.title,
          'Short-term project suitable for skilled undergraduates with portfolio experience.',
          seed.skills,
          45000,
          120000,
          seed.status,
          seed.assigned === null ? null : students[seed.assigned].profileId,
          seed.assigned === null ? null : 95000,
          seed.assigned === null ? null : new Date(),
        ]
      );
      const projectId = rows[0].id;

      for (const [studentIndex, student] of students.slice(0, 3).entries()) {
        await client.query(
          `INSERT INTO freelance_bids (project_id, student_id, bid_amount, proposal, timeline_days, status)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT DO NOTHING`,
          [
            projectId,
            student.profileId,
            60000 + studentIndex * 12000,
            `I can deliver ${seed.title} using ${seed.skills.slice(0, 2).join(' and ')} with weekly progress updates.`,
            14 + studentIndex * 3,
            seed.assigned === studentIndex
              ? 'accepted'
              : projectIndex === 0
                ? 'pending'
                : 'rejected',
          ]
        );
      }

      if (seed.assigned !== null) {
        const student = students[seed.assigned];
        await client.query(
          `INSERT INTO work_agreements (
             project_id, company_id, student_id, agreed_amount, currency, terms,
             company_signed, student_signed, company_signed_at, student_signed_at, agreement_hash
           )
           VALUES ($1, $2, $3, 95000, 'LKR', $4, TRUE, TRUE, NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days', $5)`,
          [
            projectId,
            companies[seed.company].profileId,
            student.profileId,
            'Two milestone delivery with source files, dashboard documentation, and final walkthrough.',
            `seed-agreement-${projectIndex}`,
          ]
        );
        const milestoneAmounts = [45000, 50000];
        for (const [milestoneIndex, amount] of milestoneAmounts.entries()) {
          const { rows: milestoneRows } = await client.query(
            `INSERT INTO milestones (
               project_id, title, description, amount, due_date, status, submission_notes,
               submitted_at, reviewed_at, order_index
             )
             VALUES ($1, $2, $3, $4, CURRENT_DATE + ($5 || ' days')::interval, $6, $7, $8, $9, $10)
             RETURNING id`,
            [
              projectId,
              milestoneIndex === 0
                ? 'Data model and first dashboard'
                : 'Final dashboard and handover',
              'Defined deliverable for the freelance agreement.',
              amount,
              10 + milestoneIndex * 12,
              milestoneIndex === 0 ? 'approved' : 'in_progress',
              milestoneIndex === 0 ? 'Submitted dashboard draft and data dictionary.' : null,
              milestoneIndex === 0 ? new Date() : null,
              milestoneIndex === 0 ? new Date() : null,
              milestoneIndex + 1,
            ]
          );
          if (milestoneIndex === 0) {
            await client.query(
              `INSERT INTO payments (
                 milestone_id, project_id, payer_id, payee_id, amount, currency, status,
                 gateway, gateway_txn_id, gateway_response, completed_at, notes
               )
               VALUES ($1, $2, $3, $4, $5, 'LKR', 'completed', 'payhere', $6, $7, NOW(), 'Milestone approved and paid.')`,
              [
                milestoneRows[0].id,
                projectId,
                companies[seed.company].user.id,
                student.user.id,
                amount,
                `PAY-SEED-${projectIndex}`,
                json({ mode: 'seed', provider_status: 'success' }),
              ]
            );
          }
        }
      }
    }

    for (const [consultantIndex, consultant] of consultants.entries()) {
      for (const day of [1, 3, 5]) {
        await client.query(
          `INSERT INTO consultant_availability (consultant_id, day_of_week, start_time, end_time, slot_duration, is_active)
           VALUES ($1, $2, $3, $4, 60, TRUE)`,
          [
            consultant.profileId,
            day,
            consultantIndex === 0 ? '09:00' : '13:00',
            consultantIndex === 0 ? '12:00' : '17:00',
          ]
        );
      }
    }

    const appointmentSeeds = [
      [0, 0, 'confirmed', 'career_guidance'],
      [1, 1, 'completed', 'cv_review'],
      [4, 0, 'pending', 'interview_prep'],
    ] as const;

    for (const [studentIndex, consultantIndex, status, type] of appointmentSeeds) {
      const { rows } = await client.query(
        `INSERT INTO appointments (
           student_id, consultant_id, scheduled_date, start_time, end_time, type, notes,
           meeting_link, status
         )
         VALUES ($1, $2, CURRENT_DATE + INTERVAL '7 days', $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [
          students[studentIndex].profileId,
          consultants[consultantIndex].profileId,
          consultantIndex === 0 ? '10:00' : '14:00',
          consultantIndex === 0 ? '11:00' : '15:00',
          type,
          'I want feedback on my profile and next job application steps.',
          `https://meet.nextstep.lk/seed-${studentIndex}-${consultantIndex}`,
          status,
        ]
      );
      if (status === 'completed') {
        await client.query(
          `INSERT INTO appointment_feedback (appointment_id, student_id, rating, comment)
           VALUES ($1, $2, 5, 'Very practical advice and clear next steps.')`,
          [rows[0].id, students[studentIndex].profileId]
        );
      }
    }

    const campaignRows = await client.query(
      `INSERT INTO campaigns (
         created_by, title, description, target_amount, deadline, status, cover_image_url,
         bank_details, published_at
       )
       VALUES
       ($1, 'Inter-University Career Fair 2026', 'Fund collection for venue, printing, livestreaming, and accessibility support.', 850000, CURRENT_DATE + INTERVAL '60 days', 'active', '/uploads/campaigns/career-fair.jpg', $2, NOW() - INTERVAL '8 days'),
       ($1, 'Student Innovation Showcase', 'Support booth material and prototype grants for student teams.', 450000, CURRENT_DATE + INTERVAL '45 days', 'active', '/uploads/campaigns/innovation-showcase.jpg', $2, NOW() - INTERVAL '5 days')
       RETURNING id`,
      [
        admin.id,
        json({
          bank: 'Bank of Ceylon',
          account_name: 'NextStep Career Development Fund',
          account_no: '8173001234',
          branch: 'Colombo 07',
        }),
      ]
    );

    for (const [campaignIndex, campaign] of campaignRows.rows.entries()) {
      const items =
        campaignIndex === 0
          ? [
              ['Student transport support', 2500, 100],
              ['Company booth kit', 15000, 20],
              ['Livestream package', 85000, 1],
            ]
          : [
              ['Prototype grant', 25000, 10],
              ['Demo table branding', 9000, 15],
            ];

      const itemIds = [];
      for (const [itemIndex, item] of items.entries()) {
        const { rows } = await client.query(
          `INSERT INTO campaign_items (campaign_id, name, description, unit_price, quantity, image_url, order_index)
           VALUES ($1, $2, 'Seeded campaign line item', $3, $4, $5, $6)
           RETURNING id`,
          [
            campaign.id,
            item[0],
            item[1],
            item[2],
            `/uploads/campaigns/item-${campaignIndex}-${itemIndex}.jpg`,
            itemIndex + 1,
          ]
        );
        itemIds.push(rows[0].id);
      }

      for (const [studentIndex, student] of students.slice(0, 3).entries()) {
        const amount = 5000 + studentIndex * 3500;
        await client.query(
          `INSERT INTO contributions (
             campaign_id, contributor_id, amount, selected_items, transaction_ref,
             payment_status, payment_proof_url, notes, verified_at, verified_by
           )
           VALUES ($1, $2, $3, $4, $5, 'pending', $6, 'Seeded public launch contribution.', NULL, NULL)
           RETURNING id`,
          [
            campaign.id,
            student.user.id,
            amount,
            json([{ item_id: itemIds[0], quantity: 1, subtotal: amount }]),
            `CF-${campaignIndex}-${studentIndex}-2026`,
            `/uploads/payments/proof-${campaignIndex}-${studentIndex}.jpg`,
          ]
        );
        await client.query(
          `UPDATE contributions
           SET payment_status = 'completed', verified_at = NOW(), verified_by = $1
           WHERE transaction_ref = $2`,
          [admin.id, `CF-${campaignIndex}-${studentIndex}-2026`]
        );
      }
    }

    const notices = [
      [
        'Welcome to NextStep Public Demo',
        'The platform is ready with jobs, applications, events, appointments, and support workflows.',
        'important',
        ['student', 'company', 'consultant'],
      ],
      [
        'Mock Exam Maintenance Window',
        'Exam builder and candidate submissions will be monitored during scheduled public testing.',
        'normal',
        ['company'],
      ],
      [
        'Career Fair Registrations Open',
        'Students can now view campaign details and event announcements from the notices area.',
        'urgent',
        ['student'],
      ],
    ] as const;

    for (const [noticeIndex, notice] of notices.entries()) {
      const { rows } = await client.query(
        `INSERT INTO notices (
           author_id, title, content, priority, status, target_roles, published_at,
           expires_at, views_count
         )
         VALUES ($1, $2, $3, $4, 'published', $5::user_role[], NOW() - ($6 || ' days')::interval,
                 NOW() + INTERVAL '45 days', $7)
         RETURNING id`,
        [
          admin.id,
          notice[0],
          notice[1],
          notice[2],
          notice[3],
          noticeIndex + 1,
          40 + noticeIndex * 12,
        ]
      );
      for (const user of [students[0].user, companies[0].user, consultants[0].user]) {
        await client.query(
          'INSERT INTO notice_reads (notice_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [rows[0].id, user.id]
        );
      }
    }

    const complaintRows = await client.query(
      `INSERT INTO complaints (
         submitted_by, category, subject, description, priority, status, assigned_to,
         related_entity, related_entity_id, attachment_urls, resolution_notes
       )
       VALUES
       ($1, 'Application', 'Application status not updating', 'Student reports that the dashboard did not refresh after quiz completion.', 'medium', 'in_progress', $2, 'application', $3, $4, NULL),
       ($5, 'Payment', 'Payment receipt needs verification', 'Company finance team uploaded a receipt and asked for admin verification.', 'high', 'resolved', $2, 'campaign', $6, $4, 'Receipt verified and campaign contribution marked complete.')
       RETURNING id`,
      [
        students[0].user.id,
        admin.id,
        applications[0].id,
        ['/uploads/complaints/screenshot-demo.png'],
        companies[1].user.id,
        campaignRows.rows[0].id,
      ]
    );

    for (const complaint of complaintRows.rows) {
      await client.query(
        `INSERT INTO complaint_timeline (complaint_id, action, actor_id, notes, new_status)
         VALUES ($1, 'created', $2, 'Seeded complaint workflow entry.', 'open')`,
        [complaint.id, admin.id]
      );
      await client.query(
        `INSERT INTO complaint_messages (complaint_id, sender_id, message, is_internal)
         VALUES ($1, $2, 'Thanks, we are reviewing this and will update the timeline shortly.', FALSE)`,
        [complaint.id, admin.id]
      );
    }

    const allUsers = [
      admin,
      ...students.map((item) => item.user),
      ...companies.map((item) => item.user),
      ...consultants.map((item) => item.user),
    ];

    for (const user of allUsers) {
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, entity, is_read, read_at)
         VALUES ($1, 'NextStep demo data loaded', 'Your demo account includes realistic data for public launch testing.', 'system', 'users', $2, $3)`,
        [user.id, user.role === 'admin', user.role === 'admin' ? new Date() : null]
      );
      await client.query(
        `INSERT INTO file_uploads (uploaded_by, file_name, file_type, file_size, file_url, bucket, is_public)
         VALUES ($1, $2, $3, $4, $5, 'demo-assets', TRUE)`,
        [
          user.id,
          `${user.email.split('@')[0]}-demo.pdf`,
          'application/pdf',
          120000 + allUsers.indexOf(user) * 2048,
          `/uploads/demo/${user.email.split('@')[0]}-demo.pdf`,
        ]
      );
    }

    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity, new_value, ip_address, user_agent)
       VALUES ($1, 'database_seeded', 'seed_script', $2, '127.0.0.1', 'NextStep seed script')`,
      [
        admin.id,
        json({
          email_domain: emailDomain,
          students: students.length,
          companies: companies.length,
          consultants: consultants.length,
          jobs: jobs.length,
        }),
      ]
    );

    await client.query('COMMIT');

    console.log('\nDatabase seeded successfully.');
    console.log('\nDemo login credentials');
    console.table([
      { role: 'admin', email: admin.email, password: adminPassword },
      ...students.map((student) => ({
        role: 'student',
        email: student.user.email,
        password: userPassword,
      })),
      ...companies.map((company) => ({
        role: 'company',
        email: company.user.email,
        password: userPassword,
      })),
      ...consultants.map((consultant) => ({
        role: 'consultant',
        email: consultant.user.email,
        password: userPassword,
      })),
    ]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();
