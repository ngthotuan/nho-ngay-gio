// Checks the built site. `--release` also requires the publisher details.
//   node tools/check.mjs [--release] [path to the app, for comparing dates and the policy]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { memorial } from '../src/gio.js';
import { appPath, config, missing } from '../src/config.mjs';
import { PAGE_KEYS, fallback, languages, own, route } from '../src/lang/load.mjs';
import { appSource, policySource } from './app-source.mjs';
import { checkAppVersion } from './app-version.mjs';

const SITE = path.resolve(import.meta.dirname, '..');
const DOCS = path.join(SITE, 'dist');
const args = process.argv.slice(2);
const release = args.includes('--release');
const APP = path.resolve(args.find((a) => !a.startsWith('--')) ?? appPath);
const problems = [];
const pages = readdirSync(DOCS, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(path.join(DOCS, f), 'utf8')]));

for (const [file, text] of Object.entries(html)) {
  const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(ids).size !== ids.length) problems.push(`${file}: an id is used twice`);
  for (const [tag, target] of [...text.matchAll(/<\w+[^>]*?\s(?:href|src|poster)="([^"]+)"[^>]*>/g)].map((m) => [m[0], m[1]])) {
    if (target.startsWith('mailto:') || [config.playUrl, config.appStoreUrl].filter(Boolean).includes(target)) continue;
    // Resolve the way a browser would, from the page's own place on the site.
    const url = new URL(target, config.siteUrl + file);
    if (!url.href.startsWith(config.siteUrl)) { problems.push(`${file}: points outside the site: ${tag}`); continue; }
    const hash = url.hash.slice(1);
    let name = decodeURIComponent(url.pathname.slice(new URL(config.siteUrl).pathname.length));
    if (!name || name.endsWith('/')) name += 'index.html';
    if (!existsSync(path.join(DOCS, name)) || statSync(path.join(DOCS, name)).isDirectory()) problems.push(`${file}: ${target} does not exist`);
    else if (hash && !(html[name] ?? '').includes(`id="${hash}"`)) problems.push(`${file}: no #${hash} in ${name}`);
    if (/^<a\b/.test(tag) && !target.startsWith('#') && url.pathname.endsWith('.html')) problems.push(`${file}: links to a .html address: ${target}`);
  }
  for (const [tag] of text.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) problems.push(`${file}: image without alt`);
  if (config.publisher.email && text.includes(config.publisher.email)) problems.push(`${file}: the e-mail is readable in the source`);
  if (text.includes('<mark>')) problems.push(`${file}: has an unfilled blank`);
}
// Every language has every page, at its address, pointing at its twins.
const sitemap = readFileSync(path.join(DOCS, 'sitemap.xml'), 'utf8');
for (const lang of languages) {
  for (const key of PAGE_KEYS) {
    const file = `${route(lang, key)}index.html`;
    const text = html[file];
    if (!text) { problems.push(`${file} is not built`); continue; }
    const url = config.siteUrl + route(lang, key);
    const has = (part, what) => { if (!text.includes(part)) problems.push(`${file}: ${what}`); };
    has(`<html lang="${lang.code}">`, 'wrong lang');
    has(`<link rel="canonical" href="${url}">`, 'wrong canonical');
    has(`<meta property="og:url" content="${url}">`, 'wrong og:url');
    has(`<meta property="og:locale" content="${lang.ogLocale}">`, 'wrong og:locale');
    for (const [code, other] of [...languages.map((l) => [l.code, l]), ['x-default', fallback]]) {
      has(`<link rel="alternate" hreflang="${code}" href="${config.siteUrl}${route(other, key)}">`, `no hreflang ${code}`);
    }
    // The menu leads to the same page in each language.
    const menu = text.match(/<details class="ngon-ngu">[\s\S]*?<\/details>/)?.[0] ?? '';
    for (const other of languages) {
      const href = menu.match(new RegExp(`<a href="([^"]*)" hreflang="${other.code}"`))?.[1];
      if (href === undefined || new URL(href, url).href !== config.siteUrl + route(other, key)) problems.push(`${file}: the menu does not lead to the ${other.code} page`);
    }
    if (!sitemap.includes(`<loc>${url}</loc>`)) problems.push(`sitemap.xml: ${url} is not listed`);
  }
}
// Written out here on purpose: Google Play and app 1.0.0 point to these two addresses. They must
// keep the whole page, not a redirect.
for (const [old, key] of [['chinh-sach-rieng-tu.html', 'privacy'], ['ho-tro.html', 'support']]) {
  const text = html[old];
  if (!text) { problems.push(`${old} is gone: Google Play and the app point to it`); continue; }
  const content = (page = '') => (page.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').replace(/(href|src)="[^"]*"/g, '$1');
  if (!content(text) || content(text) !== content(html[`${route(own, key)}index.html`])) problems.push(`${old}: not the same content as ${route(own, key)}`);
  if (!text.includes(`<link rel="canonical" href="${config.siteUrl}${route(own, key)}">`)) problems.push(`${old}: canonical is not the new address`);
  if (/http-equiv="refresh"|location\s*[.=]/i.test(text)) problems.push(`${old}: redirects`);
}
for (const key of missing) {
  const text = `${key} is empty (${key === 'email' ? 'PUBLISHER_EMAIL' : 'site.config.json'})`;
  if (release) problems.push(text);
  else console.log(process.env.GITHUB_ACTIONS ? `::warning::${text}` : text);
}
const assets = ['style.css', 'email.js', ...languages.map((l) => `app-${l.code}.js`)].map((f) => readFileSync(path.join(DOCS, f), 'utf8'));
if (/https?:\/\/(?!www\.w3\.org)/.test(assets.join())) problems.push('style.css or a script names an outside address');

if (existsSync(path.join(APP, 'src/domain'))) {
  const table = JSON.parse(readFileSync(path.join(SITE, 'src/lich-am.json'), 'utf8'));
  const { getMemorialInLunarYear } = appSource(APP)('src/domain');
  let compared = 0;
  for (const year of Object.keys(table).map(Number)) for (let month = 1; month <= 12; month += 1) for (let day = 1; day <= 30; day += 1) {
    const mine = memorial(table, day, month, year);
    const app = getMemorialInLunarYear({ lunarDay: day, lunarMonth: month, deathLunarYear: null, leapMonthRule: 'regular' }, year);
    const { solar, lunar, weekday, isMonthRepeated } = app.value;
    const same = mine.date.getTime() === Date.UTC(solar.year, solar.month - 1, solar.day) && mine.lunarDay === lunar.day && mine.date.getUTCDay() === weekday && mine.twoMonths === isMonthRepeated;
    if (!same) problems.push(`${day}/${month}/${year} differs from the app`);
    compared += 1;
  }
  console.log(`${compared} dates compared with the app`);
  const { publisher } = appSource(APP)('src/config');
  const { publisherIn } = appSource(APP)('src/legal/privacyPolicy');
  for (const lang of languages) {
    const file = `src/policy/${lang.code}.html`;
    try {
      if (policySource(APP, lang.code) !== readFileSync(path.join(SITE, file), 'utf8')) problems.push(`${file} differs from the app: run npm run sync`);
      if (publisher.policyDate && lang.policyDate(publisher.policyDate) !== publisherIn(lang.code, publisher).policyDate) problems.push(`${lang.code} writes the policy date differently from the app`);
    } catch (error) {
      problems.push(`${file} cannot be compared: ${error.message}`);
    }
  }
  for (const key of Object.keys(publisher)) {
    if (config.publisher[key] && config.publisher[key] !== publisher[key]) problems.push(`publisher.${key} differs from the app`);
  }
} else console.log('app not found: dates and policy not compared');

const versions = readFileSync(path.join(SITE, 'app-version.json'), 'utf8');
problems.push(...checkAppVersion(versions).map((p) => `app-version.json, ${p}`));
const published = path.join(DOCS, 'app-version.json');
if (!existsSync(published) || readFileSync(published, 'utf8') !== versions) problems.push('dist/app-version.json is not the source file: run npm run build');

const lastYear = Math.max(...Object.keys(JSON.parse(readFileSync(path.join(SITE, 'src/lich-am.json'), 'utf8'))).map(Number));
if (lastYear - new Date().getFullYear() < 7) problems.push('the month table is about to run out: raise calendarYears and sync');

for (const p of problems) console.error(`- ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : `${pages.length} pages OK`);
process.exitCode = problems.length ? 1 : 0;
