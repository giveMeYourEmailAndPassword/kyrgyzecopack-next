import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyticsPoints, localDate, metricValue, selectPeriod } from './analytics-period';

test('presets use inclusive Bishkek days across UTC midnight and leap day', () => {
  const before = localDate(new Date('2024-02-29T17:59:59Z'));
  const today = localDate(new Date('2024-02-29T18:00:00Z'));
  assert.equal(before, '2024-02-29');
  assert.equal(today, '2024-03-01');
  for (const [preset, from, to] of [
    ['today', '2024-03-01', '2024-03-01'],
    ['yesterday', '2024-02-29', '2024-02-29'],
    ['7', '2024-02-24', '2024-03-01'],
    ['30', '2024-02-01', '2024-03-01'],
    ['90', '2023-12-03', '2024-03-01'],
  ]) assert.deepEqual(selectPeriod({ period: preset }, today).period, { from, to });
});

test('single-day and inclusive ranges reject invalid, future, reversed, or repeated dates', () => {
  const today = '2026-12-09';
  assert.deepEqual(selectPeriod({ from: '2024-02-29', to: '' }, today).period,
    { from: '2024-02-29', to: '2024-02-29' });
  assert.deepEqual(selectPeriod({ from: '2024-02-29', to: '2024-03-02' }, today).period,
    { from: '2024-02-29', to: '2024-03-02' });
  for (const params of [
    { from: '2024-02-30' }, { from: '0000-02-01' }, { from: '2026-12-10' },
    { from: '2024-02-29', to: '2024-02-28' }, { to: '2024-02-28' }, { from: ['2024-02-29', '2024-03-01'] },
  ]) assert.equal(selectPeriod(params, today).invalid, true);
});

test('hourly buckets distinguish unavailable, partial, measured zero, and future hours', () => {
  const date = '2026-12-09';
  const points = analyticsPoints({ from: date, to: date }, new Date('2026-12-08T19:15:00Z'),
    new Date('2026-12-08T21:45:00Z'), [{ bucket: `${date}T01:00`, views: 3, clicks: 5, converted: 2 }]);
  assert.equal(points.length, 24);
  assert.deepEqual(points.slice(0, 5).map(p => [p.label, p.coverage, p.metrics]), [
    ['00:00–01:00', 'unavailable', null],
    ['01:00–02:00', 'partial', { views: 3, clicks: 5, converted: 2 }],
    ['02:00–03:00', 'available', { views: 0, clicks: 0, converted: 0 }],
    ['03:00–04:00', 'partial', { views: 0, clicks: 0, converted: 0 }],
    ['04:00–05:00', 'future', null],
  ]);
  assert.equal(metricValue(points[1].metrics, 'conversion'), 2 / 3);
  assert.equal(metricValue(points[2].metrics, 'conversion'), null);
  assert.equal(metricValue(points[2].metrics, 'clicks'), 0);
  assert.equal(metricValue(points[0].metrics, 'clicks'), null);
});

test('unavailable history is kept separate from a rolling-cutoff day and full measured days', () => {
  const range = { from: '2024-02-23', to: '2024-03-01' };
  const until = new Date('2024-02-29T18:00:00Z');
  const missing = analyticsPoints(range, null, until, []);
  assert.equal(missing.length, 1);
  assert.equal(missing[0].metrics, null);
  const points = analyticsPoints(range, new Date('2024-02-28T20:00:00Z'), until, []);
  assert.deepEqual(points.map(p => [p.coverage, p.metrics?.views]),
    [['unavailable', undefined], ['partial', 0], ['future', undefined]]);
  const full = analyticsPoints({ from: '2024-02-29', to: '2024-03-01' },
    new Date('2024-02-28T18:00:00Z'), new Date('2024-03-01T18:00:00Z'), []);
  assert.deepEqual(full.map(p => [p.coverage, p.metrics?.views]), [['available', 0], ['available', 0]]);
});
