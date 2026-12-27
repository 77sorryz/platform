// The page with every Flisk product: a card with a cover for each. The theme file loads stylesheets, which Bun does not.
import { expect, mock, test } from 'bun:test';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

mock.module('../kit/theme.ts', () => ({ theme: {} }));
const { HereContext } = await import('../kit/here.ts');
const { default: Services, Found } = await import('../src/pages/Services.tsx');
const { default: catalog } = await import('../src/data/catalog.json');
const { default: portal } = await import('../portal.config.tsx');

const show = (page: ReactNode) => renderToStaticMarkup(<HereContext value={{ name: portal.name, color: portal.color ?? 'blue' }}>{page}</HereContext>);
const html = show(<Services />);
const opens = (page: string) => [...page.matchAll(/<a [^>]*aria-label="Open [^>]*>/g)].map((m) => m[0]);
const items = catalog.flatMap((g) => g.items);

test('every product has one link, which says its name and opens a new tab', () => {
  const links = opens(html);
  expect(links).toHaveLength(items.length);
  for (const link of links) expect(link).toContain('target="_blank" rel="noopener"');
  for (const i of items) expect(links.some((l) => l.includes(`href="${i.url}"`))).toBe(true);
});

test('every product shows its own picture', () => {
  for (const i of items) expect(html).toContain(`icons/${i.icon}.svg`);
});

test('a product that is an experiment says so', () => {
  expect(html.match(/>Experimental</g) ?? []).toHaveLength(items.filter((i) => i.status === 'experimental').length);
});

test('the top of a page is green, the colour of Platform', () => {
  expect(html).toContain('data-color="green"');
});

test('a search for one product leaves its card, which still opens the right site', () => {
  for (const i of items) {
    const links = opens(show(<Found q={i.name} onSearch={() => {}} />));
    expect(links.some((l) => l.includes(`href="${i.url}"`) && l.includes(`aria-label="Open ${i.name}"`))).toBe(true);
  }
  const [only] = items.filter((i) => items.filter((o) => `${o.name} ${o.text}`.toLowerCase().includes(i.name.toLowerCase())).length === 1);
  const links = opens(show(<Found q={only!.name} onSearch={() => {}} />));
  expect(links).toHaveLength(1);
  expect(links[0]).toContain(`href="${only!.url}"`);
});

test('a search that finds nothing says so, and Show all brings every product back', () => {
  let q = 'no-such-product';
  const page = () => Found({ q, onSearch: (to) => { q = to; } });
  expect(show(page())).toContain('No service matches');
  expect(opens(show(page()))).toHaveLength(0);
  press(page(), 'Show all');
  expect(q).toBe('');
  expect(opens(show(page()))).toHaveLength(items.length);
});

/** Presses the button with this label, wherever it is in the page. */
function press(node: unknown, label: string): void {
  if (Array.isArray(node)) node.forEach((n) => press(n, label));
  if (!isValidElement<Record<string, unknown>>(node)) return;
  const { props } = node;
  if (props.label === label && typeof props.onClick === 'function') props.onClick();
  else Object.values(props).forEach((p) => press(p, label));
}
