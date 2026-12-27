// What the services last answered about an app, for the menu (docs/adr/0009 of flisk-sh/portal-template). The project page asks
// them (Glance.tsx) and keeps the answers here, so the menu asks nothing itself and never says more than a service did. Kept while
// the page is open: a reload forgets them.
import { useSyncExternalStore } from 'react';
import type { Live, MenuItem, Signal } from '../kit/config.ts';
import type { Line } from './Glance.tsx';
import { apps } from './app-screens.ts';

let said: Readonly<Record<string, readonly Line[]>> = {};
const listeners = new Set<() => void>();

export function keep(id: string, lines: readonly Line[]) {
  if (JSON.stringify(said[id]) === JSON.stringify(lines)) return;
  said = { ...said, [id]: lines };
  for (const changed of listeners) changed();
}

export const useSaid = () => useSyncExternalStore((changed) => { listeners.add(changed); return () => listeners.delete(changed); }, () => said, () => said);

const TONE = { success: 'good', warning: 'warn', accent: 'warn', error: 'bad', neutral: 'quiet' } as const;
/** A line's words are worth a place in the menu when they are a state or a number. "No keys yet" stays on the page. */
function signal({ part, text, dot }: Line): Signal | undefined {
  if (!text || text === 'Could not check') return undefined;
  if (part === 'checks' && dot === 'warning') return { text, tone: 'bad' };
  if (dot) return { text, tone: TONE[dot] };
  return /^(Keys: )?[\d,]+$/.test(text) ? { text, tone: 'quiet' } : undefined;
}

/** The menu of the chosen app with what was answered about it, and the one thing that needs the person. */
export function withSaid(live: Live, id: string | undefined, lines: readonly Line[] | undefined): Live {
  if (!id || !lines) return live;
  const signals = new Map(lines.map((line) => [apps.path(id, line.part), signal(line)]));
  const failed = lines.find((l) => l.part === 'deploy' && l.dot === 'error');
  const toFix = lines.find((l) => l.part === 'checks' && l.dot === 'warning');
  const alert = failed ? { title: 'The last deploy failed', action: 'See it', to: apps.path(id, 'deploy') }
    : toFix?.text ? { title: toFix.text, detail: 'Found by the checks of your app.', action: 'See it', to: apps.path(id, 'checks') } : undefined;
  const marked = (item: MenuItem): MenuItem => ({ ...item, signal: item.to ? signals.get(item.to) : undefined });
  return { ...live, alert, first: live.first?.map((section) => ({ ...section, items: section.items.map(marked) })) };
}
