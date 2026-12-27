import { signInUrl } from '../kit/session.tsx';

/** For what needs a recent sign-in: to GitHub, as this person. Never to login's list of accounts, because a press there is no new sign-in. */
export const signInAgainUrl = (login?: string) => `${signInUrl()}&${new URLSearchParams({ again: '1', ...(login && { as: login }) })}`;
