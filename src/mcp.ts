// The MCP servers of mcps.flisk.si inside the platform (docs/adr/0023). The list and the line for each app come from there as data
// (flisk-sh/awesome-mcp-servers commands.mjs), so the rules for them are in one place. What a person keeps stays in their browser.
import { useCallback, useEffect, useState } from 'react';

export const MCPS = 'https://mcps.flisk.si';
export interface Server { id: string; name: string; text: string; icon?: string; access: string; add: Record<string, unknown> }
export interface McpApp { id: string; name: string; where: string; file?: string; key?: string }
export interface Kits { apps: McpApp[]; servers: Server[] }

/** The one block that adds the chosen servers to an app, and which of them it leaves out or needs a key for. */
export function blockOf(app: McpApp, servers: Server[]) {
  const fits = servers.filter((s) => s.add[app.id] !== undefined);
  const block = !fits.length ? '' : app.key
    ? JSON.stringify({ [app.key]: Object.fromEntries(fits.map((s) => [s.id, s.add[app.id]])) }, null, 2)
    : fits.map((s) => String(s.add[app.id])).join('\n');
  return { block, leftOut: servers.filter((s) => !fits.includes(s)), needsKey: fits.filter((s) => s.access === 'key') };
}

export const found = (servers: Server[], q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return servers.filter((s) => words.every((w) => `${s.name} ${s.text} ${s.id}`.toLowerCase().includes(w)));
};

/** What another site answered, checked before the screen draws it. */
export function kitsOf(data: unknown): Kits {
  const kits = data as Partial<Kits> | null;
  if (!Array.isArray(kits?.apps) || !Array.isArray(kits.servers)) throw new Error('not the list of servers');
  return kits as Kits;
}

export function useKits() {
  const [state, setState] = useState<{ kits: Kits | null; failed: boolean }>({ kits: null, failed: false });
  const load = useCallback(async () => {
    setState({ kits: null, failed: false });
    try {
      const res = await fetch(`${MCPS}/kits.json`);
      if (!res.ok) throw new Error(String(res.status));
      setState({ kits: kitsOf(await res.json()), failed: false });
    } catch { setState({ kits: null, failed: true }); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return { ...state, load };
}

/** The ids a person keeps, by their GitHub id: two accounts in one browser do not see each other's. */
export function useKept(who: number | undefined) {
  const key = `flisk-mcp-kept:${who ?? 0}`;
  const read = () => { try { return (JSON.parse(localStorage.getItem(key) ?? '[]') as unknown[]).filter((id) => typeof id === 'string'); } catch { return []; } };
  const [kept, setKept] = useState<string[]>(read);
  const toggle = (id: string) => {
    const next = kept.includes(id) ? kept.filter((k) => k !== id) : [...kept, id];
    setKept(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage is blocked: the choice lasts for this visit */ }
  };
  return { kept, toggle };
}
