// The menu says what a service answered, and nothing else.
import { expect, test } from 'bun:test';
import { apps } from '../src/app-screens.ts';
import { keep, saidAbout, withSaid } from '../src/said.ts';

const live = apps.live([{ id: 'a', name: 'A' }], '/p/a', { label: 'Your project', placeholder: 'Choose a project' });
const line = (part: string, text: string | null, dot?: 'success' | 'warning' | 'error') => ({ part, about: '', text, dot });
const signalOf = (l: ReturnType<typeof withSaid>, part: string) => l.first?.[0]?.items.find((i) => i.to === apps.path('a', part))?.signal;

test('a state or a number is said in the menu, and a sentence is not', () => {
  const said = withSaid(live, 'a', [line('deploy', 'Online', 'success'), line('visitors', '1,204'), line('keys', 'No keys yet'), line('computers', null)]);
  expect([signalOf(said, 'deploy'), signalOf(said, 'visitors'), signalOf(said, 'keys'), signalOf(said, 'computers')]).toEqual([{ text: 'Online', tone: 'good' }, { text: '1,204', tone: 'quiet' }, undefined, undefined]);
  expect(said.alert).toBeUndefined();
});

test('a failed deploy is said before what the checks found', () => {
  const checks = line('checks', 'To fix: 2', 'warning');
  expect(withSaid(live, 'a', [checks]).alert?.to).toBe(apps.path('a', 'checks'));
  expect(withSaid(live, 'a', [line('deploy', 'Failed', 'error'), checks]).alert?.to).toBe(apps.path('a', 'deploy'));
});

test('nothing answered yet leaves the menu as it is', () => {
  expect(withSaid(live, 'a', undefined)).toBe(live);
});

test('asking again keeps the last answer, the menu has its own words, and a whole domain is not this app', () => {
  keep('a', [line('computers', 'Running: 1', 'success')]);
  keep('a', [line('computers', null)]);
  expect(saidAbout('a')?.[0]?.text).toBe('Running: 1');
  expect(signalOf(withSaid(live, 'a', [{ ...line('keys', 'Keys: 2'), menu: '62% left', trend: [1, 2] }]), 'keys')).toEqual({ text: '62% left', tone: 'quiet', trend: [1, 2] });
  expect(signalOf(withSaid(live, 'a', [{ ...line('visitors', '12,000'), isWider: true }]), 'visitors')).toBeUndefined();
});
