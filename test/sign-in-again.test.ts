import { afterEach, expect, test } from 'bun:test';
import { signInAgainUrl } from '../src/signInAgain.ts';

const before = globalThis.location;
afterEach(() => { Object.defineProperty(globalThis, 'location', { value: before, configurable: true, writable: true }); });

test('a press that needs a recent sign-in goes to GitHub as the same person, and comes back to this page', () => {
  Object.defineProperty(globalThis, 'location', { value: { pathname: '/app/keys', search: '?repo=ada/shop' }, configurable: true, writable: true });
  const query = (login?: string) => Object.fromEntries(new URL(signInAgainUrl(login), 'https://platform.flisk.si').searchParams);
  expect(query('ada')).toEqual({ next: '/app/keys?repo=ada/shop', again: '1', as: 'ada' });
  expect(query()).toEqual({ next: '/app/keys?repo=ada/shop', again: '1' });
});
