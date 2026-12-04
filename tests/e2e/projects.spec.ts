import { expect, test } from '@playwright/test';

test('kết hợp tìm kiếm không dấu với tag và quay về đúng bộ lọc từ trang chi tiết', async ({ page }) => {
  await page.goto('/projects');
  const filters = page.getByRole('navigation', { name: 'Lọc dự án theo công nghệ' });
  const dataTag = filters.getByRole('link', { name: 'Dữ liệu & SQL', exact: true });
  await dataTag.click();
  await expect(dataTag).toHaveAttribute('aria-current', 'true');
  const search = page.getByRole('searchbox', { name: 'Tìm dự án' });
  await search.fill('ban le');
  await search.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'ban le' && url.searchParams.get('tag') === 'data');
  await expect(dataTag).toHaveAccessibleDescription('1 dự án');
  await expect(filters.getByRole('link', { name: 'Web', exact: true })).toHaveAccessibleDescription('0 dự án');
  await expect(filters.getByRole('link', { name: 'Tất cả', exact: true })).toHaveAccessibleDescription('1 dự án');
  await expect(page.getByRole('link', { name: 'Clause Atlas', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Market Lens SQL', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Market Lens SQL', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Quay lại danh sách' }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/projects' && url.searchParams.get('tag') === 'data' && url.searchParams.get('q') === 'ban le');
  await expect(search).toHaveValue('ban le');
  await expect(dataTag).toHaveAttribute('aria-current', 'true');
});

test('có thể vào nội dung chính và đặt lại bộ lọc bằng bàn phím', async ({ page }) => {
  await page.goto('/projects?tag=data&q=ban+le');
  const main = page.getByRole('main');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Đến nội dung chính' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main).toBeFocused();
  const reset = main.getByRole('link', { name: 'Xóa bộ lọc' });
  await reset.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL((url) => url.pathname === '/projects' && url.search === '');
  await expect(main.getByRole('searchbox')).toBeFocused();
});

test('thông báo tìm kiếm chậm và giữ nội dung mới gõ khi kết quả về', async ({ page }) => {
  await page.goto('/projects');
  let releaseRequest!: () => void;
  const pendingRequest = new Promise<void>((resolve) => { releaseRequest = resolve; });
  await page.route((url) => url.pathname === '/projects' && url.searchParams.get('q') === 'ban le', async (route) => {
    await pendingRequest;
    await route.continue();
  });

  const search = page.getByRole('searchbox', { name: 'Tìm dự án' });
  const status = page.getByRole('status');
  try {
    await search.fill('ban le');
    await search.press('Enter');
    await expect(status).toContainText('Đang cập nhật danh sách');
    await search.fill('esp32');
  } finally {
    releaseRequest();
  }
  await expect(page.getByRole('link', { name: 'Market Lens SQL', exact: true })).toBeVisible();
  await expect(status).toContainText('1 dự án');
  await expect(search).toHaveValue('esp32');
});

test('slug không tồn tại trả HTTP 404 và có đường về danh mục', async ({ page }) => {
  const response = await page.goto('/projects/slug-khong-ton-tai');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Xem dự án' }).click();
  await expect(page).toHaveURL(/\/projects$/);
});

test.describe('khi trình duyệt tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('danh mục tải từ URL và gửi biểu mẫu tìm kiếm được', async ({ page }) => {
    const response = await page.goto('/projects?tag=web&q=clause');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('link', { name: 'Clause Atlas', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'TableTalk VI', exact: true })).toHaveCount(0);
    const search = page.getByRole('searchbox', { name: 'Tìm dự án' });
    await search.fill('tabletalk');
    await search.press('Enter');
    await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'tabletalk' && url.searchParams.get('tag') === 'web');
    await expect(page.getByRole('link', { name: 'TableTalk VI', exact: true })).toBeVisible();
  });
});
