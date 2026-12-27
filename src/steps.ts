// Where people stop on the way to an app that is online (docs/adr/0024). Flisk Analytics counts each step by its name and the page it
// happened on. It gets no repository, website or person, and nothing is counted in practice, where nothing is real.
export const STEPS = ['checked', 'signed-in', 'saved', 'deploy-pressed', 'provider-asked', 'online'] as const;
export type StepName = (typeof STEPS)[number];

declare global { interface Window { /** Flisk Analytics, once its script has loaded. */ flisk?: (event: string) => void } }

// undefined: not known yet, so a step waits. A signed-out person is never in practice.
let isPractice: boolean | undefined;
let waiting: StepName[] = [];
function send() {
  if (isPractice) waiting = [];
  const flisk = globalThis.window?.flisk;
  if (isPractice === undefined || !flisk) return;
  const steps = waiting;
  waiting = [];
  for (const step of steps) flisk(step);
}
export function setPractice(value: boolean | undefined) { isPractice = value; send(); }
/** Counts the step now, or as soon as it is known that this is not practice and the script of Analytics is there. */
export function count(step: StepName) { waiting.push(step); send(); }
// The script of Analytics can come after our first screen. After `load` it is there, or the browser blocks it.
globalThis.window?.addEventListener?.('load', send);

const WAS_OUT = 'platform_signed_out';
/** Signed in is a step only when this tab was signed out before: a person who comes back signed in did not just do it. */
export function countSignIn(isSignedIn: boolean, store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  try {
    if (!isSignedIn) { store.setItem(WAS_OUT, '1'); return; }
    if (!store.getItem(WAS_OUT)) return;
    store.removeItem(WAS_OUT);
    count('signed-in');
  } catch { /* a browser that keeps nothing for this site: the step is not counted */ }
}
