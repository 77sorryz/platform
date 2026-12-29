// The old address goes on working after the move to one address for one kind of page (flisk-sh/.github docs/adr/0019).
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { PAGES } from '../scripts/pages.ts';

test('/connect goes to /developers, which is a page', () => {
  expect(PAGES).toContain('/developers');
  expect(PAGES).not.toContain('/connect');
  expect(readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')).toContain('\n/connect /developers 301\n');
});
