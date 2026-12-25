// Checks the built site. `--release` also requires the publisher details.
//   node tools/check.mjs [--release] [path to the app, for comparing dates and the policy]
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { memorial } from '../src/gio.js';
import { appPath, config, missing } from '../src/config.mjs';
import { appSource, policySource } from './app-source.mjs';

const SITE = path.resolve(import.meta.dirname, '..');
const DOCS = path.join(SITE, 'dist');
const args = process.argv.slice(2);
const release = args.includes('--release');
const APP = path.resolve(args.find((a) => !a.startsWith('--')) ?? appPath);
const problems = [];
const pages = readdirSync(DOCS).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(path.join(DOCS, f), 'utf8')]));

for (const [file, text] of Object.entries(html)) {
  const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(ids).size !== ids.length) problems.push(`${file}: an id is used twice`);
  for (const [tag, target] of [...text.matchAll(/<\w+[^>]*?\s(?:href|src|poster)="([^"]+)"[^>]*>/g)].map((m) => [m[0], m[1]])) {
    const base = [config.siteUrl, new URL(config.siteUrl).pathname].find((b) => target.startsWith(b));
    const local = base ? target.slice(base.length) || 'index.html' : target;
    if (local.startsWith('mailto:') || [config.playUrl, config.appStoreUrl].filter(Boolean).includes(local)) continue;
    if (/^(https?:)?\/\//.test(local)) { problems.push(`${file}: points outside the site: ${tag}`); continue; }
    const [name, hash] = local.split('#');
    if (name && !existsSync(path.join(DOCS, name))) problems.push(`${file}: ${name} does not exist`);
    if (hash && !(html[name || file] ?? '').includes(`id="${hash}"`)) problems.push(`${file}: no #${hash}`);
  }
  for (const [tag] of text.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) problems.push(`${file}: image without alt`);
  if (config.publisher.email && text.includes(config.publisher.email)) problems.push(`${file}: the e-mail is readable in the source`);
  if (text.includes('<mark>')) problems.push(`${file}: has an unfilled blank`);
}
for (const key of missing) {
  const text = `${key} is empty (${key === 'email' ? 'PUBLISHER_EMAIL' : 'site.config.json'})`;
  if (release) problems.push(text);
  else console.log(process.env.GITHUB_ACTIONS ? `::warning::${text}` : text);
}
if (/https?:\/\/(?!www\.w3\.org)/.test(readFileSync(path.join(DOCS, 'style.css'), 'utf8') + readFileSync(path.join(DOCS, 'app.js'), 'utf8'))) problems.push('style.css or app.js names an outside address');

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
  if (policySource(APP) !== readFileSync(path.join(SITE, 'src/chinh-sach.html'), 'utf8')) problems.push('src/chinh-sach.html differs from the app: run npm run sync');
  const { publisher } = appSource(APP)('src/config');
  for (const key of Object.keys(publisher)) {
    if (config.publisher[key] && config.publisher[key] !== publisher[key]) problems.push(`publisher.${key} differs from the app`);
  }
} else console.log('app not found: dates and policy not compared');

const lastYear = Math.max(...Object.keys(JSON.parse(readFileSync(path.join(SITE, 'src/lich-am.json'), 'utf8'))).map(Number));
if (lastYear - new Date().getFullYear() < 7) problems.push('the month table is about to run out: raise calendarYears and sync');

for (const p of problems) console.error(`- ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : `${pages.length} pages OK`);
process.exitCode = problems.length ? 1 : 0;
