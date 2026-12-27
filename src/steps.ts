// Where people stop on the way to an app that is online (docs/adr/0024). Flisk Analytics counts each step by its name and the page it
// happened on. It gets no repository, website or person, and nothing is counted in practice, where nothing is real.
export const STEPS = ['checked', 'signed-in', 'saved', 'deploy-pressed', 'provider-asked', 'online'] as const;
export type StepName = (typeof STEPS)[number];

declare global { interface Window { /** Flisk Analytics, once its script has loaded. */ flisk?: (event: string) => void } }

// Unknown until the platform has asked, and then nothing is counted either.
let isPractice: boolean | undefined;
export const setPractice = (value: boolean | undefined) => { isPractice = value; };

/** `isPublic`: a step that a signed-out person can do, so there is no practice to ask about. */
export function count(step: StepName, isPublic = false) {
  if (isPublic || isPractice === false) globalThis.window?.flisk?.(step);
}

const WAS_OUT = 'platform_signed_out';
/** Signed in is a step only when this tab was signed out before: a person who comes back signed in did not just do it. */
export function countSignIn(isSignedIn: boolean, store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  try {
    if (!isSignedIn) { store.setItem(WAS_OUT, '1'); return; }
    if (!store.getItem(WAS_OUT)) return;
    store.removeItem(WAS_OUT);
    count('signed-in', true);
  } catch { /* a browser that keeps nothing for this site: the step is not counted */ }
}
