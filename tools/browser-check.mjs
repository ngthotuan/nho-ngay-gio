// Opens the built site in Chrome, served under its GitHub Pages path, and checks what only a
// browser can tell: width, pictures, errors, outside requests and the wall calendar.
//   node tools/browser-check.mjs [folder for screenshots]
// Set CHROME to the browser when it is not in a usual place.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { config } from '../src/config.mjs';

const SITE = path.resolve(import.meta.dirname, '..');
const DIST = path.join(SITE, 'dist');
const shots = process.argv[2] && path.resolve(process.argv[2]);
if (shots) mkdirSync(shots, { recursive: true });
const { email } = config.publisher;
const base = new URL(config.siteUrl).pathname;
const WIDTHS = [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920];
const PAGES = ['', 'ho-tro.html', 'chinh-sach-rieng-tu.html', 'khong-co-trang-nay'];
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4' };
const problems = [];

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  let file = pathname.startsWith(base) ? path.join(DIST, pathname.slice(base.length) || 'index.html') : '';
  const found = file.startsWith(DIST) && existsSync(file) && statSync(file).isFile();
  if (!found) file = path.join(DIST, '404.html');
  response.writeHead(found ? 200 : 404, { 'content-type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;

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
const limit = setTimeout(() => { console.error('gave up after 90 s'); browser.kill(); process.exit(1); }, 90_000);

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
    for (const e of document.querySelectorAll('button, select, .nut, nav a, h1, h2, h3, dt, td, .cac-nam span, .so, .thu, .dau-to span, .am span, .ten-lich')) {
      const box = e.getBoundingClientRect();
      if (!box.width || getComputedStyle(e).clipPath !== 'none') continue;
      const name = e.tagName.toLowerCase() + ' "' + e.textContent.trim().slice(0, 24) + '"';
      if (box.left < 0 || box.right > page.clientWidth + 1) out.push(name + ' is cut off');
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(name + ' overflows its box');
      if (e.matches('button, select, .nut') && box.height < 44) out.push(name + ' is only ' + Math.round(box.height) + ' px high');
    }
    return out;
  })()`;
  const sizes = [...WIDTHS.map((w) => [w, w < 700 ? 800 : 900]), [844, 390]];
  for (const page of PAGES) {
    for (const [width, height] of sizes) {
      where = `${page || 'index.html'} at ${width}x${height}`;
      await open(page, width, height);
      (await run(look)).forEach(say);
      if (shots) {
        const { cssContentSize } = await call('Page.getLayoutMetrics');
        const { data } = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: cssContentSize.height, scale: 1 } });
        writeFileSync(path.join(shots, `${(page || 'index').replace('.html', '')}-${width}x${height}.png`), Buffer.from(data, 'base64'));
      }
    }
  }

  // The reader's own text size, set in the browser to 150 and 200 %.
  for (const size of [24, 32]) {
    await call('Page.setFontSizes', { fontSizes: { standard: size, fixed: size } });
    for (const page of PAGES) {
      for (const width of [320, 390, 820, 1280]) {
        where = `${page || 'index.html'} at ${width} px, text ${(size / 16) * 100} %`;
        await open(page, width, 900);
        if ((await run('getComputedStyle(document.documentElement).fontSize')) !== `${size}px`) say('text size not applied');
        (await run(look)).forEach(say);
        if (shots && !page) {
          const { data } = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: 2600, scale: 1 } });
          writeFileSync(path.join(shots, `text${size}-${width}.png`), Buffer.from(data, 'base64'));
        }
      }
    }
  }
  await call('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } });

  // The calendar, on a fixed day so that the answers are known.
  where = 'calendar';
  await call('Page.addScriptToEvaluateOnNewDocument', { source: 'const D = Date; Date = class extends D { constructor(...a) { super(...(a.length ? a : ["2026-12-25T12:00:00"])); } };' });
  const leaf = '[...document.querySelectorAll(".to:not(.roi) .so, .to:not(.roi) .thang-duong, .to:not(.roi) .nam-duong, .to:not(.roi) .thu, .to:not(.roi) .ngay-am")].map((e) => e.textContent).join(" | ")';
  const expect = async (step, wanted) => { const got = await run(leaf); if (got !== wanted) say(`${step}: "${got}", expected "${wanted}"`); };
  for (const timezoneId of ['Asia/Ho_Chi_Minh', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
    await call('Emulation.setTimezoneOverride', { timezoneId });
    await open('', 390, 800);
    await expect(`${timezoneId}, first`, 'Tháng 2 | 2027 | 17 | Thứ Tư | 12 tháng Giêng');
    await run('document.querySelectorAll(".cac-nam button")[1].click()');
    await expect(`${timezoneId}, 2028`, 'Tháng 2 | 2028 | 6 | Chủ Nhật | 12 tháng Giêng');
    if (!(await run('document.querySelector(".ghi-chu").textContent')).includes('Sớm hơn năm trước 11 ngày.')) say(`${timezoneId}: wrong distance to the year before`);
    await run('document.querySelector("[data-thu=\\"30/6\\"]").click()');
    await expect(`${timezoneId}, day 30 of a short month`, 'Tháng 8 | 2027 | 1 | Chủ Nhật | 29 tháng Sáu');
  }
  if (!(await run('document.querySelector(".ghi-chu").textContent')).includes('chỉ có 29 ngày')) say('no reason given for day 29');
  await run('document.querySelectorAll("[data-thu]")[1].click()');
  if (!(await run('document.querySelector(".ghi-chu").textContent')).includes('có hai tháng Năm')) say('the repeated month is not explained');
  // Late in the table: a shorter list, then none, and never an error.
  for (const day of ['2028-07-01', '2030-12-13', '2049-06-01', '2051-01-01']) {
    where = `calendar on ${day}`;
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `Date = class extends D { constructor(...a) { super(...(a.length ? a : ["${day}T12:00:00"])); } };` });
    await open('', 390, 800);
    const seen = await run('(() => { const b = [...document.querySelectorAll("[data-thu]")].filter((e) => !e.hidden); return b.map((e) => { e.click(); return document.querySelector(".ghi-chu").classList.contains("can-biet"); }); })()');
    if (seen.includes(false)) say('an example button leads to an ordinary year');
  }
  if (email) {
    where = 'e-mail button';
    await open('ho-tro.html', 390, 800);
    const [before, after] = await run('(() => { const before = document.body.innerHTML; document.querySelector(".hien-email").click(); return [before, document.querySelector(\'a[href^="mailto:"]\')?.textContent]; })()');
    if (before.includes(email)) say('shown before the click');
    if (after !== email) say('not shown after the click');
    await open('', 390, 800);
  }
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
