import { expect, test } from 'bun:test';
import { measure, read } from '../scripts/north-star.mjs';

const week = { from: '2026-12-21T00:00:00.000Z', to: '2026-12-28T00:00:00.000Z' };
test('the number of Ship becomes the North Star, and a week with none is not made up', () => {
  expect(read({ ...week, apps: 3 })).toEqual({ value: 3, baseline: 1, unit: 'apps', ...week });
  expect(read({ ...week, apps: 0 }).skipped).toBe('0 apps from people outside Flisk went online from 2026-12-21 to 2026-12-28');
  for (const bad of [null, {}, { ...week, apps: '3' }, { ...week, apps: -1 }, { apps: 3 }]) expect(read(bad).error).toBeString();
});
test('no answer is an error, and a Ship that does not count yet is not', async () => {
  expect(await measure(async () => new Response('', { status: 404 }))).toEqual({ skipped: 'Ship does not count yet' });
  expect((await measure(async () => new Response('', { status: 503 }))).error).toBe('Ship answered 503');
  expect((await measure(async () => { throw new Error('down'); })).error).toBeString();
  expect((await measure(async () => Response.json({ ...week, apps: 2 }))).value).toBe(2);
});
