import { expect, test } from '@playwright/test';

test('combines search with tag filter and restores filters from project detail page', async ({ page }) => {
  await page.goto('/projects');
  const filters = page.getByRole('navigation', { name: 'Filter projects by technology' });
  const dataTag = filters.getByRole('link', { name: 'Data & SQL', exact: true });
  await dataTag.click();
  await expect(dataTag).toHaveAttribute('aria-current', 'true');
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  await search.fill('retail');
  await search.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'retail' && url.searchParams.get('tag') === 'data');
  await expect(dataTag).toHaveAccessibleDescription('1 project');
  await expect(filters.getByRole('link', { name: 'Web', exact: true })).toHaveAccessibleDescription('0 projects');
  await expect(filters.getByRole('link', { name: 'All', exact: true })).toHaveAccessibleDescription('1 project');
  await expect(page.getByRole('link', { name: 'Clause Atlas', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Market Lens SQL', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Market Lens SQL', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/projects' && url.searchParams.get('tag') === 'data' && url.searchParams.get('q') === 'retail');
  await expect(search).toHaveValue('retail');
  await expect(dataTag).toHaveAttribute('aria-current', 'true');
});

test('navigates via skip link and resets filters with keyboard', async ({ page }) => {
  await page.goto('/projects?tag=data&q=retail');
  const main = page.getByRole('main');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main).toBeFocused();
  const reset = main.getByRole('link', { name: 'Clear filters' });
  await reset.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL((url) => url.pathname === '/projects' && url.search === '');
  await expect(main.getByRole('searchbox')).toBeFocused();
});

test('shows pending search feedback and preserves newly typed query when response arrives', async ({ page }) => {
  await page.goto('/projects');
  let releaseRequest!: () => void;
  const pendingRequest = new Promise<void>((resolve) => { releaseRequest = resolve; });
  await page.route((url) => url.pathname === '/projects' && url.searchParams.get('q') === 'retail', async (route) => {
    await pendingRequest;
    await route.continue();
  });

  const search = page.getByRole('searchbox', { name: 'Search projects' });
  const status = page.getByRole('status');
  try {
    await search.fill('retail');
    await search.press('Enter');
    await expect(status).toContainText('Updating projects');
    await search.fill('esp32');
  } finally {
    releaseRequest();
  }
  await expect(page.getByRole('link', { name: 'Market Lens SQL', exact: true })).toBeVisible();
  await expect(status).toContainText('1 project');
  await expect(search).toHaveValue('esp32');
});

test('unknown slug returns HTTP 404 with link back to catalog', async ({ page }) => {
  const response = await page.goto('/projects/unknown-slug-test');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'View Projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('loads filtered catalog from URL and submits search form', async ({ page }) => {
    const response = await page.goto('/projects?tag=web&q=clause');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('link', { name: 'Clause Atlas', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'TableTalk VI', exact: true })).toHaveCount(0);
    const search = page.getByRole('searchbox', { name: 'Search projects' });
    await search.fill('tabletalk');
    await search.press('Enter');
    await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'tabletalk' && url.searchParams.get('tag') === 'web');
    await expect(page.getByRole('link', { name: 'TableTalk VI', exact: true })).toBeVisible();
  });
});
