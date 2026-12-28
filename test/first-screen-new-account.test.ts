import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

test('a new account with no project sees the ways to begin, not only an empty box', () => {
  const home = readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8');
  expect(home).toContain('{startNew()}</VStack>');
});
