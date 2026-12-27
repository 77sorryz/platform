// The answers for the menu when the Overview is not on screen (it asks for itself, Glance.tsx). The same questions, for the one app
// the menu is about. Draws nothing.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRoute } from '../kit/router.ts';
import { CHANGED, type ComputersAnswer, type KeysAnswer, type Project, type VisitorsAnswer } from './api.ts';
import { readGlance } from './Glance.tsx';
import { keep } from './said.ts';
import { useAsked } from './ServiceScreen.tsx';
import { useCheck } from './useCheck.ts';
import { useShip } from './useShip.ts';
import { visitorsPath } from './visitors.ts';

export function Watch({ p, login }: { p: Project; login?: string }) {
  const { path } = useRoute();
  // On another screen the person may have changed something (made a key, deployed), so the next screen asks again.
  const [turn, setTurn] = useState(0);
  const last = useRef(path);
  const { results, busy } = useCheck(p);
  const ship = useShip(p.repo);
  const shipAgain = ship?.again;
  const ask = useCallback(() => { setTurn((n) => n + 1); void shipAgain?.(); }, [shipAgain]);
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    ask();
  }, [path, ask]);
  useEffect(() => { addEventListener(CHANGED, ask); return () => removeEventListener(CHANGED, ask); }, [ask]);
  const visitors = useAsked<VisitorsAnswer>(visitorsPath(p.site), turn);
  const keys = useAsked<KeysAnswer>('/api/keys', turn);
  const computers = useAsked<ComputersAnswer>('/api/computers', turn);
  const lines = readGlance({ known: { site: p.site, repo: p.repo, results, busy, login, ship, tag: p.tag, isSaved: true, isPractice: false }, visitors, canCount: Boolean(visitorsPath(p.site)), keys, computers });
  useEffect(() => { keep(p.id, lines); });
  return null;
}
