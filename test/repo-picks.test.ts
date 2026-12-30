// A signed-in person presses their repository instead of typing it, and adds GEL with a filled-in file (docs/adr/0027).
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { GEL_WORKFLOW } from '../src/places.ts';
import { readWires } from '../src/services.ts';

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the box for a repository lists the repositories under it, and a box for a website does not', () => {
  expect(read('src/TargetInput.tsx')).toMatch(/if \(want === 'site'\) return box;[\s\S]*<RepoPicks /);
});

test('the page may ask GitHub for the list, and the privacy page says so', () => {
  expect(read('public/_headers')).toMatch(/connect-src [^;]*https:\/\/api\.github\.com/);
  expect(read('PRIVACY.md')).toContain('api.github.com');
});

test('a repository without GEL gets the file filled in on GitHub', () => {
  const wires = readWires({ site: '', repo: 'octo/shop', ship: undefined, results: { gel: { state: 'ok', found: false }, place: { state: 'ok', branch: 'dev' } } } as never);
  const href = JSON.stringify(wires.find((w) => w.id === 'gel'));
  expect(href).toContain('https://github.com/octo/shop/new/dev?filename=.github%2Fworkflows%2Fgel.yml');
  expect(GEL_WORKFLOW).toContain('uses: flisk-sh/gel/.github/workflows/gel.yml@v1');
});
