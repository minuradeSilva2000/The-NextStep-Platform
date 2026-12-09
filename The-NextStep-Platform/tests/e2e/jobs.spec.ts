import { expect, test } from '@playwright/test';
import { mockJobsListing } from './helpers/mockApi';

test('filters jobs by search text and job type', async ({ page }) => {
  await mockJobsListing(page);

  await page.goto('/jobs');
  await expect(page.getByText('Frontend Engineer Intern')).toBeVisible();
  await expect(page.getByText('Backend Engineer')).toBeVisible();

  await page.getByPlaceholder('Search job titles, companies...').fill('frontend');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('Frontend Engineer Intern')).toBeVisible();
  await expect(page.getByText('Backend Engineer')).not.toBeVisible();

  await page.getByRole('button', { name: 'Filters' }).click();
  await page.locator('select').first().selectOption('internship');

  await expect(page.getByText('Frontend Engineer Intern')).toBeVisible();
  await expect(page.getByText('Showing')).toContainText('of 1 jobs');
});
