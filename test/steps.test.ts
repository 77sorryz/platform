// The six steps on the way to an app that is online, and the press on the starter page (docs/adr/0024).
import { afterAll, beforeEach, expect, test } from 'bun:test';
import { newRepoUrl, ownPageUrl, rememberPress, takePress } from '../src/starter.ts';
import { count, countSignIn, setPractice, STEPS } from '../src/steps.ts';

let sent: string[] = [];
const before = globalThis.window;
beforeEach(() => { sent = []; setPractice(true); setPractice(undefined); globalThis.window = { flisk: (e: string) => sent.push(e) } as never; });
afterAll(() => { globalThis.window = before; });
function store() {
  const all = new Map<string, string>();
  return { getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => { all.set(k, v); }, removeItem: (k: string) => { all.delete(k); } };
}

test('a step waits until it is known if this is practice, and nothing in practice is counted', () => {
  count('checked');
  expect(sent).toEqual([]);
  setPractice(false);
  expect(sent).toEqual(['checked']);
  setPractice(undefined);
  count('deploy-pressed');
  setPractice(true);
  count('online');
  setPractice(false);
  expect(sent).toEqual(['checked']);
});

test('a step from before the script of Analytics is there is counted when it is', () => {
  setPractice(false);
  const flisk = globalThis.window.flisk;
  delete globalThis.window.flisk;
  count('signed-in');
  globalThis.window.flisk = flisk;
  count('checked');
  expect(sent).toEqual(['signed-in', 'checked']);
});

test('a sign-in is counted once, and only in a tab that was signed out', () => {
  setPractice(false);
  const tab = store();
  countSignIn(true, tab);
  expect(sent).toEqual([]);
  for (const isSignedIn of [false, false, true, true]) countSignIn(isSignedIn, tab);
  expect(sent).toEqual(['signed-in']);
  const refuses = () => { throw new Error('SecurityError'); };
  expect(() => countSignIn(false, { getItem: refuses, setItem: refuses, removeItem: refuses })).not.toThrow();
});

test('the names are ones that Analytics accepts, and say nothing about a person', () => {
  for (const s of STEPS) expect(s).toMatch(/^[a-z0-9._-]{1,40}$/);
});

test('a press on the starter page lasts 15 minutes and is used once', () => {
  const tab = store();
  expect(takePress(tab)).toBe(false);
  rememberPress(tab, 1000);
  expect(takePress(tab, 2000)).toBe(true);
  expect(takePress(tab, 2000)).toBe(false);
  rememberPress(tab, 1000);
  expect(takePress(tab, 1000 + 15 * 60_000)).toBe(false);
});

test("GitHub's forms for a page of your own are filled in, and short enough for an address", () => {
  const url = new URL(ownPageUrl('ada'));
  expect(url.pathname).toBe('/ada/my-page/new/main');
  expect(url.searchParams.get('filename')).toBe('index.html');
  expect(url.searchParams.get('value')).toStartWith('<!doctype html>');
  expect(url.searchParams.get('value')).not.toContain('gel:');
  expect(url.href.length).toBeLessThan(6000);
  expect(new URL(newRepoUrl).searchParams.get('name')).toBe('my-page');
});
