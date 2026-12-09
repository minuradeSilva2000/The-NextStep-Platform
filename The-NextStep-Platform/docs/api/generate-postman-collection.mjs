import fs from 'node:fs';
import path from 'node:path';

const filePath = path.resolve('docs/api/NextStep-API.postman_collection.json');

const vars = [
  'base_url',
  'access_token',
  'refresh_token',
  'user_id',
  'job_id',
  'application_id',
  'quiz_id',
  'quiz_attempt_id',
  'quiz_question_id',
  'exam_id',
  'exam_attempt_id',
  'cv_id',
  'appointment_id',
  'consultant_id',
  'freelance_id',
  'bid_id',
  'milestone_id',
  'campaign_id',
  'contribution_id',
  'notice_id',
  'complaint_id',
  'complaint_tracking_id',
  'notification_id',
  'payment_id',
];

const splitPath = (rawPath) =>
  rawPath
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean);

const makeUrl = (rawPath, query = []) => ({
  raw: `{{base_url}}${rawPath}${query.length ? `?${query.map(({ key, value }) => `${key}=${value}`).join('&')}` : ''}`,
  host: ['{{base_url}}'],
  path: splitPath(rawPath),
  ...(query.length ? { query } : {}),
});

const jsonBody = (value) => ({
  mode: 'raw',
  raw: JSON.stringify(value, null, 2),
  options: { raw: { language: 'json' } },
});

const formDataBody = (items) => ({
  mode: 'formdata',
  formdata: items,
});

const saveIdScript = (variableName, accessor = 'json.data.id') => ({
  listen: 'test',
  script: {
    type: 'text/javascript',
    exec: [
      'if (pm.response.code >= 200 && pm.response.code < 300) {',
      '  const json = pm.response.json();',
      `  const value = ${accessor};`,
      '  if (value) {',
      `    pm.collectionVariables.set('${variableName}', value);`,
      `    console.log('Saved ${variableName}:', value);`,
      '  }',
      '}',
    ],
  },
});

const saveLoginScript = {
  listen: 'test',
  script: {
    type: 'text/javascript',
    exec: [
      'if (pm.response.code >= 200 && pm.response.code < 300) {',
      '  const json = pm.response.json();',
      '  if (json.data?.accessToken) pm.collectionVariables.set("access_token", json.data.accessToken);',
      '  if (json.data?.refreshToken) pm.collectionVariables.set("refresh_token", json.data.refreshToken);',
      '  if (json.data?.user?.id) pm.collectionVariables.set("user_id", json.data.user.id);',
      '  console.log("Auth variables updated");',
      '}',
    ],
  },
};

function request(name, method, rawPath, options = {}) {
  const {
    description,
    auth = 'bearer',
    body,
    query = [],
    headers = [],
    events = [],
  } = options;

  const header = [...headers];
  if (body?.mode === 'raw') {
    header.push({ key: 'Content-Type', value: 'application/json' });
  }

  return {
    name,
    ...(events.length ? { event: events } : {}),
    request: {
      ...(auth === 'noauth' ? { auth: { type: 'noauth' } } : {}),
      method,
      header,
      url: makeUrl(rawPath, query),
      ...(body ? { body } : {}),
      ...(description ? { description } : {}),
    },
    response: [],
  };
}

const collection = {
  info: {
    _postman_id: 'nextstep-api-collection-v2',
    name: 'NextStep Platform API',
    description:
      'Comprehensive Postman collection for the current NextStep backend routes.\n\nGenerated from the API route surface in `apps/api/src`.\n\nSetup:\n1. Import this collection.\n2. Set `base_url` to `http://localhost:5000/api`.\n3. Run login requests to populate `access_token`.\n4. Use create requests to auto-save common IDs into collection variables.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    version: { major: 2, minor: 0, patch: 0 },
  },
  auth: {
    type: 'bearer',
    bearer: [{ key: 'token', value: '{{access_token}}', type: 'string' }],
  },
  variable: vars.map((key) => ({
    key,
    value: key === 'base_url' ? 'http://localhost:5000/api' : '',
    type: 'string',
  })),
  item: [
    {
      name: 'System',
      item: [
        request('Health Check', 'GET', '/health', {
          auth: 'noauth',
          description: 'Verify API availability.',
        }),
        request('OpenAPI JSON', 'GET', '/docs.json', {
          auth: 'noauth',
          description: 'Fetch the generated OpenAPI document.',
        }),
      ],
    },
    {
      name: 'Auth',
      item: [
        request('Register Student', 'POST', '/auth/register', {
          auth: 'noauth',
          body: jsonBody({
            email: 'newstudent@example.com',
            password: 'SecurePass@123',
            role: 'student',
            firstName: 'Alice',
            lastName: 'Johnson',
            phone: '+94771234567',
            university: 'University of Moratuwa',
            faculty: 'Engineering',
            degree: 'BSc IT',
            graduationYear: 2026,
            gpa: 3.7,
          }),
        }),
        request('Register Company', 'POST', '/auth/register', {
          auth: 'noauth',
          body: jsonBody({
            email: 'hr@techfirm.com',
            password: 'SecurePass@123',
            role: 'company',
            companyName: 'TechFirm Ltd',
            industry: 'Software',
            companySize: '11-50',
            websiteUrl: 'https://techfirm.example.com',
          }),
        }),
        request('Register Consultant', 'POST', '/auth/register', {
          auth: 'noauth',
          body: jsonBody({
            email: 'consultant@example.com',
            password: 'SecurePass@123',
            role: 'consultant',
            firstName: 'Nimal',
            lastName: 'Perera',
            specializations: ['Career Coaching', 'CV Review'],
            qualifications: ['MBA'],
            yearsExperience: 8,
          }),
        }),
        request('Register Admin', 'POST', '/auth/register', {
          auth: 'noauth',
          body: jsonBody({
            email: 'admin2@example.com',
            password: 'SecurePass@123',
            role: 'admin',
            firstName: 'Platform',
            lastName: 'Admin',
            department: 'Operations',
          }),
        }),
        request('Login Admin', 'POST', '/auth/login', {
          auth: 'noauth',
          body: jsonBody({ email: 'admin@nextstep.com', password: 'password123' }),
          events: [saveLoginScript],
        }),
        request('Login Student', 'POST', '/auth/login', {
          auth: 'noauth',
          body: jsonBody({ email: 'student@nextstep.com', password: 'password123' }),
          events: [saveLoginScript],
        }),
        request('Login Company', 'POST', '/auth/login', {
          auth: 'noauth',
          body: jsonBody({ email: 'company@nextstep.com', password: 'password123' }),
          events: [saveLoginScript],
        }),
        request('Login Consultant', 'POST', '/auth/login', {
          auth: 'noauth',
          body: jsonBody({ email: 'consultant@nextstep.com', password: 'password123' }),
          events: [saveLoginScript],
        }),
        request('Verify Email', 'POST', '/auth/verify-email', {
          auth: 'noauth',
          body: jsonBody({ email: 'newstudent@example.com', otp: '123456' }),
        }),
        request('Forgot Password', 'POST', '/auth/forgot-password', {
          auth: 'noauth',
          body: jsonBody({ email: 'student@nextstep.com' }),
        }),
        request('Reset Password', 'POST', '/auth/reset-password', {
          auth: 'noauth',
          body: jsonBody({
            email: 'student@nextstep.com',
            otp: '123456',
            newPassword: 'NewSecure@123',
          }),
        }),
        request('Refresh Token', 'POST', '/auth/refresh', {
          auth: 'noauth',
          body: jsonBody({ refreshToken: '{{refresh_token}}' }),
          events: [saveLoginScript],
        }),
        request('Get Current User', 'GET', '/auth/me'),
        request('Change Password', 'POST', '/auth/change-password', {
          body: jsonBody({
            oldPassword: 'password123',
            newPassword: 'NewSecure@123',
          }),
        }),
        request('Logout', 'POST', '/auth/logout', {
          body: jsonBody({ refreshToken: '{{refresh_token}}' }),
        }),
      ],
    },
    {
      name: 'Users & Profiles',
      item: [
        request('Get Student Profile', 'GET', '/student/profile'),
        request('Update Student Profile', 'PUT', '/student/profile', {
          body: jsonBody({
            first_name: 'John',
            last_name: 'Doe',
            phone: '+94771234567',
            bio: 'Passionate software engineering student',
            university: 'University of Moratuwa',
            degree: 'BSc Computer Science',
            graduation_year: 2026,
            skills: ['TypeScript', 'React', 'Node.js'],
            github_url: 'https://github.com/johndoe',
          }),
        }),
        request('Get Company Profile', 'GET', '/company/profile'),
        request('Update Company Profile', 'PUT', '/company/profile', {
          body: jsonBody({
            company_name: 'TechCorp Solutions',
            website_url: 'https://techcorp.example.com',
            industry: 'Technology',
            company_size: '51-200',
            description: 'Hiring software talent across Sri Lanka.',
          }),
        }),
        request('Get Consultant Profile', 'GET', '/consultant/profile'),
        request('Update Consultant Profile', 'PUT', '/consultant/profile', {
          body: jsonBody({
            first_name: 'Jane',
            last_name: 'Smith',
            bio: 'Senior consultant with 10+ years experience.',
            specializations: ['Career Guidance', 'Interview Preparation'],
            qualifications: ['MBA'],
            years_experience: 10,
            hourly_rate: 7500,
            is_available: true,
          }),
        }),
        request('Get Admin Profile', 'GET', '/admin/profile'),
        request('Update Admin Profile', 'PUT', '/admin/profile', {
          body: jsonBody({
            first_name: 'Admin',
            last_name: 'User',
            department: 'Platform Operations',
            phone: '+94112223344',
          }),
        }),
        request('Get Admin Profile Details', 'GET', '/admin/profile/details'),
        request('Get Admin Stats', 'GET', '/admin/stats'),
        request('Get Admin List', 'GET', '/admin/list'),
        request('Delete My Profile', 'DELETE', '/profile', {
          body: jsonBody({ confirmText: 'DELETE' }),
        }),
        request('Upload Avatar', 'POST', '/upload/avatar', {
          body: formDataBody([{ key: 'avatar', type: 'file', src: '' }]),
        }),
        request('Export Users CSV', 'GET', '/admin/users/export'),
        request('List Users', 'GET', '/admin/users', {
          query: [
            { key: 'role', value: 'student' },
            { key: 'status', value: 'active' },
            { key: 'search', value: 'john' },
            { key: 'page', value: '1' },
            { key: 'limit', value: '20' },
          ],
        }),
        request('Get User Detail', 'GET', '/admin/users/{{user_id}}'),
        request('Activate User', 'PATCH', '/admin/users/{{user_id}}/activate'),
        request('Lock User', 'PATCH', '/admin/users/{{user_id}}/lock', {
          body: jsonBody({ reason: 'Policy review required' }),
        }),
        request('Archive User', 'PATCH', '/admin/users/{{user_id}}/archive'),
        request('List Pending Companies', 'GET', '/admin/companies/pending', {
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '20' },
          ],
        }),
        request('Verify Company', 'PATCH', '/admin/companies/{{user_id}}/verify'),
        request('Reject Company', 'PATCH', '/admin/companies/{{user_id}}/reject', {
          body: jsonBody({ reason: 'Registration documents are incomplete.' }),
        }),
      ],
    },
    {
      name: 'Jobs',
      item: [
        request('List Jobs', 'GET', '/jobs', {
          auth: 'noauth',
          query: [
            { key: 'search', value: 'engineer' },
            { key: 'job_type', value: 'full-time' },
            { key: 'page', value: '1' },
            { key: 'limit', value: '12' },
          ],
        }),
        request('Get Job Detail', 'GET', '/jobs/{{job_id}}', { auth: 'noauth' }),
        request('Upload Job Poster', 'POST', '/jobs/upload/poster', {
          body: formDataBody([{ key: 'poster', type: 'file', src: '' }]),
        }),
        request('Create Job', 'POST', '/jobs', {
          body: jsonBody({
            title: 'Frontend Engineer',
            description: 'Build modern UI for the NextStep platform.',
            requirements: 'React, TypeScript, REST APIs',
            responsibilities: 'Own dashboard experiences',
            job_type: 'full-time',
            location: 'Colombo',
            salary_min: 150000,
            salary_max: 250000,
            currency: 'LKR',
            experience_level: 'mid',
            skills_required: ['React', 'TypeScript'],
            application_deadline: '2026-06-30',
            positions_available: 2,
            has_quiz: true,
            has_mock_exam: true,
            category_ids: [],
            status: 'pending_approval',
          }),
          events: [saveIdScript('job_id')],
        }),
        request('Update Job', 'PUT', '/jobs/{{job_id}}', {
          body: jsonBody({
            title: 'Senior Frontend Engineer',
            salary_max: 300000,
            positions_available: 3,
          }),
        }),
        request('Close Job', 'PATCH', '/jobs/{{job_id}}/close'),
        request('Get Company Jobs', 'GET', '/jobs/company/list', {
          query: [
            { key: 'status', value: 'active' },
            { key: 'page', value: '1' },
            { key: 'limit', value: '10' },
          ],
        }),
        request('Get Pending Jobs', 'GET', '/jobs/admin/pending', {
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '10' },
          ],
        }),
        request('Get All Jobs (Admin)', 'GET', '/jobs/admin/all', {
          query: [
            { key: 'search', value: 'frontend' },
            { key: 'status', value: 'active' },
            { key: 'page', value: '1' },
            { key: 'limit', value: '20' },
          ],
        }),
        request('Approve Job', 'PATCH', '/jobs/admin/{{job_id}}/approve'),
        request('Reject Job', 'PATCH', '/jobs/admin/{{job_id}}/reject', {
          body: jsonBody({ rejection_reason: 'Please add clearer requirements.' }),
        }),
      ],
    },
    {
      name: 'Applications',
      item: [
        request('Apply To Job', 'POST', '/jobs/{{job_id}}/apply', {
          body: jsonBody({
            job_id: '{{job_id}}',
            cv_id: '{{cv_id}}',
            cover_letter:
              'I am excited to apply for this position and believe my frontend experience is a strong fit.',
          }),
          events: [saveIdScript('application_id')],
        }),
        request('Get My Applications', 'GET', '/applications', {
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '10' },
          ],
        }),
        request('Get Application Detail', 'GET', '/applications/{{application_id}}'),
        request('Get Job Applicants', 'GET', '/jobs/{{job_id}}/applications', {
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '20' },
          ],
        }),
        request('Update Application Status', 'PATCH', '/applications/{{application_id}}/status', {
          body: jsonBody({
            status: 'shortlisted',
            notes: 'Strong profile and good assessment results.',
          }),
        }),
      ],
    },
    {
      name: 'Quiz',
      item: [
        request('Get Job Quiz', 'GET', '/jobs/{{job_id}}/quiz'),
        request('Create Job Quiz', 'POST', '/jobs/{{job_id}}/quiz', {
          body: jsonBody({
            title: 'Frontend Screening Quiz',
            description: 'Short quiz for frontend candidates.',
            time_limit_minutes: 20,
            passing_score: 70,
            max_attempts: 2,
            is_active: true,
          }),
          events: [saveIdScript('quiz_id')],
        }),
        request('Add Quiz Question', 'POST', '/quiz/{{quiz_id}}/questions', {
          body: jsonBody({
            question_text: 'Which hook is used for local state in React?',
            question_type: 'mcq',
            options: [
              { text: 'useState', is_correct: true },
              { text: 'useRouter', is_correct: false },
            ],
            points: 1,
            order_index: 1,
          }),
          events: [saveIdScript('quiz_question_id')],
        }),
        request('Update Quiz Question', 'PUT', '/quiz/{{quiz_id}}/questions/{{quiz_question_id}}', {
          body: jsonBody({
            question_text: 'Updated question text',
            points: 2,
          }),
        }),
        request('Delete Quiz Question', 'DELETE', '/quiz/{{quiz_id}}/questions/{{quiz_question_id}}'),
        request('Get Quiz For Student', 'GET', '/quiz/{{quiz_id}}'),
        request('Start Quiz Attempt', 'POST', '/quiz/{{quiz_id}}/attempt', {
          body: jsonBody({ application_id: '{{application_id}}' }),
          events: [saveIdScript('quiz_attempt_id')],
        }),
        request('Submit Quiz Attempt', 'POST', '/quiz/attempt/{{quiz_attempt_id}}/submit', {
          body: jsonBody({
            answers: [
              { question_id: '00000000-0000-0000-0000-000000000001', answer: 0 },
              { question_id: '00000000-0000-0000-0000-000000000002', answer: 'True' },
            ],
          }),
        }),
        request('Get Quiz Attempts', 'GET', '/quiz/{{quiz_id}}/attempts'),
      ],
    },
    {
      name: 'Exams',
      item: [
        request('Get Job Exam', 'GET', '/jobs/{{job_id}}/exam'),
        request('Create Job Exam', 'POST', '/jobs/{{job_id}}/exam', {
          body: jsonBody({
            title: 'Frontend Mock Exam',
            description: 'Timed exam for shortlisted frontend candidates.',
            instructions: 'Answer all questions before submitting.',
            duration_minutes: 45,
            total_marks: 100,
            passing_marks: 60,
            anti_cheat_enabled: true,
            full_screen_required: false,
            tab_switch_limit: 3,
          }),
          events: [saveIdScript('exam_id')],
        }),
        request('Add Exam Questions', 'POST', '/exam/{{exam_id}}/questions', {
          body: jsonBody({
            questions: [
              {
                question_text: 'What is semantic HTML?',
                question_type: 'short_answer',
                marks: 10,
                order_index: 1,
              },
            ],
          }),
        }),
        request('Schedule Exam', 'POST', '/exam/{{exam_id}}/schedule', {
          body: jsonBody({
            starts_at: '2026-05-20T09:00:00.000Z',
            ends_at: '2026-05-20T10:00:00.000Z',
            is_active: true,
          }),
        }),
        request('Get Exam Results', 'GET', '/exam/{{exam_id}}/results'),
        request('Shortlist Exam Candidates', 'POST', '/exam/{{exam_id}}/shortlist', {
          body: jsonBody({ criteria: 'top_n', value: 5 }),
        }),
        request('Get Exam For Student', 'GET', '/exam/{{exam_id}}'),
        request('Start Exam Attempt', 'POST', '/exam/{{exam_id}}/attempt', {
          body: jsonBody({ application_id: '{{application_id}}' }),
          events: [saveIdScript('exam_attempt_id')],
        }),
        request('Submit Exam Attempt', 'POST', '/exam/attempt/{{exam_attempt_id}}/submit', {
          body: jsonBody({
            answers: [
              { question_id: '00000000-0000-0000-0000-000000000010', answer: 'Semantic HTML improves accessibility.' },
            ],
          }),
        }),
        request('Log Exam Violation', 'POST', '/exam/attempt/{{exam_attempt_id}}/violations', {
          body: jsonBody({
            type: 'tab_switch',
            details: { timestamp: '2026-05-20T09:10:00.000Z' },
          }),
        }),
      ],
    },
    {
      name: 'CV',
      item: [
        request('List My CVs', 'GET', '/cv'),
        request('Create CV', 'POST', '/cv', {
          body: jsonBody({
            title: 'Software Engineer CV',
            summary: 'Frontend-focused software engineering student.',
          }),
          events: [saveIdScript('cv_id')],
        }),
        request('Get CV By ID', 'GET', '/cv/{{cv_id}}'),
        request('Update CV', 'PUT', '/cv/{{cv_id}}', {
          body: jsonBody({
            title: 'Updated Software Engineer CV',
            summary: 'Updated profile summary',
          }),
        }),
        request('Delete CV', 'DELETE', '/cv/{{cv_id}}'),
        request('Set Primary CV', 'PATCH', '/cv/{{cv_id}}/primary'),
        request('Export CV', 'POST', '/cv/{{cv_id}}/export'),
        request('Get CV Section Items', 'GET', '/cv/{{cv_id}}/sections/education'),
        request('Create CV Section Item', 'POST', '/cv/{{cv_id}}/sections/education', {
          body: jsonBody({
            institution: 'University of Moratuwa',
            degree: 'BSc IT',
            start_date: '2022-01-01',
            end_date: '2026-01-01',
          }),
        }),
        request(
          'Update CV Section Item',
          'PUT',
          '/cv/{{cv_id}}/sections/education/00000000-0000-0000-0000-000000000111',
          {
            body: jsonBody({
              institution: 'Updated University',
            }),
          }
        ),
        request(
          'Delete CV Section Item',
          'DELETE',
          '/cv/{{cv_id}}/sections/education/00000000-0000-0000-0000-000000000111'
        ),
      ],
    },
    {
      name: 'Appointments',
      item: [
        request('List Consultants', 'GET', '/consultants', {
          auth: 'noauth',
          query: [
            { key: 'search', value: 'career' },
            { key: 'specialization', value: 'CV Review' },
            { key: 'available', value: 'true' },
          ],
        }),
        request('Get Consultant Detail', 'GET', '/consultants/{{consultant_id}}', {
          auth: 'noauth',
        }),
        request('Get Consultant Availability', 'GET', '/consultants/{{consultant_id}}/availability', {
          auth: 'noauth',
          query: [
            { key: 'start_date', value: '2026-05-01' },
            { key: 'end_date', value: '2026-05-07' },
          ],
        }),
        request('Get My Availability', 'GET', '/consultant/availability'),
        request('Update My Availability', 'PUT', '/consultant/availability', {
          body: jsonBody({
            slots: [
              {
                day_of_week: 1,
                start_time: '09:00',
                end_time: '12:00',
                slot_duration: 60,
                is_active: true,
              },
            ],
          }),
        }),
        request('Add Blocked Date', 'POST', '/consultant/blocked-dates', {
          body: jsonBody({
            blocked_date: '2026-05-15',
            reason: 'Unavailable due to travel',
          }),
        }),
        request('Book Appointment', 'POST', '/appointments', {
          body: jsonBody({
            consultant_id: '{{consultant_id}}',
            scheduled_date: '2026-05-10',
            start_time: '10:00',
            end_time: '11:00',
            type: 'career_guidance',
            notes: 'Need help with interview preparation.',
          }),
          events: [saveIdScript('appointment_id')],
        }),
        request('List Appointments', 'GET', '/appointments'),
        request('Confirm Appointment', 'PATCH', '/appointments/{{appointment_id}}/confirm', {
          body: jsonBody({ meeting_link: 'https://meet.google.com/example-room' }),
        }),
        request('Cancel Appointment', 'PATCH', '/appointments/{{appointment_id}}/cancel', {
          body: jsonBody({ reason: 'Scheduling conflict' }),
        }),
        request('Submit Appointment Feedback', 'POST', '/appointments/{{appointment_id}}/feedback', {
          body: jsonBody({
            rating: 5,
            comment: 'Very helpful session.',
            is_anonymous: false,
          }),
        }),
      ],
    },
    {
      name: 'Freelance',
      item: [
        request('List Freelance Projects', 'GET', '/freelance', {
          auth: 'noauth',
          query: [
            { key: 'search', value: 'dashboard' },
            { key: 'skill', value: 'React' },
            { key: 'minBudget', value: '10000' },
            { key: 'maxBudget', value: '50000' },
          ],
        }),
        request('Get Freelance Project', 'GET', '/freelance/{{freelance_id}}', { auth: 'noauth' }),
        request('List My Freelance Projects', 'GET', '/freelance/company/mine'),
        request('Create Freelance Project', 'POST', '/freelance', {
          body: jsonBody({
            title: 'Build Admin Dashboard',
            description: 'Need a responsive admin dashboard with charts and user management.',
            skillsRequired: ['React', 'TypeScript', 'Tailwind CSS'],
            budgetMin: 40000,
            budgetMax: 80000,
            currency: 'LKR',
            deadline: '2026-06-15',
          }),
          events: [saveIdScript('freelance_id')],
        }),
        request('Update Freelance Project', 'PUT', '/freelance/{{freelance_id}}', {
          body: jsonBody({
            title: 'Build Advanced Admin Dashboard',
            budgetMax: 100000,
          }),
        }),
        request('Create Bid', 'POST', '/freelance/{{freelance_id}}/bid', {
          body: jsonBody({
            bidAmount: 55000,
            proposal: 'I can deliver this dashboard with strong React and charting experience.',
            timelineDays: 14,
          }),
          events: [saveIdScript('bid_id')],
        }),
        request('List Bids', 'GET', '/freelance/{{freelance_id}}/bids'),
        request('Accept Bid', 'PATCH', '/freelance/{{freelance_id}}/bids/{{bid_id}}/accept'),
        request('Reject Bid', 'PATCH', '/freelance/{{freelance_id}}/bids/{{bid_id}}/reject'),
        request('Create Agreement', 'POST', '/freelance/{{freelance_id}}/agreement', {
          body: jsonBody({
            terms: 'Work to be delivered in two milestones with review after each.',
            agreedAmount: 60000,
            currency: 'LKR',
          }),
        }),
        request('Get Agreement', 'GET', '/freelance/{{freelance_id}}/agreement'),
        request('Sign Agreement', 'PATCH', '/freelance/{{freelance_id}}/agreement/sign'),
        request('List Milestones', 'GET', '/freelance/{{freelance_id}}/milestones'),
        request('Create Milestone', 'POST', '/freelance/{{freelance_id}}/milestones', {
          body: jsonBody({
            title: 'Initial UI Delivery',
            description: 'First pass of the dashboard UI.',
            amount: 30000,
            dueDate: '2026-05-20',
            orderIndex: 1,
          }),
          events: [saveIdScript('milestone_id')],
        }),
        request('Submit Milestone', 'PATCH', '/milestones/{{milestone_id}}/submit', {
          body: jsonBody({ submissionNotes: 'Delivered the initial UI and chart views.' }),
        }),
        request('Approve Milestone', 'PATCH', '/milestones/{{milestone_id}}/approve'),
      ],
    },
    {
      name: 'Campaigns',
      item: [
        request('List Public Campaigns', 'GET', '/campaigns', {
          auth: 'noauth',
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '9' },
            { key: 'search', value: 'career' },
            { key: 'status', value: 'active' },
          ],
        }),
        request('List My Contributions', 'GET', '/campaigns/my-contributions'),
        request('Get Campaign Report', 'GET', '/campaigns/{{campaign_id}}/report', {
          query: [{ key: 'format', value: 'json' }],
        }),
        request('Get Campaign', 'GET', '/campaigns/{{campaign_id}}', { auth: 'noauth' }),
        request('Create Campaign', 'POST', '/campaigns', {
          body: jsonBody({
            title: 'Annual Career Fair 2026',
            description: 'Funding drive for our annual career fair and student engagement activities.',
            target_amount: 500000,
            deadline: '2026-06-30',
            status: 'draft',
            bank_details: {
              bank: 'Commercial Bank',
              account_name: 'NextStep Platform',
              account_no: '1234567890',
            },
          }),
          events: [saveIdScript('campaign_id')],
        }),
        request('Update Campaign', 'PUT', '/campaigns/{{campaign_id}}', {
          body: jsonBody({
            title: 'Updated Career Fair 2026 Campaign',
            status: 'active',
          }),
        }),
        request('Publish Campaign', 'PATCH', '/campaigns/{{campaign_id}}/publish'),
        request('Add Campaign Item', 'POST', '/campaigns/{{campaign_id}}/items', {
          body: jsonBody({
            name: 'Venue Hire',
            description: 'Main hall booking',
            unit_price: 200000,
            quantity: 1,
            order_index: 0,
          }),
        }),
        request('Contribute To Campaign', 'POST', '/campaigns/{{campaign_id}}/contribute', {
          body: jsonBody({
            selected_items: [
              {
                item_id: '00000000-0000-0000-0000-000000000201',
                quantity: 1,
              },
            ],
            notes: 'Happy to support this initiative.',
            transaction_ref: 'TXN-2026-ABC123',
          }),
          events: [saveIdScript('contribution_id')],
        }),
        request('Verify Contribution', 'PATCH', '/contributions/{{contribution_id}}/verify'),
        request('List Admin Campaigns', 'GET', '/admin/campaigns'),
        request('List Campaign Contributions', 'GET', '/admin/campaigns/{{campaign_id}}/contributions'),
        request('Get Admin Campaign', 'GET', '/admin/campaigns/{{campaign_id}}'),
      ],
    },
    {
      name: 'Notices',
      item: [
        request('Get Notice Feed', 'GET', '/notices'),
        request('Mark Notice As Read', 'POST', '/notices/{{notice_id}}/read'),
        request('Create Notice', 'POST', '/notices', {
          body: jsonBody({
            title: 'Platform Maintenance',
            content: 'The platform will be unavailable for scheduled maintenance.',
            target_roles: ['student', 'company'],
            priority: 'high',
            expires_at: '2026-05-20T00:00:00.000Z',
          }),
          events: [saveIdScript('notice_id')],
        }),
        request('Update Notice', 'PUT', '/notices/{{notice_id}}', {
          body: jsonBody({
            title: 'Updated Maintenance Notice',
            priority: 'medium',
          }),
        }),
        request('Delete Notice', 'DELETE', '/notices/{{notice_id}}'),
        request('Publish Notice', 'PATCH', '/notices/{{notice_id}}/publish', {
          body: jsonBody({ scheduled_at: null }),
        }),
        request('Get Notice Analytics', 'GET', '/admin/notices/analytics'),
        request('Get Notice By ID', 'GET', '/admin/notices/{{notice_id}}'),
        request('Get Admin Notices', 'GET', '/admin/notices'),
      ],
    },
    {
      name: 'Complaints',
      item: [
        request('Get All Complaints (Admin)', 'GET', '/complaints/admin/list', {
          query: [
            { key: 'status', value: 'open' },
            { key: 'priority', value: 'high' },
          ],
        }),
        request('Submit Complaint', 'POST', '/complaints', {
          body: jsonBody({
            subject: 'Job application status not updating',
            description: 'My application has been pending for two weeks without any change.',
            category: 'technical',
            priority: 'medium',
          }),
          events: [
            saveIdScript('complaint_id'),
            {
              listen: 'test',
              script: {
                type: 'text/javascript',
                exec: [
                  'if (pm.response.code >= 200 && pm.response.code < 300) {',
                  '  const json = pm.response.json();',
                  '  if (json.data?.trackingId) pm.collectionVariables.set("complaint_tracking_id", json.data.trackingId);',
                  '}',
                ],
              },
            },
          ],
        }),
        request('Get My Complaints', 'GET', '/complaints'),
        request('Add Complaint Message', 'POST', '/complaints/{{complaint_id}}/messages', {
          body: jsonBody({
            message: 'Adding more detail to help the support team investigate.',
          }),
        }),
        request('Get Complaint Messages', 'GET', '/complaints/{{complaint_id}}/messages'),
        request('Update Complaint Status', 'PATCH', '/complaints/{{complaint_id}}/status', {
          body: jsonBody({ status: 'in_progress', notes: 'We are investigating this issue.' }),
        }),
        request('Assign Complaint', 'PATCH', '/complaints/{{complaint_id}}/assign', {
          body: jsonBody({ assigneeId: '{{user_id}}' }),
        }),
        request('Resolve Complaint', 'PATCH', '/complaints/{{complaint_id}}/resolve', {
          body: jsonBody({
            resolution: 'Issue investigated and resolved successfully.',
          }),
        }),
        request('Get Complaint By Tracking ID', 'GET', '/complaints/{{complaint_tracking_id}}'),
      ],
    },
    {
      name: 'Notifications',
      item: [
        request('List Notifications', 'GET', '/notifications', {
          query: [
            { key: 'page', value: '1' },
            { key: 'limit', value: '20' },
            { key: 'status', value: 'unread' },
          ],
        }),
        request('Mark All Notifications As Read', 'PATCH', '/notifications/read-all'),
        request('Mark Notification As Read', 'PATCH', '/notifications/{{notification_id}}/read'),
        request('Notification Stream', 'GET', '/notifications/stream', {
          auth: 'noauth',
          query: [{ key: 'token', value: '{{access_token}}' }],
        }),
      ],
    },
    {
      name: 'Payments',
      item: [
        request('Initiate Payment', 'POST', '/payments/initiate', {
          body: jsonBody({
            paymentId: '{{payment_id}}',
            gateway: 'stripe',
          }),
        }),
        request('Payment Webhook', 'POST', '/payments/webhook', {
          auth: 'noauth',
          body: jsonBody({
            gatewayTxnId: 'txn_123456',
            status: 'completed',
            gatewayResponse: { provider: 'stripe' },
          }),
        }),
        request('List Payments', 'GET', '/payments'),
      ],
    },
    {
      name: 'Analytics',
      item: [
        request('Admin Analytics', 'GET', '/admin/analytics'),
        request('Company Analytics', 'GET', '/company/analytics'),
        request('Student Analytics', 'GET', '/student/analytics'),
        request('Consultant Analytics', 'GET', '/consultant/analytics'),
      ],
    },
  ],
};

fs.writeFileSync(filePath, `${JSON.stringify(collection, null, 2)}\n`);
console.log(`Updated ${filePath}`);
