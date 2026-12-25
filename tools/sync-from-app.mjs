// Copies what the site shares with the app: colours, the lunar calendar table, the privacy
// policy, pictures and the video. Needs cwebp and ffmpeg.
//   node tools/sync-from-app.mjs [path to the app]
// The path can also stand in site.local.json, which git ignores.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { appPath, config } from '../src/config.mjs';
import { LANGUAGES } from '../src/lang/index.mjs';
import { appSource, policySource } from './app-source.mjs';

const SITE = path.resolve(import.meta.dirname, '..');
const APP = path.resolve(process.argv[2] ?? appPath);
const load = appSource(APP);
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
const store = path.join(APP, 'docs/phat-hanh/anh-store');
const out = (...p) => path.join(SITE, 'static', ...p);
for (const dir of ['img', 'video', 'fonts']) mkdirSync(out(dir), { recursive: true });

// Colours, by the role names the app uses.
const { lightColors } = load('src/theme/colors');
const vars = Object.entries(lightColors).map(([k, v]) => `  --${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${v};`);
writeFileSync(path.join(SITE, 'src/theme.css'), `/* From the app by tools/sync-from-app.mjs. */\n:root {\n${vars.join('\n')}\n}\n`);

// Month starts and lengths, so that the page itself does no astronomy.
const lunar = load('src/lunar');
const value = (r) => { if (!r.ok) throw new Error(r.reason); return r.value; };
const iso = (d) => [d.year, d.month, d.day].map((n) => String(n).padStart(2, '0')).join('-');
const [first, last] = config.calendarYears;
const { can, chi } = load('src/strings/vi').vi.calendar;
const years = {};
for (let year = first; year <= last; year += 1) {
  const leap = value(lunar.getLeapMonth(year));
  const cc = lunar.getYearCanChi(year);
  const months = [];
  for (let month = 1; month <= 12; month += 1) {
    for (const isLeapMonth of leap === month ? [false, true] : [false]) {
      const m = { year, month, isLeapMonth };
      months.push([month, isLeapMonth ? 1 : 0, value(lunar.getLunarMonthLength(m)), iso(value(lunar.lunarToSolar({ ...m, day: 1 })))]);
    }
  }
  years[year] = { name: `${can[cc.can]} ${chi[cc.chi]}`, months };
}
writeFileSync(path.join(SITE, 'src/lich-am.json'), `${JSON.stringify(years).replaceAll('},"', '},\n"')}\n`);

// Pictures.
const webp = (from, to, args) => run('cwebp', ['-quiet', '-q', '86', ...args, from, '-o', out('img', to)]);
for (const n of [1, 2]) webp(path.join(store, `anh-that-2/anh-lich-nam-${n}.png`), `lich-nam-${n}.webp`, ['-resize', '900', '0']);
// Rows are of the 1080x2400 capture: the phone's own status and gesture bars are cut off.
const screens = { 'them': ['3-them', 500, 1480], 'chi-tiet': ['4-chi-tiet', 150, 1560] };
for (const [to, [n, top, height]] of Object.entries(screens)) {
  webp(path.join(store, `anh-that-2/${n}-android.png`), `${to}.webp`, ['-crop', '0', String(top), '1080', String(height), '-resize', '720', '0']);
}
copyFileSync(path.join(APP, 'docs/thiet-ke/icon/svg/icon.svg'), out('img/icon.svg'));
run('sips', ['-Z', '180', path.join(store, 'play-icon-512.png'), '--out', out('img/icon-180.png')]);
copyFileSync(path.join(store, 'xuat-2/anh-bia-1024x500.png'), out('img/anh-bia.png'));

const POSTER = path.join(tmpdir(), 'nng-poster.png');
const video = path.join(APP, 'dist/video/nho-ngay-gio-gioi-thieu.mp4');
run('ffmpeg', ['-loglevel', 'error', '-y', '-i', video, '-c', 'copy', '-movflags', '+faststart', out('video/gioi-thieu.mp4')]);
run('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '1', '-i', video, '-frames:v', '1', '-vf', 'scale=720:-2', POSTER]);
run('cwebp', ['-quiet', '-q', '84', POSTER, '-o', out('img/video.webp')]);
// The policy in every language of the site, word for word. Last, so that a language the app does
// not have yet leaves everything else synced.
mkdirSync(path.join(SITE, 'src/policy'), { recursive: true });
for (const code of LANGUAGES) writeFileSync(path.join(SITE, `src/policy/${code}.html`), policySource(APP, code));
console.log(`synced from ${path.relative(SITE, APP)}`);
