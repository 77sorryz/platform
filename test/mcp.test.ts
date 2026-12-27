// The MCP servers inside the platform (docs/adr/0023): the block for an app, and the search.
import { expect, test } from 'bun:test';
import { blockOf, kitsOf, found, type Server } from '../src/mcp.ts';

const server = (id: string, add: Record<string, unknown>, access = 'open'): Server => ({ id, name: id.toUpperCase(), text: `Does ${id}`, access, add });
const a = server('a', { claude: 'claude add a', cursor: { url: 'https://a.test/mcp' } });
const b = server('b', { cursor: { url: 'https://b.test/mcp' } }, 'key');

test('one block has every server that fits the app, and names the others', () => {
  const lines = blockOf({ id: 'claude', name: 'Claude Code', where: '' }, [a, b]);
  expect([lines.block, lines.leftOut.map((s) => s.id)]).toEqual(['claude add a', ['b']]);
  const file = blockOf({ id: 'cursor', name: 'Cursor', where: '', key: 'mcpServers' }, [a, b]);
  expect(JSON.parse(file.block)).toEqual({ mcpServers: { a: { url: 'https://a.test/mcp' }, b: { url: 'https://b.test/mcp' } } });
  expect(file.needsKey.map((s) => s.id)).toEqual(['b']);
  expect(blockOf({ id: 'codex', name: 'Codex', where: '' }, [a]).block).toBe('');
});

test('every word of a search has to be there', () => {
  expect(found([a, b], 'does A').map((s) => s.id)).toEqual(['a']);
  expect(found([a, b], '').length).toBe(2);
});

test('an answer that is not the list is refused', () => {
  expect(() => kitsOf({ apps: [] })).toThrow();
  expect(() => kitsOf(null)).toThrow();
  expect(kitsOf({ apps: [], servers: [] })).toEqual({ apps: [], servers: [] });
});
