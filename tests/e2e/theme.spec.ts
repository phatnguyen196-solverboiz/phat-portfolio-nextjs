import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'dark' });

test('persists light theme on reload and syncs across tabs', async ({ page, context }) => {
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveCSS('color-scheme', 'dark');
  const otherTab = await context.newPage();
  await otherTab.goto('/about');
  const otherRoot = otherTab.locator('html');
  await expect(otherRoot).toHaveCSS('color-scheme', 'dark');

  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(root).toHaveCSS('color-scheme', 'light');
  await expect(otherRoot).toHaveCSS('color-scheme', 'light');
  await page.reload();
  await expect(root).toHaveCSS('color-scheme', 'light');

  await otherTab.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(otherRoot).toHaveCSS('color-scheme', 'dark');
  await expect(root).toHaveCSS('color-scheme', 'dark');
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('applies system dark preference and hides theme toggle button', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await expect(page.getByRole('button', { name: /switch to (light|dark) mode/i, includeHidden: true })).toBeHidden();
  });
});
