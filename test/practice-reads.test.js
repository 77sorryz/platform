// The desk may not read a whole table for one call: every Durable Object of the account shares 5 million rows read a day, and past that none
// of them answers (flisk-sh/gel ADR 0019). SQLite says for each question how it would answer it, so the plans are what is tested.
import { Database } from 'bun:sqlite';
import { expect, test } from 'bun:test';
import { LIMITS, PracticeDesk } from '../worker/practice.js';

const NOW = 1_800_000_000_000;
function watchedDesk() {
  const db = new Database(':memory:'), walks = new Set(), asked = new Set();
  const exec = (q, ...values) => {
    if (/^(SELECT|UPDATE|DELETE)/.test(q)) {
      asked.add(q);
      for (const { detail } of db.query(`EXPLAIN QUERY PLAN ${q}`).all(...values)) if (detail.startsWith('SCAN')) walks.add(`${detail}: ${q}`);
    }
    const rows = db.query(q).all(...values);
    return { toArray: () => rows };
  };
  const desk = new PracticeDesk({ storage: { sql: { exec } } });
  const ask = async (body, now = NOW) => (await desk.fetch(new Request('https://desk/', { method: 'POST', body: JSON.stringify({ now, ...body }) }))).json();
  return { db, ask, walks, asked };
}

test('no call to the desk walks through a whole table', async () => {
  const { ask, walks, asked } = watchedDesk();
  await ask({ op: 'token', jti: 'a', exp: NOW / 1000 + 60 });
  await ask({ op: 'start', person: 7, id: 'practice-000000000001' });
  await ask({ op: 'start', person: null, id: 'practice-000000000002' });
  await ask({ op: 'person', person: 7 });
  await ask({ op: 'give back', person: 7, id: 'practice-000000000001' });
  await ask({ op: 'forget', id: 'practice-000000000002' });
  await ask({ op: 'forget', person: 7 });
  expect(asked.size).toBeGreaterThan(7);
  expect([...walks]).toEqual([]);
});

test('a session is kept as long as it can last: 24 hours for Learn, 30 days for a person', async () => {
  const { db, ask } = watchedDesk();
  await ask({ op: 'start', person: 7, id: 'practice-000000000001' });
  await ask({ op: 'start', person: null, id: 'practice-000000000002' });
  const ids = () => db.query('SELECT id FROM sessions ORDER BY id').all().map((r) => r.id);
  expect(ids()).toHaveLength(2);
  await ask({ op: 'person', person: 7 }, NOW + LIMITS.learnMs);
  expect(ids()).toEqual(['practice-000000000001']);
  expect(await ask({ op: 'person', person: 7 }, NOW + LIMITS.maxMs - 1)).toEqual({ sessions: ['practice-000000000001'] });
  await ask({ op: 'person', person: 7 }, NOW + LIMITS.maxMs);
  expect(ids()).toEqual([]);
});
