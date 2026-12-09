import { expect, test } from '@playwright/test';
import { mockNotifications, mockQuizEndpoints } from './helpers/mockApi';
import { seedStudentSession } from './helpers/session';

test('student can complete a quiz attempt', async ({ page }) => {
  await seedStudentSession(page);
  await mockNotifications(page);
  await mockQuizEndpoints(page);

  await page.goto('/student/quiz/quiz-1?applicationId=application-1');

  await expect(page.getByRole('heading', { name: 'Frontend Quick Quiz' })).toBeVisible();
  await page.getByRole('button', { name: 'Start Quiz' }).click();

  await expect(page.getByText('Question 1 of 2')).toBeVisible();
  await page.getByLabel(/A\. TypeScript/).check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByLabel('True').check();
  await page.getByRole('button', { name: 'Submit Quiz' }).click();

  await expect(page.getByRole('heading', { name: 'Congratulations!' })).toBeVisible();
  await expect(page.getByText('100.0%')).toBeVisible();
  await expect(page.getByText('Back to Applications')).toBeVisible();
});
