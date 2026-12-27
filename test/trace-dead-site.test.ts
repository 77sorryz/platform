// On 2026-12-27 someone checked an address that does not open, and Flisk Traces got "citable: could not be checked" as if Citable were
// broken (docs/adr/0003). What is reported must be a fault of ours.
import { expect, test } from 'bun:test';
import { handle, type Env } from '../worker/index.ts';

const reported = async (siteAnswer: () => Promise<Response>, query: string, service: () => Promise<Response> = async () => Response.json({ error: 'the host name does not resolve' }, { status: 400 })) => {
  const rows: string[] = [], work: Promise<unknown>[] = [];
  const refuses = { fetch: service };
  const env = { PUBLIC_ORIGIN: 'https://platform.flisk.si', CITABLE: refuses, LINK_PREVIEW: refuses, MAIL: refuses, README: refuses, PINS: refuses, VERSIONS: refuses, RANKER: refuses, TRACES: { report: async (r: { why: string }) => { rows.push(r.why.replace(/:.*/, '')); return { ok: true }; } } } as unknown as Env;
  const res = await handle(new Request(`https://platform.flisk.si/api/check?${query}`), env, { waitUntil: (p) => { work.push(p); } }, { fetch: siteAnswer as unknown as typeof fetch });
  await res.text();
  await work[0];
  await Promise.all(work);
  return rows.sort();
};

test('a site that does not open is not reported as a fault of our services', async () => {
  expect(await reported(async () => new Response('', { status: 530 }), 'site=no-such-shop.com')).toEqual([]);
  expect(await reported(async () => { throw new Error('unreachable'); }, 'site=no-such-shop.com')).toEqual([]);
});

test('a site that opens and cannot be judged is reported, and so are the checks of a repository', async () => {
  expect(await reported(async () => new Response('', { status: 200 }), 'site=shop.com')).toEqual(['citable', 'mail', 'preview']);
  expect(await reported(async () => new Response('', { status: 530 }), 'site=no-such-shop.com&repo=jane/shop')).toEqual(['pins', 'readme', 'stars', 'versions']);
});

test('a service that is down is reported, also when the site does not open', async () => {
  const closed = async () => new Response('', { status: 403 });
  const all = ['citable', 'mail', 'preview'];
  expect(await reported(closed, 'site=shop.com', async () => { throw new Error('down'); })).toEqual(all);
  expect(await reported(closed, 'site=shop.com', async () => Response.json({ error: 'broken' }, { status: 500 }))).toEqual(all);
});
