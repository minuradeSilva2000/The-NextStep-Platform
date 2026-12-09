import { expect, test } from '@playwright/test';
import { mockExamEndpoints, mockNotifications } from './helpers/mockApi';
import { seedStudentSession } from './helpers/session';

test('student can start and submit an exam', async ({ page }) => {
  await seedStudentSession(page);
  await mockNotifications(page);
  await mockExamEndpoints(page);

  await page.goto('/student/exam/exam-1?application_id=application-1');

  await expect(page.getByRole('heading', { name: 'Frontend Screening Exam' })).toBeVisible();
  await page.getByRole('button', { name: 'Start Exam' }).click();

  await expect(page.getByText('Question 1 of 2')).toBeVisible();
  await page.getByLabel('useState').check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page
    .getByPlaceholder('Type your answer here...')
    .fill('Semantic HTML uses meaningful elements that describe page content.');
  await page.getByRole('button', { name: 'Submit Exam' }).click();

  await expect(page.getByRole('heading', { name: 'Exam Submitted!' })).toBeVisible();
  await expect(page.getByText('Your exam has been submitted successfully.')).toBeVisible();
});
