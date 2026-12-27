// Writes the site into dist/, which the GitHub workflow publishes. No dependencies.
// The words of each language are in src/lang/; this file holds only the frame and the layout.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { config, missing } from './src/config.mjs';
import { memorial } from './src/gio.js';
import { PAGE_KEYS, fallback, languages, own, route } from './src/lang/load.mjs';
import { isOpen } from './src/store-open.mjs';

const HERE = import.meta.dirname;
const OUT = path.join(HERE, 'dist');
const read = (file) => readFileSync(path.join(HERE, file), 'utf8');
const table = JSON.parse(read('src/lich-am.json'));
const { publisher, siteUrl, playUrl, appStoreUrl, comingVersion, demo } = config;
const NAME = 'Nhớ Ngày Giỗ';
const BASE = new URL(siteUrl).pathname;
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// The policies come from the app; without one there is no page to build.
const policies = Object.fromEntries(languages.map(({ code }) => {
  const file = `src/policy/${code}.html`;
  if (!existsSync(path.join(HERE, file))) {
    throw new Error(`${file} is missing: run \`npm run sync\` with an app that has the ${code} policy (privacyPolicyIn('${code}'))`);
  }
  return [code, read(file)];
}));

// ---------------------------------------------------------------- Publisher details
// As in the app, a line whose value is empty is left out; `npm run release` fails until all are set.
// The address is not readable in the page source; src/email.js shows it on a click. This stops
// simple address collectors, not a determined one.
const hidden = Buffer.from(publisher.email).toString('base64').split('').reverse().join('');
const mailButton = (t) => publisher.email && `<button type="button" class="hien-email" data-thu-tu="${hidden}">${t.frame.showEmail}</button><noscript> ${t.frame.needsScript}</noscript>`;
// On GitHub an unclear answer stops the build, so the page already published stays as it is.
const playOpen = await isOpen(playUrl).catch((error) => {
  if (process.env.GITHUB_ACTIONS) throw error;
  console.log(error.message);
  return false;
});
console.log(`Google Play page: ${playOpen ? 'open, button shown' : 'not open yet, no button'}`);
const store = (t) => {
  const links = [[playOpen && playUrl, 'Google Play'], [appStoreUrl, 'App Store']];
  const ready = links.filter(([url]) => url).map(([url, name]) => `<a class="nut" href="${esc(url)}">${t.store.install(name)}</a>`);
  const soon = links.filter(([url]) => !url).map(([, name]) => name);
  return `<div class="tai-ve">${ready.join('')}${soon.length ? `<p class="sap-co">${t.store.soon(soon)}</p>` : ''}${comingVersion ? `<p class="ban-moi">${t.store.coming(comingVersion)}</p>` : ''}</div>`;
};

// ---------------------------------------------------------------- Pictures
/** The language's own picture or video when static/<folder>/<code>/ has it, else the shared one. */
function asset(t, folder, name) {
  const file = `${folder}/${t.code}/${name}`;
  return existsSync(path.join(HERE, 'static', file)) ? file : `${folder}/${name}`;
}
/** The size of a lossy WebP, from its header: the pictures of each language have their own shape. */
function webpSize(file) {
  const bytes = readFileSync(path.join(HERE, 'static', file));
  if (bytes.toString('latin1', 12, 16) !== 'VP8 ') throw new Error(`${file} is not a lossy WebP`);
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}
/** The shared pictures show the app in Vietnamese; say so under them in another language. */
const pictureNote = (t, ...names) =>
  t !== own && names.some(([folder, name]) => asset(t, folder, name) === `${folder}/${name}`) ? `<p class="nho ghi-anh">${t.pictureNote}</p>` : '';

// ---------------------------------------------------------------- Page frame
const GLOBE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M3 12h18M12 3c5.5 5 5.5 13 0 18M12 3c-5.5 5-5.5 13 0 18"/></svg>';
/**
 * `file` is where the page is written; links are relative to it, so the site works at any depth.
 * `key` names the page across languages; without it (404) there are no alternates.
 */
function frame({ t, key, url, title, description, body, link, className = '', script = '' }) {
  const to = (page, lang = t) => link(route(lang, page));
  const current = (page) => (page === key ? ' aria-current="page"' : '');
  const alternates = key
    ? [...languages.map((l) => [l.code, l]), ['x-default', fallback]]
        .map(([code, l]) => `<link rel="alternate" hreflang="${code}" href="${siteUrl}${route(l, key)}">\n`).join('')
    : '';
  const otherLocales = key ? languages.filter((l) => l !== t).map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">\n`).join('') : '';
  const menu = languages.map((l) => `<li><a href="${to(key ?? 'home', l)}" hreflang="${l.code}" lang="${l.code}"${l === t ? ' aria-current="true"' : ''}>${l.name}</a></li>`).join('');
  const mail = mailButton(t);
  return `<!doctype html>
<html lang="${t.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#23473D">
<link rel="canonical" href="${url}">
${alternates}<link rel="icon" href="${link('img/icon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${link('img/icon-180.png')}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${t.ogLocale}">
${otherLocales}<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${siteUrl}${asset(t, 'img', 'anh-bia.png')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${link('fonts/NotoSerif-Bold.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${link('style.css')}">
<noscript><style>.chon { display: none; }</style></noscript>
</head>
<body class="${className}">
<a class="bo-qua" href="#noi-dung">${t.frame.skip}</a>
<header class="dau-trang">
  <a class="ten-app" href="${to('home')}" lang="vi"><img src="${link('img/icon.svg')}" width="44" height="44" alt="">${NAME}</a>
  <nav aria-label="${t.frame.pages}">
    <a href="${to('support')}"${current('support')}>${t.frame.support}</a>
    <a href="${to('privacy')}"${current('privacy')} aria-label="${t.frame.privacy}"><span class="dai">${t.frame.privacy}</span><span class="ngan">${t.frame.privacyShort}</span></a>
    <details class="ngon-ngu"><summary>${GLOBE}<span class="chi-doc">${t.frame.language}: </span>${t.name}</summary><ul>${menu}</ul></details>
  </nav>
</header>
<main id="noi-dung">
${body}
</main>
<footer class="cuoi-trang">
  <p><strong lang="vi">${NAME}</strong><br>${t.frame.about}</p>
  ${publisher.name || mail ? `<p>${[publisher.name && `${t.frame.developer}: ${esc(publisher.name)}`, mail && `${t.frame.contact}: ${mail}`].filter(Boolean).join('<br>')}</p>` : ''}
  <p><a href="${to('support')}">${t.frame.support}</a><br><a href="${to('privacy')}">${t.frame.privacy}</a></p>
  <p class="ve-trang">${t.frame.legal}</p>
</footer>
<script src="${link('email.js')}" defer></script>
${script}</body>
</html>
`;
}

// ---------------------------------------------------------------- Front page
const dates = Array.from({ length: demo.count }, (_, i) => memorial(table, demo.day, demo.month, demo.fromYear + i));
const [firstDate] = dates;
const options = (items, chosen) =>
  items.map(([value, text]) => `<option value="${value}"${value === chosen ? ' selected' : ''}>${text}</option>`).join('');

function homeBody(t, link) {
  const cal = t.calendar();
  const { hero: h, yearPicture: y, reminders: r, family: fm, cases: c, film: f, privacyTeaser: p, closing } = t;
  const image = (name, alt, more = '') => {
    const { width, height } = webpSize(asset(t, 'img', name));
    return `<img src="${link(asset(t, 'img', name))}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async"${more}>`;
  };
  const count = (n) => Array.from({ length: n }, (_, i) => i + 1);

  const hero = `<section class="tuong">
  <div class="mo-dau">
    <h1>${h.title.map((line) => `<span>${line}</span>`).join(' ')}</h1>
    <p>${h.lead}</p>
    ${store(t)}
  </div>
  <div class="treo" data-lich>
    <div class="bia-lich" aria-hidden="true"><span class="dinh"></span><span class="ten-lich" lang="vi">${NAME}</span></div>
    <div class="tap">
      <div class="to">
        <div class="dau-to"><span class="thang-duong">${cal.solarMonth(firstDate.date)}</span> <span class="nam-duong">${firstDate.date.getUTCFullYear()}</span></div>
        <div class="so">${firstDate.date.getUTCDate()}</div>
        <div class="thu">${cal.weekday(firstDate.date)}</div>
        <div class="am"><span class="ngay-am">${cal.lunarDate(firstDate.lunarDay, firstDate.month)}</span> <span class="nam-am">${cal.yearName(firstDate.yearName)}</span></div>
      </div>
    </div>
  </div>
  <div class="tra-ngay">
    <div class="chon">
      <span id="chon-ten">${h.tryIt}</span>
      <div class="o-chon" role="group" aria-labelledby="chon-ten">
        <span class="cap"><label for="ngay">${h.day}</label>
        <select id="ngay" autocomplete="off">${options(count(30).map((d) => [d, d]), demo.day)}</select></span>
        <span class="cap"><label for="thang">${h.month}</label>
        <select id="thang" autocomplete="off">${options(count(12).map((m) => [m, cal.monthName(m)]), demo.month)}</select></span>
      </div>
    </div>
    <ol class="cac-nam" aria-label="${h.years}">
      ${dates.map((m) => `<li><span class="mot-nam"><span class="nam">${m.date.getUTCFullYear()}</span> <span class="ngay-duong">${cal.shortDate(m.date)}</span> <span class="thu-nho">${cal.shortWeekday(m.date)}</span></span></li>`).join('\n      ')}
    </ol>
    <p class="ghi-chu" role="status">${h.firstNote(demo.day, cal.monthName(demo.month))}</p>
  </div>
</section>`;

  const yearPicture = `<section class="ca-nam">
  <div class="hai-to">
    ${image('lich-nam-2.webp', y.secondAlt, ' class="to-sau"')}
    ${image('lich-nam-1.webp', y.firstAlt, ' class="to-truoc"')}
  </div>
  <div class="loi">
    <h2>${y.title}</h2>
    ${y.text.map((text) => `<p>${text}</p>`).join('\n    ')}
    <p class="nho">${y.fiction}</p>
    ${pictureNote(t, ['img', 'lich-nam-1.webp'], ['img', 'lich-nam-2.webp'])}
  </div>
</section>`;

  const lines = { 10: r.weekBefore, 16: r.dayBefore, 17: r.onTheDay };
  const reminderDays = count(8).map((i) => {
    const date = new Date(Date.UTC(2027, 1, 9 + i));
    const day = date.getUTCDate();
    if (!lines[day]) return `<li class="ngay-thuong"><span class="la">${day}</span></li>`;
    return `<li class="ngay-nhac"><span class="la">${day}<small>${cal.shortWeekday(date)}</small></span>
      <div class="loi-nhac"><span class="tu-ai"><img src="${link('img/icon.svg')}" width="22" height="22" alt=""><span lang="vi">${NAME}</span></span><strong>${lines[day]}</strong><span>${r.detail}</span></div></li>`;
  }).join('\n    ');
  const reminderSection = `<section class="nhac">
  <div class="loi">
    <h2>${r.title}</h2>
    ${r.text.map((text) => `<p>${text}</p>`).join('\n    ')}
  </div>
  <ol class="day-ngay" aria-label="${r.example}">
    ${reminderDays}
  </ol>
</section>`;

  const family = `<section class="ca-nha">
  <h2>${fm.title}</h2>
  <dl>
    ${fm.items.map(({ title, text }) => `<div><dt>${title}</dt><dd>${text}</dd></div>`).join('\n    ')}
  </dl>
</section>`;

  const one = ({ title, text }, more = '') => `<div>
      <dt>${title}</dt>
      <dd><p>${text}</p>${more}</dd>
    </div>`;
  const cases = `<section class="ca-kho">
  <h2>${c.title}</h2>
  <dl>
    ${one(c.shortMonth, `\n      <button type="button" data-thu="30/6" hidden>${c.shortMonth.button}</button>`)}
    ${one(c.leapMonth, `\n      <button type="button" data-thu="nhuan" hidden>${c.leapMonth.button}</button>`)}
    ${one(c.solarOnly)}
  </dl>
</section>`;

  const film = `<section class="xem-app">
  <div class="loi">
    <h2>${f.title}</h2>
    <p>${f.text}</p>
    ${pictureNote(t, ['img', 'them.webp'], ['img', 'chi-tiet.webp'])}
    ${t !== own && asset(t, 'video', 'gioi-thieu.mp4') === 'video/gioi-thieu.mp4' ? `<p class="nho ghi-anh">${t.videoNote}</p>` : ''}
  </div>
  <video controls muted playsinline preload="none" poster="${link(asset(t, 'img', 'video.webp'))}" width="1080" height="1920" aria-label="${esc(f.videoLabel)}">
    <source src="${link(asset(t, 'video', 'gioi-thieu.mp4'))}" type="video/mp4">
  </video>
  <figure class="man-1">${image('them.webp', f.addAlt)}<figcaption>${f.addCaption}</figcaption></figure>
  <figure class="man-2">${image('chi-tiet.webp', f.detailAlt)}<figcaption>${f.detailCaption}</figcaption></figure>
</section>`;

  const privacy = `<section class="rieng">
  <h2>${p.title}</h2>
  <div class="hai-cot">
    <ul>
      ${p.points.map((text) => `<li>${text}</li>`).join('\n      ')}
    </ul>
    <div>
      <h3>${p.before}</h3>
      ${p.warnings.map((text) => `<p>${text}</p>`).join('\n      ')}
    </div>
  </div>
  <p><a href="${link(route(t, 'privacy'))}">${p.read}</a></p>
</section>`;

  const end = `<section class="ket">
  <h2>${closing.title}</h2>
  ${store(t)}
  <p>${closing.help(link(route(t, 'support')))}</p>
</section>`;

  return [hero, yearPicture, reminderSection, family, cases, film, privacy, end].join('\n\n');
}

// ---------------------------------------------------------------- Policy page
function policyBody(t) {
  let html = policies[t.code];
  const mail = mailButton(t);
  const date = publisher.policyDate && t.policyDate(publisher.policyDate);
  // The blanks have the same names in every language; see tools/app-source.mjs.
  const fill = { 'TÊN NHÀ PHÁT TRIỂN': publisher.name, 'EMAIL LIÊN HỆ': publisher.email, 'NGÀY HIỆU LỰC': date, 'ĐỊA CHỈ': publisher.address };
  const filled = (text) => Object.entries(fill).reduce((s, [label, value]) => (value ? s.replaceAll(`<mark>[${label}]</mark>`, esc(value)) : s), text);
  // The first line is sentences and the last block is lines; drop those without a value.
  html = html.replace(/<p>(?:(?!<\/p>)[\s\S])*?<mark>[\s\S]*?<\/p>/, (p) => {
    const kept = p.slice(3, -4).split(/(?<=<\/mark>\.)\s+/).map(filled).filter((s) => !s.includes('<mark>'));
    return kept.length ? `<p>${kept.join(' ')}</p>` : '';
  });
  html = html.replace(/(<h2>[^<]*<\/h2>\s*)<p>((?:(?!<\/p>)[\s\S])*)<\/p>\s*$/, (_, head, lines) => {
    const kept = lines.split(/<br>\s*/).map(filled).filter((s) => !s.includes('<mark>'));
    return `${head}<p>${kept.join('<br>\n')}</p>${mail ? '' : `<p>${t.frame.emailLater}</p>`}\n`;
  }).replace('<p></p>', '');
  html = filled(html);
  if (mail) html = html.replaceAll(`: ${esc(publisher.email)}`, `: ${mail}`);
  if (html.includes('<mark>')) throw new Error(`src/policy/${t.code}.html has a blank this script does not know`);
  const contents = [];
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, text) => {
    const id = `muc-${contents.length + 1}`;
    contents.push(`<li><a href="#${id}">${text}</a></li>`);
    return `<h2 id="${id}">${text}</h2>`;
  });
  html = html.replace('<table>', '<div class="bang"><table>').replace('</table>', '</table></div>');
  let heading = '';
  html = html.replace(/<h1>.*?<\/h1>/, (h1) => { heading = h1; return ''; });
  return `<div class="van-ban">
  ${heading}
  <nav class="muc-luc" aria-label="${t.policy.contents}"><strong>${t.policy.inThisPage}</strong><ul>${contents.join('')}</ul></nav>
  <article>
${html}
  </article>
</div>`;
}

// ---------------------------------------------------------------- Help page
function supportBody(t) {
  const s = t.support;
  const mail = mailButton(t);
  const questions = Object.values(s.questions);
  return `<div class="van-ban">
  <h1>${s.title}</h1>
  <nav class="muc-luc" aria-label="${s.contents}"><strong>${s.ask}</strong><ul>${questions.map(({ id, q }) => `<li><a href="#${id}">${q}</a></li>`).join('')}</ul></nav>
  <article>
    <p class="mo">${s.lead}${mail ? ` ${s.leadMail(mail)}` : ''}</p>
    ${questions.map(({ id, q, a }) => `<section><h2 id="${id}">${q}</h2>${a}</section>`).join('\n    ')}
    <section><h2 id="${s.write.id}">${s.write.title}</h2><p>${mail ? s.write.email(mail) : t.frame.emailLater} ${s.write.text}</p></section>
  </article>
</div>`;
}

// ---------------------------------------------------------------- Write
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(path.join(HERE, 'static'), OUT, { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
const write = (file, text) => {
  mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  writeFileSync(path.join(OUT, file), text);
};
/** Links of a page written to `file`: up to the site root, then down. */
const linksFrom = (file) => (target) => '../'.repeat(file.split('/').length - 1) + target || './';

const data = JSON.stringify({ table, count: demo.count });
const PAGES = {
  home: (t, link) => ({ body: homeBody(t, link), className: 'trang-chinh', script: `<script type="application/json" id="lich-am">${data}</script>\n<script src="${link(`app-${t.code}.js`)}" defer></script>\n` }),
  privacy: (t) => ({ body: policyBody(t) }),
  support: (t) => ({ body: supportBody(t) }),
};
for (const t of languages) {
  for (const key of PAGE_KEYS) {
    // The old .html addresses get the whole page too, not a redirect.
    for (const file of [`${route(t, key)}index.html`, t.legacy?.[key]].filter(Boolean)) {
      const link = linksFrom(file);
      write(file, frame({ t, key, link, url: siteUrl + route(t, key), title: t.titles[key], description: t.descriptions[key], ...PAGES[key](t, link) }));
    }
  }
}
// GitHub Pages serves this one for any address, so its links are absolute, and it has every language.
const fromBase = (target) => BASE + target;
const notFound = `<div class="van-ban"><article>${languages.map((t, i) => `<div lang="${t.code}"><h${i ? 2 : 1}>${t.notFound.title}</h${i ? 2 : 1}><p class="mo">${t.notFound.text}</p><p>${t.notFound.links(fromBase(route(t, 'home')), fromBase(route(t, 'support')))}</p></div>`).join('\n')}</article></div>`;
write('404.html', frame({ t: own, link: fromBase, url: `${siteUrl}404.html`, title: `${own.notFound.title} - ${NAME}`, description: own.descriptions.home, body: notFound }));

write('style.css', read('src/theme.css') + read('src/style.css'));
const plain = (file) => read(file).replace(/^import .*$/gm, '').replace(/^export /gm, '');
for (const t of languages) write(`app-${t.code}.js`, `(() => {\nconst L = (${t.calendar})();\n${plain('src/gio.js')}\n${plain('src/app.js')}\n})();\n`);
write('email.js', read('src/email.js'));
// The app reads this to learn about new versions. Copied byte for byte; tools/check.mjs checks it.
cpSync(path.join(HERE, 'app-version.json'), path.join(OUT, 'app-version.json'));
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
const alternate = (key) => [...languages.map((l) => [l.code, l]), ['x-default', fallback]].map(([code, l]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${siteUrl}${route(l, key)}"/>`).join('');
const entries = languages.flatMap((t) => PAGE_KEYS.map((key) => `  <url><loc>${siteUrl}${route(t, key)}</loc>${alternate(key)}</url>`));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
console.log(`dist/ written${missing.length ? `; still missing: ${missing.join(', ')}` : ''}`);
