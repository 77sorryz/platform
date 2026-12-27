// "Put a starter page online": the press, which lasts through the sign-in, and the way from our page to the person's own (docs/adr/0024).
import file from '../starters/page/index.html?raw';
import { newFile } from './places.ts';

// The note for our own checks stays here: the person's copy does not need it.
const page = file.replace(/<!-- gel:.*-->\n/, '');
const PRESSED = 'platform_starter';
const LASTS_MS = 15 * 60_000;
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Remembers in this tab that the button was pressed, so the deploy goes on after the sign-in. A link from elsewhere cannot do this. */
export function rememberPress(store: Store, now = Date.now()) { try { store.setItem(PRESSED, String(now)); } catch { /* the person presses once more */ } }
/** Was it pressed in the last 15 minutes? Asked once: a reload does not deploy again. */
export function takePress(store: Store, now = Date.now()) {
  try {
    const at = Number(store.getItem(PRESSED));
    store.removeItem(PRESSED);
    return at > 0 && at <= now && now - at < LASTS_MS;
  } catch { return false; }
}

export const OWN_REPO = 'my-page';
export const newRepoUrl = `https://github.com/new?${new URLSearchParams({ name: OWN_REPO, visibility: 'public' })}`;
/** GitHub's form for a new file with our page in it. The person changes the words there and commits. */
export const ownPageUrl = (login: string) => newFile(`${login}/${OWN_REPO}`, 'main', 'index.html', page);
