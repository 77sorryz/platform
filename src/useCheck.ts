import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { wordsOf } from '../kit/session.tsx';
import { runCheck, type Results, type Target } from './api.ts';

// A result is good for 5 minutes, the time the server keeps it too, so moving between pages asks nothing again.
const KEEP_MS = 5 * 60_000;
const kept = new Map<string, { at: number; results: Results }>();
// The menu keeps a check of its own (Watch.tsx): a finished one is told, so a "Check again" on a screen reaches it.
const told = new Set<(key: string, results: Results) => void>();

/** Does the website answer, for a project that Ship does not run: the dot of the list to choose from. An unclear answer has none. */
export function siteDot({ site }: Results) {
  if (site?.state === 'ok') return { variant: 'success' as const, label: 'Online' };
  if (site?.rests) return { variant: 'neutral' as const, label: 'Asleep' };
  return site?.state === 'bad' ? { variant: 'error' as const, label: 'Down' } : undefined;
}
const keyOf = ({ site, repo }: Target) => `${site}|${repo}`;
let dots: Readonly<Record<string, ReturnType<typeof siteDot>>> = {};
told.add((key, results) => { dots = { ...dots, [key]: siteDot(results) }; });
const hearDots = (changed: () => void) => { told.add(changed); return () => { told.delete(changed); }; };
/** What the finished checks said of each website. It asks nothing itself: these are the answers a screen already has. */
export function useSiteDots() {
  const all = useSyncExternalStore(hearDots, () => dots, () => dots);
  return useCallback((of: Target) => all[keyOf(of)], [all]);
}

interface State { key: string | null; results: Results; busy: boolean; error: string }

/** The live check of a site and repository. `results` fills in as each check ends. */
export function useCheck({ site, repo }: Target) {
  const key = keyOf({ site, repo });
  const [round, setRound] = useState(0);
  const [state, setState] = useState<State>({ key: null, results: {}, busy: false, error: '' });

  useEffect(() => {
    if (!site && !repo) return undefined;
    const old = kept.get(key);
    if (old && Date.now() - old.at < KEEP_MS) { setState({ key, results: old.results, busy: false, error: '' }); return undefined; }
    const stop = new AbortController();
    let results: Results = {};
    setState({ key, results, busy: true, error: '' });
    runCheck({ site, repo }, (r) => { results = { ...results, [r.check]: r }; setState({ key, results, busy: true, error: '' }); }, stop.signal)
      .then(() => { kept.set(key, { at: Date.now(), results }); setState({ key, results, busy: false, error: '' }); for (const tell of told) tell(key, results); })
      .catch((e: unknown) => { if (!stop.signal.aborted) setState({ key, results, busy: false, error: wordsOf(e) }); });
    return () => stop.abort();
  }, [key, site, repo, round]);

  useEffect(() => {
    const hear = (of: string, results: Results) => { if (of === key) setState({ key, results, busy: false, error: '' }); };
    told.add(hear);
    return () => { told.delete(hear); };
  }, [key]);

  const again = useCallback(() => { kept.delete(key); setRound((n) => n + 1); }, [key]);
  // The first render for a new address must not show the results of the one before.
  const now = state.key === key ? state : { results: {} as Results, busy: Boolean(site || repo), error: '' };
  return { results: now.results, busy: now.busy, error: now.error, again };
}
export type CheckState = ReturnType<typeof useCheck>;
