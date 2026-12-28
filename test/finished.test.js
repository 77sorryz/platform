// What counts as finished (docs/gel.json, flisk-sh/gel docs/adr/0110) has to be a name that the page sends.
import { expect, test } from 'bun:test';
import gel from '../docs/gel.json';
import { STEPS } from '../src/steps.ts';

test('somebody is finished when their app is online, and the page sends that name', async () => {
  expect(gel.finished?.event).toEqual(['online']);
  for (const name of gel.finished.event) expect(STEPS).toContain(name);
  expect(await Bun.file(new URL('../src/useShip.ts', import.meta.url)).text()).toContain("count('online')");
});
