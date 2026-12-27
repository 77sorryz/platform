// "citable: could not be checked" said nothing about the cause, so on 2026-12-27 nobody could tell a broken service from a page that
// refuses robots or from a visitor's limit (docs/adr/0003). A report must name the cause, and only a fault may count as one.
import { expect, test } from 'bun:test';
import { handle, type Env } from '../worker/index.ts';

const reported = async (preview: () => Promise<Response>) => {
  const rows: string[] = [], work: Promise<unknown>[] = [];
  const fine = { fetch: async () => Response.json({ score: 90, checks: [] }) };
  const env = { PUBLIC_ORIGIN: 'https://platform.flisk.si', CITABLE: fine, MAIL: fine, LINK_PREVIEW: { fetch: preview }, TRACES: { report: async (r: { kind: string; why: string }) => { rows.push(`${r.kind} ${r.why}`); return { ok: true }; } } } as unknown as Env;
  const site = (async () => new Response('<title>Shop</title>', { headers: { 'content-type': 'text/html' } })) as unknown as typeof fetch;
  const res = await handle(new Request('https://platform.flisk.si/api/check?site=shop.com'), env, { waitUntil: (p) => { work.push(p); } }, { fetch: site });
  const text = await res.text();
  await work[0];
  await Promise.all(work);
  expect(text).toContain('Link Preview could not check this right now.');
  return rows;
};
const page = (status: number, error: string) => async () => Response.json({ status, error, score: 0, checks: [] });

test('a page that turns the checker away is not our fault', async () => {
  expect(await reported(page(403, 'the page answered HTTP 403'))).toEqual([]);
  expect(await reported(page(200, 'the address is not an HTML page'))).toEqual([]);
});

test("a visitor's used-up limit is a limit, not an error", async () => {
  expect(await reported(async () => Response.json({ error: 'Too many checks from your address.' }, { status: 429 }))).toEqual(['capped preview: one visitor used up its limit']);
});

test('a fault is reported with its cause', async () => {
  expect(await reported(page(522, 'the page answered HTTP 522'))).toEqual(['unexpected preview: could not be checked, the page answered 522']);
  expect(await reported(page(0, 'no answer within 10 seconds'))).toEqual(['unexpected preview: could not be checked, the page gave no answer']);
  expect(await reported(async () => Response.json({ error: 'busy' }, { status: 503 }))).toEqual(['unexpected preview: could not be checked, it answered 503']);
  expect(await reported(async () => { throw new DOMException('late', 'TimeoutError'); })).toEqual(['unexpected preview: could not be checked, no answer in 25 seconds']);
  expect(await reported(async () => { throw new Error('down'); })).toEqual(['unexpected preview: could not be checked, no usable answer']);
});
