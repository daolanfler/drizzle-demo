import { test, expect } from '@playwright/test';

test('create a todo and see it listed with user and priority', async ({ page }) => {
  // Go to homepage
  await page.goto('/');

  // Wait for users to load in the select (ensure second option is present)
  const userSelect = page.getByTestId('user-select');
  await expect(userSelect.locator('option').nth(1)).toBeAttached();

  const title = `E2E Todo ${Date.now()}`;

  await page.getByTestId('title-input').fill(title);
  await page.getByTestId('priority-select').selectOption({ label: 'High' });

  // Select the first real user by label (option index 1)
  const firstUserLabel = await userSelect.locator('option').nth(1).textContent();
  await userSelect.selectOption({ label: firstUserLabel ?? '' });

  await page.getByTestId('create-button').click();

  // New todo should appear in the list with correct title and P2
  const item = page.getByRole('listitem').filter({ hasText: title });
  await expect(item).toBeVisible();
  await expect(item).toContainText('P2');
});
