// README Score looks only at public repositories. For any other it answers 404, and that is an answer, not a fault of ours.
import { expect, test } from 'bun:test';
import { checkReadme } from '../worker/check.js';
import { readWires } from '../src/services.ts';

const answering = (status: number, body: unknown) => ({ README: { fetch: async () => Response.json(body, { status }) } });

test('a repository that is private or not there is told to the person as that', async () => {
  const result = await checkReadme('acme/secret', answering(404, { error: 'acme/secret is not a public GitHub repository.' }), null);
  expect(result).toEqual({ check: 'readme', state: 'ok', none: true });
  const wire = readWires({ repo: 'acme/secret', results: { readme: result } }).find((s) => s.id === 'readme')!.wire;
  expect(wire.text).toBe('The repository is private or not there');
  expect(wire.state).toBe('ready');
});

test('any other 404 is still a fault', async () => {
  expect(await checkReadme('acme/shop', answering(404, { error: 'Not found.' }), null)).toMatchObject({ state: 'unknown', why: 'it answered 404' });
});
