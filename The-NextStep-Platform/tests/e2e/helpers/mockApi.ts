import type { Page, Route } from '@playwright/test';

type JsonBody = Record<string, unknown>;

const corsHeaders = {
  'access-control-allow-origin': 'http://127.0.0.1:3000',
  'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': 'Content-Type, Authorization',
  'access-control-allow-credentials': 'true',
};

const json = (route: Route, body: JsonBody, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    headers: corsHeaders,
    body: JSON.stringify(body),
  });

const handleOptions = (route: Route) =>
  route.fulfill({
    status: 204,
    headers: corsHeaders,
  });

export const mockNotifications = async (page: Page) => {
  await page.route('**/api/notifications?*', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    await json(route, {
      success: true,
      message: 'Notifications loaded',
      data: {
        data: [],
        unread_count: 0,
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        },
      },
    });
  });
};

export const mockJobsListing = async (page: Page) => {
  await page.route('**/api/jobs**', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    const url = new URL(route.request().url());
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const jobType = url.searchParams.get('job_type') || '';

    const jobs = [
      {
        id: 'job-1',
        company_id: 'company-1',
        title: 'Frontend Engineer Intern',
        description: 'Build product UI with React and TypeScript.',
        job_type: 'internship',
        location: 'Colombo',
        experience_level: 'entry',
        currency: 'USD',
        positions_available: 2,
        status: 'active',
        has_quiz: true,
        has_mock_exam: true,
        views_count: 22,
        created_at: '2026-04-20T10:00:00.000Z',
        updated_at: '2026-04-20T10:00:00.000Z',
        company_name: 'NextStep Labs',
        is_verified: true,
        skills_required: ['React', 'TypeScript', 'CSS'],
      },
      {
        id: 'job-2',
        company_id: 'company-2',
        title: 'Backend Engineer',
        description: 'Work on APIs and platform reliability.',
        job_type: 'full-time',
        location: 'Kandy',
        experience_level: 'mid',
        currency: 'USD',
        positions_available: 1,
        status: 'active',
        has_quiz: false,
        has_mock_exam: false,
        views_count: 14,
        created_at: '2026-04-18T10:00:00.000Z',
        updated_at: '2026-04-18T10:00:00.000Z',
        company_name: 'Orbit Systems',
        is_verified: true,
        skills_required: ['Node.js', 'SQL'],
      },
    ];

    const filtered = jobs.filter((job) => {
      const matchesSearch =
        !search ||
        job.title.toLowerCase().includes(search) ||
        (job.company_name || '').toLowerCase().includes(search);
      const matchesType = !jobType || job.job_type === jobType;
      return matchesSearch && matchesType;
    });

    await json(route, {
      success: true,
      message: 'Jobs loaded',
      data: {
        data: filtered,
        meta: {
          total: filtered.length,
          page: 1,
          limit: 12,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
    });
  });
};

export const mockExamEndpoints = async (page: Page) => {
  await page.route('**/api/exam/**', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }

    const { pathname } = new URL(route.request().url());

    if (pathname.endsWith('/exam/exam-1')) {
      await json(route, {
        data: {
          id: 'exam-1',
          job_id: 'job-1',
          title: 'Frontend Screening Exam',
          description: 'Show your fundamentals before the interview.',
          instructions: 'Answer every question before submitting.',
          duration_minutes: 30,
          total_marks: 15,
          passing_marks: 8,
          anti_cheat_enabled: false,
          full_screen_required: false,
          tab_switch_limit: 3,
          is_active: true,
          created_at: '2026-04-20T10:00:00.000Z',
          updated_at: '2026-04-20T10:00:00.000Z',
          questions: [
            {
              id: 'exam-q1',
              exam_id: 'exam-1',
              question_text: 'Which hook is used for local state in React?',
              question_type: 'mcq',
              marks: 5,
              order_index: 1,
              options: [{ text: 'useState' }, { text: 'useRoute' }, { text: 'useServer' }],
            },
            {
              id: 'exam-q2',
              exam_id: 'exam-1',
              question_text: 'Briefly explain semantic HTML.',
              question_type: 'short_answer',
              marks: 10,
              order_index: 2,
            },
          ],
        },
      });
      return;
    }

    if (pathname.endsWith('/exam/exam-1/attempt')) {
      await json(route, {
        data: {
          id: 'exam-attempt-1',
          exam_id: 'exam-1',
          student_id: 'student-1',
          application_id: 'application-1',
          started_at: '2026-04-24T08:00:00.000Z',
          is_shortlisted: false,
          tab_switches: 0,
          is_disqualified: false,
          created_at: '2026-04-24T08:00:00.000Z',
        },
      });
      return;
    }

    if (pathname.endsWith('/exam/attempt/exam-attempt-1/submit')) {
      await json(route, {
        data: {
          id: 'exam-attempt-1',
          exam_id: 'exam-1',
          student_id: 'student-1',
          application_id: 'application-1',
          started_at: '2026-04-24T08:00:00.000Z',
          submitted_at: '2026-04-24T08:20:00.000Z',
          score: 86.5,
          is_shortlisted: true,
          tab_switches: 0,
          is_disqualified: false,
          created_at: '2026-04-24T08:00:00.000Z',
        },
      });
      return;
    }

    await route.fallback();
  });
};

export const mockQuizEndpoints = async (page: Page) => {
  await page.route('**/api/quiz/quiz-1', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    await json(route, {
      success: true,
      message: 'Quiz loaded',
      data: {
        id: 'quiz-1',
        job_id: 'job-1',
        title: 'Frontend Quick Quiz',
        description: 'A short quiz before the live interview.',
        time_limit_minutes: 15,
        passing_score: 60,
        max_attempts: 3,
        is_active: true,
        created_at: '2026-04-20T10:00:00.000Z',
        updated_at: '2026-04-20T10:00:00.000Z',
        questions: [
          {
            id: 'quiz-q1',
            quiz_id: 'quiz-1',
            question_text: 'Which language powers Next.js components?',
            question_type: 'mcq',
            points: 1,
            order_index: 1,
            options: [{ text: 'TypeScript' }, { text: 'PHP' }],
          },
          {
            id: 'quiz-q2',
            quiz_id: 'quiz-1',
            question_text: 'React is a library. True or False?',
            question_type: 'true_false',
            points: 1,
            order_index: 2,
            options: [{ text: 'True' }, { text: 'False' }],
          },
        ],
      },
    });
  });

  await page.route('**/api/quiz/quiz-1/attempts', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    await json(route, {
      success: true,
      message: 'Attempts loaded',
      data: [],
    });
  });

  await page.route('**/api/quiz/quiz-1/attempt', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    await json(route, {
      success: true,
      message: 'Attempt started',
      data: {
        id: 'quiz-attempt-1',
        quiz_id: 'quiz-1',
        student_id: 'student-1',
        application_id: 'application-1',
        started_at: '2026-04-24T09:00:00.000Z',
        attempt_number: 1,
      },
    });
  });

  await page.route('**/api/quiz/attempt/quiz-attempt-1/submit', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await handleOptions(route);
      return;
    }
    await json(route, {
      success: true,
      message: 'Quiz submitted',
      data: {
        id: 'quiz-attempt-1',
        quiz_id: 'quiz-1',
        student_id: 'student-1',
        application_id: 'application-1',
        started_at: '2026-04-24T09:00:00.000Z',
        submitted_at: '2026-04-24T09:05:00.000Z',
        score: 100,
        total_points: 2,
        is_passed: true,
        attempt_number: 1,
      },
    });
  });
};
