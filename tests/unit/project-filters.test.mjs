import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  filterCatalog,
  maxProjectQueryLength,
  normalizeProjectText,
  projectQuery,
  projectsHref,
  withProjectFilters,
} from '../../lib/project-filters.ts';

test('normalizes Vietnamese accents, đ and case for searching', () => {
  assert.equal(normalizeProjectText('  ĐO Phổ Quang Học  '), 'do pho quang hoc');
  assert.equal(normalizeProjectText('Đo phổ'.normalize('NFD')), 'do pho');
});

test('trims search terms and limits length before filtering', () => {
  assert.equal(projectQuery(), '');
  assert.equal(projectQuery('   nhiệt độ  '), 'nhiệt độ');
  assert.equal(projectQuery(' '.repeat(5) + 'x'.repeat(maxProjectQueryLength + 1)), 'x'.repeat(maxProjectQueryLength));
});

test('preserves tag and query safely when carrying filters to another page', () => {
  const href = withProjectFilters('/projects/dashboard-nhiet-do', 'web', 'nhiệt & độ #1');
  const url = new URL(href, 'https://example.com');
  assert.equal(url.pathname, '/projects/dashboard-nhiet-do');
  assert.deepEqual([...url.searchParams], [['tag', 'web'], ['q', 'nhiệt & độ #1']]);
  assert.equal(url.hash, '');
  assert.equal(projectsHref(), '/projects');
  assert.equal(projectsHref('web'), '/projects?tag=web');
});

test('counts tags from query matches before applying the selected tag', () => {
  const items = [
    { title: 'Đo nhiệt độ', description: 'Mẫu số một', category: 'Vật lý', tags: ['web', 'data'] },
    { title: 'Dữ liệu nhiệt độ', description: 'Mẫu số hai', category: 'Vật lý', tags: ['data'] },
    { title: 'Portfolio', description: 'Mẫu HTML', category: 'Giao diện', tags: ['web', 'css'] },
  ];
  const labels = { web: 'Trang web', data: 'Dữ liệu', css: 'CSS' };
  const catalog = filterCatalog(items, 'web', 'nhiet do', labels);
  assert.deepEqual(catalog.results, [items[0]]);
  assert.equal(catalog.total, 2);
  assert.equal(catalog.tagCounts.web, 1);
  assert.equal(catalog.tagCounts.data, 2);
  assert.equal(catalog.tagCounts.css ?? 0, 0);
  assert.deepEqual(filterCatalog(items, '', 'trang web mẫu', labels).results, [items[0], items[2]]);
});
