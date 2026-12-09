import { expect, test } from '@playwright/test';
import { mockJobsListing } from './helpers/mockApi';

test.describe('Authentication', () => {
  test('registers a new student user', async ({ page }) => {
    await page.route('**/api/auth/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (!pathname.endsWith('/auth/register')) {
        await route.fallback();
        return;
      }
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({
          status: 204,
          headers: {
            'access-control-allow-origin': 'http://127.0.0.1:3000',
            'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
            'access-control-allow-headers': 'Content-Type, Authorization',
            'access-control-allow-credentials': 'true',
          },
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': 'http://127.0.0.1:3000',
          'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
          'access-control-allow-headers': 'Content-Type, Authorization',
          'access-control-allow-credentials': 'true',
        },
        body: JSON.stringify({
          success: true,
          message: 'Registration successful. Verify your email next.',
          data: {
            id: 'student-1',
            email: 'student@example.com',
            role: 'student',
            status: 'pending_verification',
            emailVerified: false,
            createdAt: '2026-04-24T08:00:00.000Z',
            profile: {
              id: 'profile-1',
              userId: 'student-1',
              firstName: 'Test',
              lastName: 'Student',
            },
          },
        }),
      });
    });

    await page.goto('/register');

    await page.getByText('Student', { exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Email Address').fill('student@example.com');
    await page.getByLabel('Password', { exact: true }).fill('Passw0rd!');
    await page.getByLabel('Confirm Password').fill('Passw0rd!');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('First Name').fill('Test');
    await page.getByLabel('Last Name').fill('Student');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL(/\/verify-email\?email=student%40example\.com/);
    await expect(page.getByRole('heading', { name: 'Verify Your Email' })).toBeVisible();
    await expect(page.getByLabel('Email Address')).toHaveValue('student@example.com');
  });

  test('logs in and redirects to requested jobs page', async ({ page }) => {
    await mockJobsListing(page);

    await page.route('**/api/auth/**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (!pathname.endsWith('/auth/login')) {
        await route.fallback();
        return;
      }
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({
          status: 204,
          headers: {
            'access-control-allow-origin': 'http://127.0.0.1:3000',
            'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
            'access-control-allow-headers': 'Content-Type, Authorization',
            'access-control-allow-credentials': 'true',
          },
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': 'http://127.0.0.1:3000',
          'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
          'access-control-allow-headers': 'Content-Type, Authorization',
          'access-control-allow-credentials': 'true',
        },
        body: JSON.stringify({
          success: true,
          message: 'Login successful',
          data: {
            accessToken: 'fake-access-token',
            user: {
              id: 'student-1',
              email: 'student@example.com',
              role: 'student',
              status: 'active',
              emailVerified: true,
              createdAt: '2026-04-24T08:00:00.000Z',
              profile: {
                id: 'profile-1',
                userId: 'student-1',
                firstName: 'Test',
                lastName: 'Student',
              },
            },
          },
        }),
      });
    });

    await page.goto('/login?from=/jobs');
    await page.getByLabel('Email Address').fill('student@example.com');
    await page.getByLabel('Password').fill('Passw0rd!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL('/jobs');
    await expect(page.getByRole('heading', { name: 'Find Your Next Opportunity' })).toBeVisible();
    await expect(page.getByText('Frontend Engineer Intern')).toBeVisible();
  });
});
