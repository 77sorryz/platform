// One press asks Connectors for a pull request, and passes on only what the screen shows (docs/adr/0029).
import { describe, expect, test } from 'bun:test';
import { pulls } from '../worker/service-screens.js';
import { practiceKind } from '../worker/practice-routes.js';
import { readWires } from '../src/services.ts';

const key = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
const pkcs8 = Buffer.from(await crypto.subtle.exportKey('pkcs8', key.privateKey)).toString('base64url');

function connectors(answer, status = 200) {
  const asked = [];
  const env = {
    FS1_KEY_202612271500: pkcs8,
    CONNECTORS: { async fetch(req) { asked.push({ path: new URL(req.url).pathname, body: await req.json() }); return Response.json(answer, { status }); } },
  };
  return { asked, create: (body) => pulls(env, { login: 'alice', id: 42 }, Date.now()).create({ id: '', site: null, body }) };
}

describe('the pull request', () => {
  test('GEL sends the repository only', async () => {
    const c = connectors({ url: 'https://github.com/alice/shop/pull/1', path: 'x' });
    expect(await c.create({ add: 'gel', repo: 'alice/shop' })).toEqual({ url: 'https://github.com/alice/shop/pull/1', isEarlier: false, isThere: false, isNotFound: false });
    expect(c.asked).toEqual([{ path: '/service/gel', body: { repo: 'alice/shop' } }]);
  });
  test('the tag names the domain that Analytics counts', async () => {
    const c = connectors({ found: false });
    expect((await c.create({ add: 'analytics', repo: 'alice/shop', site: 'www.shop.example.com' })).isNotFound).toBe(true);
    expect(c.asked[0]).toEqual({ path: '/service/analytics-tag', body: { repo: 'alice/shop', domain: 'shop.example.com' } });
  });
  test('an address that is not GitHub is not passed on', async () => {
    expect((await connectors({ url: 'https://evil.example/' }).create({ add: 'gel', repo: 'alice/shop' })).url).toBeNull();
  });
  test('a refusal keeps the way on', async () => {
    const install = 'https://github.com/apps/flisk-chat-projects/installations/new';
    await expect(connectors({ error: 'Choose it first.', install }, 403).create({ add: 'gel', repo: 'alice/shop' })).rejects.toMatchObject({ status: 403, needs: install });
  });
  test.each([{}, { add: 'gel', repo: 'no' }, { add: 'other', repo: 'alice/shop' }])('refuses %j', async (body) => {
    const c = connectors({});
    await expect(c.create(body)).rejects.toMatchObject({ status: 400 });
    expect(c.asked).toEqual([]);
  });
  test('is not asked for in practice', () => expect(practiceKind('POST', '/api/pulls')).toBe('refused'));
});

test('a saved project presses Add GEL here, and a visitor still gets the filled-in file', () => {
  const gel = (isSaved) => readWires({ isSaved, repo: 'alice/shop', results: { gel: { check: 'gel', state: 'ok', found: false } } }).find((s) => s.id === 'gel').wire.action;
  expect(gel(true)).toEqual({ label: 'Add GEL', opens: 'gel' });
  expect(gel(false).href).toStartWith('https://github.com/alice/shop/new/main');
});
