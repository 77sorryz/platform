import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import portal from '../portal.config.tsx';

test('the agents tab has its own path, and ?tab=agents leads there (.github ADR-0024)', () => {
  expect(portal.screens.map((s) => s.path)).toContain('/agents/connected');
  const mcp = readFileSync('src/pages/Mcp.tsx', 'utf8');
  expect(mcp).toContain("if (old) go('/agents/connected', { replace: true })");
  expect(readFileSync('src/services.ts', 'utf8')).toContain("'/agents/connected'");
});
