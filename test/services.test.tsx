// The page with every Flisk product: a card with a cover for each. The theme file loads stylesheets, which Bun does not.
import { expect, mock, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

mock.module('../kit/theme.ts', () => ({ theme: {} }));
const { HereContext } = await import('../kit/here.ts');
const { default: Services } = await import('../src/pages/Services.tsx');
const { default: catalog } = await import('../src/data/catalog.json');
const { default: portal } = await import('../portal.config.tsx');

const html = renderToStaticMarkup(<HereContext value={{ name: portal.name, color: portal.color ?? 'blue' }}><Services /></HereContext>);
const items = catalog.flatMap((g) => g.items);

test('every product has one link, which says its name and opens a new tab', () => {
  const links = [...html.matchAll(/<a [^>]*aria-label="Open [^>]*>/g)].map((m) => m[0]);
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
