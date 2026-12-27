// No question of the practice counter may walk through a whole table: all Durable Objects of the account share 5,000,000 rows read a day
// (docs/adr/0011). SQLite is asked how it answers each one.
import { Database } from 'bun:sqlite';
import { expect, test } from 'bun:test';
import { PracticeDesk } from '../worker/practice.js';

const NOW = Date.UTC(2026, 11, 27, 12);

function desk() {
  const db = new Database(':memory:');
  const walks = new Set();
  const exec = (query, ...args) => {
    if (/^(SELECT|DELETE|UPDATE)/.test(query)) for (const { detail } of db.query(`EXPLAIN QUERY PLAN ${query}`).all(...args)) if (/^SCAN/.test(detail)) walks.add(`${query} (${detail})`);
    const rows = db.query(query).all(...args);
    return { toArray: () => rows };
  };
  const object = new PracticeDesk({ storage: { sql: { exec } } });
  const ask = async (body) => (await object.fetch(new Request('https://desk/', { method: 'POST', body: JSON.stringify({ now: NOW, ...body }) }))).json();
  return { db, walks, ask };
}

test('every question of the counter finds its rows by an index', async () => {
  const { walks, ask } = desk();
  await ask({ op: 'token', jti: 'a', exp: NOW / 1000 + 60 });
  await ask({ op: 'start', person: 7, id: 'practice-1' });
  await ask({ op: 'start', id: 'practice-2' });
  await ask({ op: 'give back', person: 7, id: 'practice-1' });
  await ask({ op: 'person', person: 7 });
  await ask({ op: 'forget', person: 7 });
  await ask({ op: 'forget', id: 'practice-2' });
  expect([...walks]).toEqual([]);
});

test('a session of Learn is counted and not listed; a session of a person is listed until it is forgotten', async () => {
  const { db, ask } = desk();
  await ask({ op: 'start', id: 'practice-learn' });
  await ask({ op: 'start', person: 7, id: 'practice-mine' });
  expect(db.query('SELECT id FROM sessions').all()).toEqual([{ id: 'practice-mine' }]);
  expect(db.query('SELECT who, n FROM starts ORDER BY who').all()).toEqual([{ who: 'learn', n: 1 }, { who: 'person:7', n: 1 }]);
  expect(await ask({ op: 'person', person: 7 })).toEqual({ sessions: ['practice-mine'] });
  await ask({ op: 'forget', person: 7 });
  expect(await ask({ op: 'person', person: 7 })).toEqual({ sessions: [] });
});
