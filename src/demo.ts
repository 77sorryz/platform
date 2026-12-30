// The demo project of the welcome: a small finished app of ours, added in a practice session, so nothing about it is real (docs/adr/0026).
import { STARTS } from './starts.ts';

export const DEMO_REPO = STARTS.find((s) => s.id === 'next')!.example!;

/** In this browser: the person has opened the demo or skipped it, so the welcome does not come back. */
const WELCOMED = 'platform_welcomed';
export const wasWelcomed = () => { try { return localStorage.getItem(WELCOMED) !== null; } catch { return false; } };
export const setWelcomed = () => { try { localStorage.setItem(WELCOMED, '1'); } catch { /* storage is turned off */ } };
