// Which language the platform speaks (docs/adr/0016). English is in the code; Ukrainian is put over it by uk.ts, which only its readers load.
export type Lang = 'en' | 'uk';
const KEY = 'platform_lang';

const known = (lang: string | null | undefined): Lang | undefined => (lang === 'uk' || lang === 'en' ? lang : undefined);

/** The choice of the person, then the first language of the browser that the platform has. */
export function pickLanguage(chosen: string | null | undefined, languages: readonly string[]): Lang {
  return known(chosen) ?? languages.map((l) => known(l.toLowerCase().split('-')[0])).find(Boolean) ?? 'en';
}

/** The language picked on any flisk.si site (flisk-sh/.github ADR 0017). An older cookie of one site can be there too: the shared one is last. */
export const sharedChoice = (cookies: string) => [...cookies.matchAll(/(?:^|;\s*)flisk_lang=([a-z]{2})/g)].pop()?.[1];

/** The cookies that remember a choice for a year on every flisk.si site: first the one a single site may have goes. */
export function choiceCookies(lang: string, { hostname, protocol }: { hostname: string; protocol: string }): string[] {
  const shared = /(^|\.)flisk\.si$/.test(hostname);
  const choice = `flisk_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax${shared ? '; Domain=.flisk.si' : ''}${protocol === 'https:' ? '; Secure' : ''}`;
  return shared ? ['flisk_lang=; Path=/; Max-Age=0', choice] : [choice];
}

/** A link gave this tab its language, and `choice` was the shared one then. A choice made after that is newer, so the link no longer counts. */
export const fromLink = (kept: string | null, choice: string | undefined) => {
  const [lang, before] = (kept ?? '').split('|');
  return before === (choice ?? '') ? known(lang) : undefined;
};

const inBrowser = typeof document !== 'undefined';
const stored = (area: () => Storage) => { try { return area().getItem(KEY); } catch { return null; } }; // storage can be turned off

/** ?lang=uk in a link wins, so a person can send the platform to somebody in a language. It holds for this tab and is not a choice. */
function read(): Lang {
  if (!inBrowser) return 'en';
  const url = new URL(location.href);
  const asked = known(url.searchParams.get('lang'));
  const choice = sharedChoice(document.cookie);
  if (asked) {
    try { sessionStorage.setItem(KEY, `${asked}|${choice ?? ''}`); } catch { return asked; } // without storage the address has to keep it
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    return asked;
  }
  // The choice made here before there was a shared one stays in localStorage until a language is picked again.
  return fromLink(stored(() => sessionStorage), choice) ?? pickLanguage(known(choice) ?? stored(() => localStorage), navigator.languages);
}

/** A press on the menu item: the choice of the person, for every flisk.si site. */
export function choose(lang: Lang) {
  for (const cookie of choiceCookies(lang, location)) document.cookie = cookie;
  for (const area of [() => localStorage, () => sessionStorage]) try { area().removeItem(KEY); } catch { /* storage is turned off */ }
}

export const LANG: Lang = read();

/** The names the person gave: a project called "Links" stays "Links". */
const names = new Set<string>();
export const keepNames = (all: string[]) => { for (const name of all) names.add(name); };
export const isName = (text: string) => names.has(text);

/** The text in the language of the page, for what is compared and not shown, such as search words. uk.ts sets it. */
let inOther: (text: string) => string | undefined = () => undefined;
export const setSay = (say: typeof inOther) => { inOther = say; };
export const say = (text: string) => inOther(text) ?? text;

/** The menu item leads here: the same page in the other language. */
export const otherLanguage: { label: string; lang: Lang } = LANG === 'uk' ? { label: 'English', lang: 'en' } : { label: 'Українська', lang: 'uk' };
export const inLanguage = (lang: string, path: string, query: URLSearchParams) => {
  const next = new URLSearchParams(query);
  next.set('lang', lang);
  return `${path}?${next}`;
};
