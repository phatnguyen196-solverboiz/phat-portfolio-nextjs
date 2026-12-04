import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'dark' });

test('giao diện sáng được giữ khi tải lại và đồng bộ giữa các tab', async ({ page, context }) => {
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveCSS('color-scheme', 'dark');
  const otherTab = await context.newPage();
  await otherTab.goto('/about');
  const otherRoot = otherTab.locator('html');
  await expect(otherRoot).toHaveCSS('color-scheme', 'dark');

  await page.getByRole('button', { name: 'Chuyển sang giao diện sáng' }).click();
  await expect(root).toHaveCSS('color-scheme', 'light');
  await expect(otherRoot).toHaveCSS('color-scheme', 'light');
  await page.reload();
  await expect(root).toHaveCSS('color-scheme', 'light');

  await otherTab.getByRole('button', { name: 'Chuyển sang giao diện tối' }).click();
  await expect(otherRoot).toHaveCSS('color-scheme', 'dark');
  await expect(root).toHaveCSS('color-scheme', 'dark');
});

test.describe('khi trình duyệt tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('áp dụng chế độ tối của hệ điều hành và ẩn nút đổi giao diện', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await expect(page.getByRole('button', { name: /chuyển sang giao diện/i, includeHidden: true })).toBeHidden();
  });
});
