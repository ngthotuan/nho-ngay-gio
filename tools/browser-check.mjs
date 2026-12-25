// Opens the built site in Chrome, served under its GitHub Pages path, and checks what only a
// browser can tell: width, pictures, errors, outside requests and the wall calendar.
//   node tools/browser-check.mjs [folder for screenshots]
// Set CHROME to the browser when it is not in a usual place.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { config } from '../src/config.mjs';
import { memorial } from '../src/gio.js';
import { PAGE_KEYS, languages, own, route } from '../src/lang/load.mjs';
import { base, serve } from './serve.mjs';

const SITE = path.resolve(import.meta.dirname, '..');
const shots = process.argv[2] && path.resolve(process.argv[2]);
if (shots) mkdirSync(shots, { recursive: true });
const { email } = config.publisher;
const WIDTHS = [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920];
// Every page of every language, the old addresses, and an address that does not exist.
const PAGES = [...languages.flatMap((l) => PAGE_KEYS.map((k) => route(l, k))), ...Object.values(own.legacy), 'khong-co-trang-nay'];
const nameOf = (page) => page.replace(/\.html$/, '-html').replace(/\/$/, '').replaceAll('/', '-') || 'index';
const problems = [];

const { server, origin } = await serve();
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found; set CHROME');
const profile = mkdtempSync(path.join(tmpdir(), 'site-check-'));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const stop = async () => {
  server.close();
  server.closeAllConnections();
  const gone = new Promise((done) => browser.once('exit', done));
  browser.kill();
  await gone;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
};
const limit = setTimeout(() => { console.error('gave up: Chrome is not answering'); browser.kill(); process.exit(1); }, PAGES.length * 40_000);

try {
  const debug = await new Promise((done, fail) => {
    let text = '';
    browser.stderr.on('data', (chunk) => { text += chunk; const m = text.match(/ws:\/\/([^/]+)/); if (m) done(m[1]); });
    browser.once('exit', () => fail(new Error(`Chrome stopped: ${text.slice(-400)}`)));
  });
  const tab = await (await fetch(`http://${debug}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  const waiting = new Map();
  let next = 0;
  let loaded;
  let where = '';
  const say = (text) => problems.push(`${where}: ${text}`);
  const missing = `${origin}${base}khong-co-trang-nay`;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
    else if (m.method === 'Page.loadEventFired') loaded?.();
    else if (m.method === 'Runtime.exceptionThrown') say(m.params.exceptionDetails.exception?.description ?? 'script error');
    else if (m.method === 'Network.requestWillBeSent' && !/^(data|about|blob):/.test(m.params.request.url) && !m.params.request.url.startsWith(origin)) say(`asks ${m.params.request.url}`);
    else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && m.params.response.url !== missing) say(`${m.params.response.status} for ${m.params.response.url}`);
  };
  const call = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++next, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result)));
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  const run = async (expression) => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const open = async (page, width, height) => {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    const done = new Promise((resolve) => { loaded = resolve; });
    await call('Page.navigate', { url: `${origin}${base}${page}` });
    await done;
    await run('(async () => { document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); })()');
  };
  for (const domain of ['Page', 'Network', 'Runtime']) await call(`${domain}.enable`);
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  const look = `(() => {
    const out = [];
    const page = document.documentElement;
    if (page.scrollWidth > page.clientWidth) {
      const wide = [...document.querySelectorAll('main *, header *, footer *')].filter((e) => e.getBoundingClientRect().right > page.clientWidth + 1).slice(0, 3);
      out.push('scrolls sideways, ' + page.scrollWidth + ' px: ' + wide.map((e) => e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 20)).join('; '));
    }
    for (const image of document.images) if (!image.naturalWidth) out.push('picture missing: ' + image.src);
    for (const e of document.querySelectorAll('button, select, .nut, nav a, summary, h1, h2, h3, dt, td, .cac-nam span, .so, .thu, .dau-to span, .am span, .ten-lich')) {
      const box = e.getBoundingClientRect();
      if (!box.width || getComputedStyle(e).clipPath !== 'none') continue;
      const name = e.tagName.toLowerCase() + ' "' + e.textContent.trim().slice(0, 24) + '"';
      if (box.left < 0 || box.right > page.clientWidth + 1) out.push(name + ' is cut off');
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(name + ' overflows its box');
      if (e.matches('button, select, .nut, summary') && box.height < 44) out.push(name + ' is only ' + Math.round(box.height) + ' px high');
    }
    return out;
  })()`;
  const sizes = [...WIDTHS.map((w) => [w, w < 700 ? 800 : 900]), [844, 390]];
  for (const page of PAGES) {
    for (const [width, height] of sizes) {
      where = `${page || '/'} at ${width}x${height}`;
      await open(page, width, height);
      (await run(look)).forEach(say);
      if (shots) {
        const { cssContentSize } = await call('Page.getLayoutMetrics');
        const { data } = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: cssContentSize.height, scale: 1 } });
        writeFileSync(path.join(shots, `${nameOf(page)}-${width}x${height}.png`), Buffer.from(data, 'base64'));
      }
    }
  }

  // The reader's own text size, set in the browser to 150 and 200 %.
  for (const size of [24, 32]) {
    await call('Page.setFontSizes', { fontSizes: { standard: size, fixed: size } });
    for (const page of PAGES) {
      for (const width of [320, 390, 820, 1280]) {
        where = `${page || '/'} at ${width} px, text ${(size / 16) * 100} %`;
        await open(page, width, 900);
        if ((await run('getComputedStyle(document.documentElement).fontSize')) !== `${size}px`) say('text size not applied');
        (await run(look)).forEach(say);
        if (shots && (!page || page.endsWith('/'))) {
          const { data } = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(2600, (await call('Page.getLayoutMetrics')).cssContentSize.height), scale: 1 } });
          writeFileSync(path.join(shots, `text${size}-${nameOf(page)}-${width}.png`), Buffer.from(data, 'base64'));
        }
      }
    }
  }
  // The language menu, opened: every name can be seen and tapped, and it is a plain <details>.
  for (const lang of languages) {
    for (const [width, size] of [[320, 16], [320, 32], [360, 16], [390, 24], [1280, 16]]) {
      where = `language menu on ${route(lang, 'privacy')} at ${width} px, text ${(size / 16) * 100} %`;
      await call('Page.setFontSizes', { fontSizes: { standard: size, fixed: size } });
      await open(route(lang, 'privacy'), width, 800);
      const hidden = await run(`(() => { document.querySelector('.ngon-ngu summary').click(); const all = [...document.querySelectorAll('.ngon-ngu a')];
        if (all.length !== ${languages.length}) return ['names missing'];
        return all.filter((a) => { const b = a.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + 4, b.top + b.height / 2);
          return b.left < 0 || b.right > document.documentElement.clientWidth || b.height < 44 || (b.top + b.height / 2 < innerHeight && !a.contains(hit)); }).map((a) => a.textContent + ' cannot be reached'); })()`);
      hidden.forEach(say);
      if (shots && width !== 1280 && size === 16) {
        const { data } = await call('Page.captureScreenshot', { format: 'png' });
        writeFileSync(path.join(shots, `menu-${lang.code}-${width}.png`), Buffer.from(data, 'base64'));
      }
    }
  }
  await call('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } });

  // The calendar, on a fixed day so that the answers are known, in the words of each language.
  await call('Page.addScriptToEvaluateOnNewDocument', { source: 'const D = Date;' });
  const table = JSON.parse(readFileSync(path.join(SITE, 'src/lich-am.json'), 'utf8'));
  let clock;
  const today = async (day) => {
    if (clock) await call('Page.removeScriptToEvaluateOnNewDocument', { identifier: clock });
    ({ identifier: clock } = await call('Page.addScriptToEvaluateOnNewDocument', { source: `Date = class extends D { constructor(...a) { super(...(a.length ? a : ["${day}T12:00:00"])); } };` }));
  };
  const leaf = '[...document.querySelectorAll(".to:not(.roi) .so, .to:not(.roi) .thang-duong, .to:not(.roi) .nam-duong, .to:not(.roi) .thu, .to:not(.roi) .ngay-am")].map((e) => e.textContent).join(" | ")';
  const noteText = 'document.querySelector(".ghi-chu").textContent';
  for (const lang of languages) {
    const words = lang.calendar();
    const home = route(lang, 'home');
    // In the order the leaf shows them.
    const leafOf = (iso, day, month) => {
      const date = new Date(iso);
      return [words.solarMonth(date), date.getUTCFullYear(), date.getUTCDate(), words.weekday(date), words.lunarDate(day, month)].join(' | ');
    };
    const expect = async (step, wanted) => { const got = await run(leaf); if (got !== wanted) say(`${step}: "${got}", expected "${wanted}"`); };
    const explains = async (step, m, previous) => { const got = await run(noteText); if (!got.includes(words.note(m, previous))) say(`${step}: "${got}"`); };
    where = `calendar (${lang.code})`;
    await today('2026-12-25');
    for (const timezoneId of ['Asia/Ho_Chi_Minh', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      await call('Emulation.setTimezoneOverride', { timezoneId });
      await open(home, 390, 800);
      await expect(`${timezoneId}, first`, leafOf('2027-02-17', 12, 1));
      await run('document.querySelectorAll(".cac-nam button")[1].click()');
      await expect(`${timezoneId}, 2028`, leafOf('2028-02-06', 12, 1));
      await explains(`${timezoneId}, distance to the year before`, memorial(table, 12, 1, 2028), memorial(table, 12, 1, 2027));
      await run('document.querySelector("[data-thu=\\"30/6\\"]").click()');
      await expect(`${timezoneId}, day 30 of a short month`, leafOf('2027-08-01', 29, 6));
    }
    await explains('the reason for day 29', memorial(table, 30, 6, 2027));
    await run('document.querySelectorAll("[data-thu]")[1].click()');
    await explains('the repeated month', memorial(table, 10, 5, 2028));
    // Late in the table: a shorter list, then none, and never an error.
    for (const day of ['2028-07-01', '2030-12-13', '2049-06-01', '2051-01-01']) {
      where = `calendar (${lang.code}) on ${day}`;
      await today(day);
      await open(home, 390, 800);
      const seen = await run('(() => { const b = [...document.querySelectorAll("[data-thu]")].filter((e) => !e.hidden); return b.map((e) => { e.click(); return document.querySelector(".ghi-chu").classList.contains("can-biet"); }); })()');
      if (seen.includes(false)) say('an example button leads to an ordinary year');
    }
    if (email) {
      where = `e-mail button (${lang.code})`;
      await open(route(lang, 'support'), 390, 800);
      const [before, after] = await run('(() => { const before = document.body.innerHTML; document.querySelector(".hien-email").click(); return [before, document.querySelector(\'a[href^="mailto:"]\')?.textContent]; })()');
      if (before.includes(email)) say('shown before the click');
      if (after !== email) say('not shown after the click');
    }
  }
  await open('', 390, 800);
  where = 'video';
  const length = await run('new Promise((done) => { const v = document.querySelector("video"); v.onloadedmetadata = () => done(v.duration); v.onerror = () => done(0); v.preload = "metadata"; v.load(); setTimeout(() => done(-1), 10000); })');
  if (!(length > 20 && length < 31)) say(`length ${length}`);
  socket.close();
  console.log(`${PAGES.length} pages at ${sizes.length} sizes, enlarged text, calendar in 3 time zones`);
} catch (error) {
  problems.push(error.stack);
} finally {
  clearTimeout(limit);
  await stop();
}
for (const p of problems) console.error(`- ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : 'browser check OK');
process.exitCode = problems.length ? 1 : 0;
