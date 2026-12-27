// The North Star (docs/gel.json, docs/north-star/README.md): how many apps people outside Flisk put online or updated last week.
// Ship counts them (flisk-sh/ship ADR 0058). The last line printed is JSON with a number `value`, or `skipped` with the reason.
import { pathToFileURL } from 'node:url';

const FROM = 'https://ship.flisk.si/api/north-star';

/** What Ship answered, as GEL wants it: { value, baseline, … }, { skipped } or { error }. */
export function read(body) {
  const { apps, from, to } = body ?? {};
  if (!Number.isInteger(apps) || apps < 0 || Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) return { error: 'Ship did not answer with a week and a number' };
  // GEL compares with a ratio and refuses 0. A made-up 0.1 would be a lie, so the week is not published, and the run says why.
  if (apps === 0) return { skipped: `0 apps from people outside Flisk went online from ${from.slice(0, 10)} to ${to.slice(0, 10)}` };
  return { value: apps, baseline: 1, unit: 'apps', from, to };
}

export async function measure(fetchFn = fetch) {
  try {
    const res = await fetchFn(FROM, { signal: AbortSignal.timeout(20_000) });
    if (res.status === 404) return { skipped: 'Ship does not count yet' };
    return res.ok ? read(await res.json()) : { error: `Ship answered ${res.status}` };
  } catch {
    return { error: 'Ship did not answer' };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const out = await measure();
  if (out.error) { console.error(`north-star: ${out.error}`); process.exit(2); }
  console.log(JSON.stringify(out));
}
