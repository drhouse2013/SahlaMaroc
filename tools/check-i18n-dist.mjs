import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LOCALE, PUBLIC_LOCALES } from '../site.config.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const pages = new Map();
const sitemap = new Set();

for (const name of fs.readdirSync(dist).filter(name => /^sitemap-\d+\.xml$/.test(name))) {
  const xml = fs.readFileSync(path.join(dist, name), 'utf8');
  for (const [, url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemap.add(url);
}
assert(sitemap.size, 'Missing sitemap');

for (const locale of PUBLIC_LOCALES) {
  const directory = path.join(dist, locale);
  const files = fs.readdirSync(directory, { recursive: true }).filter(file => file.endsWith('index.html'));
  assert(files.length, `Missing pages in ${locale}`);
  for (const file of files) {
    const route = `/${locale}/${file.replaceAll('\\', '/')}`.replace(/\/index\.html$/, '');
    const html = fs.readFileSync(path.join(directory, file), 'utf8');
    const head = html.split('</head>', 1)[0];
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const noindex = head.includes('content="noindex');
    const links = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    const alternates = new Map(links.map(([, code, url]) => [code, url]));
    assert.equal(new URL(canonical).pathname, route);
    const direction = locale === 'ar' ? 'rtl' : 'ltr';
    assert(head.includes(`<html lang="${locale}" dir="${direction}"`), route);
    assert(head.includes('<meta property="og:site_name" content="Morocco Kit"'), route);
    assert.equal(alternates.size, links.length, route);
    if (noindex) assert(!sitemap.has(canonical) && !alternates.size, route);
    if (alternates.size) assert.equal(alternates.get(locale), canonical, route);
    pages.set(canonical, { locale, alternates, noindex });
  }
}

let alternateCount = 0;
for (const [url, page] of pages) {
  for (const [code, target] of page.alternates) {
    const equivalent = pages.get(target);
    assert(equivalent && !equivalent.noindex, `${url} links to unavailable alternate ${target}`);
    assert.equal(equivalent.locale, code === 'x-default' ? DEFAULT_LOCALE : code);
    assert.equal(equivalent.alternates.get(page.locale), url, `Alternate link is not reciprocal: ${url} -> ${target}`);
    alternateCount++;
  }
}
for (const url of sitemap) assert(pages.has(url) && !pages.get(url).noindex, url);

const config = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const legacy = config.redirects.filter(rule => /^\/(es|de)(?:\/|$)/.test(rule.source));
assert(legacy.length, 'No redirects for retired languages');
assert.equal(new Set(legacy.map(rule => rule.source)).size, legacy.length);
for (const rule of legacy) {
  assert.equal(rule.permanent, true);
  assert(fs.existsSync(path.join(dist, rule.destination, 'index.html')), rule.destination);
}
for (const locale of ['es', 'de']) assert(!fs.existsSync(path.join(dist, locale)));

console.log(JSON.stringify({
  pages: pages.size,
  sitemap: sitemap.size,
  arabicIndexed: [...sitemap].filter(url => pages.get(url).locale === 'ar').length,
  alternates: alternateCount,
  legacyRedirects: legacy.length,
}));
