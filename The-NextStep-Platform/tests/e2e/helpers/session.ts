import type { Page } from '@playwright/test';

export const seedStudentSession = async (page: Page) => {
  await page.context().addCookies([
    {
      name: 'nextstep_auth',
      value: '1',
      url: 'http://127.0.0.1:3000',
    },
    {
      name: 'nextstep_role',
      value: 'student',
      url: 'http://127.0.0.1:3000',
    },
  ]);

  await page.addInitScript(() => {
    window.localStorage.setItem(
      'nextstep-auth',
      JSON.stringify({
        state: {
          user: {
            id: 'student-1',
            email: 'student@example.com',
            name: 'Student User',
            role: 'student',
            isEmailVerified: true,
          },
          isAuthenticated: true,
        },
        version: 0,
      })
    );
  });
};
