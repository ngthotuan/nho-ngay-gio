// Writes the site into dist/, which the GitHub workflow publishes. No dependencies.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { config, missing } from './src/config.mjs';
import { MONTHS, dayMonth, memorial, weekday } from './src/gio.js';
import { isOpen } from './src/store-open.mjs';

const HERE = import.meta.dirname;
const OUT = path.join(HERE, 'dist');
const read = (file) => readFileSync(path.join(HERE, file), 'utf8');
const table = JSON.parse(read('src/lich-am.json'));
const { publisher, siteUrl, playUrl, appStoreUrl, demo } = config;
const NAME = 'Nhớ Ngày Giỗ';
const POLICY = 'chinh-sach-rieng-tu.html';
const HELP = 'ho-tro.html';
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// ---------------------------------------------------------------- Publisher details
// As in the app, a line whose value is empty is left out; `npm run release` fails until all are set.
// The address is not readable in the page source; src/email.js shows it on a click. This stops
// simple address collectors, not a determined one.
const hidden = Buffer.from(publisher.email).toString('base64').split('').reverse().join('');
const mail = publisher.email && `<button type="button" class="hien-email" data-thu-tu="${hidden}">Bấm để xem email</button><noscript> (cần bật JavaScript)</noscript>`;
const LATER = 'Email liên hệ sẽ được ghi ở đây trước khi ứng dụng phát hành.';
// On GitHub an unclear answer stops the build, so the page already published stays as it is.
const playOpen = await isOpen(playUrl).catch((error) => {
  if (process.env.GITHUB_ACTIONS) throw error;
  console.log(error.message);
  return false;
});
console.log(`Google Play page: ${playOpen ? 'open, button shown' : 'not open yet, no button'}`);
const store = () => {
  const links = [[playOpen && playUrl, 'Google Play'], [appStoreUrl, 'App Store']];
  const ready = links.filter(([url]) => url).map(([url, name]) => `<a class="nut" href="${esc(url)}">Cài từ ${name}</a>`);
  const soon = links.filter(([url]) => !url).map(([, name]) => name).join(' và ');
  return `<div class="tai-ve">${ready.join('')}${soon ? `<p class="sap-co">Sắp có trên ${soon}</p>` : ''}</div>`;
};

// ---------------------------------------------------------------- Page frame
function page({ file, title, description, body, className = '', script = '', base = '' }) {
  const url = siteUrl + (file === 'index.html' ? '' : file);
  const link = (target) => (base || '') + target;
  const current = (target) => (target === file ? ' aria-current="page"' : '');
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#23473D">
<link rel="canonical" href="${url}">
<link rel="icon" href="${link('img/icon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${link('img/icon-180.png')}">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${siteUrl}img/anh-bia.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${link('fonts/NotoSerif-Bold.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${link('style.css')}">
<noscript><style>.chon { display: none; }</style></noscript>
</head>
<body class="${className}">
<a class="bo-qua" href="#noi-dung">Tới nội dung chính</a>
<header class="dau-trang">
  <a class="ten-app" href="${link('index.html')}"><img src="${link('img/icon.svg')}" width="44" height="44" alt="">${NAME}</a>
  <nav aria-label="Các trang">
    <a href="${link(HELP)}"${current(HELP)}>Hỗ trợ</a>
    <a href="${link(POLICY)}"${current(POLICY)} aria-label="Chính sách riêng tư"><span class="dai">Chính sách riêng tư</span><span class="ngan">Riêng tư</span></a>
  </nav>
</header>
<main id="noi-dung">
${body}
</main>
<footer class="cuoi-trang">
  <p><strong>${NAME}</strong><br>Ứng dụng nhắc ngày giỗ theo âm lịch cho điện thoại Android và iPhone.</p>
  ${publisher.name || mail ? `<p>${[publisher.name && `Nhà phát triển: ${esc(publisher.name)}`, mail && `Liên hệ: ${mail}`].filter(Boolean).join('<br>')}</p>` : ''}
  <p><a href="${link(HELP)}">Hỗ trợ</a><br><a href="${link(POLICY)}">Chính sách riêng tư</a></p>
  <p class="ve-trang">Trang này không đặt cookie, không đếm người xem. Trang đặt trên GitHub Pages; GitHub có thể ghi lại địa chỉ IP của người xem để giữ an toàn. Google Play là nhãn hiệu của Google LLC. App Store và iPhone là nhãn hiệu của Apple Inc.</p>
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
const image = (name, w, h, alt, more = '') =>
  `<img src="img/${name}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${more}>`;

const hero = `<section class="tuong">
  <div class="mo-dau">
    <h1><span>Cùng một ngày giỗ,</span> <span>mỗi năm rơi vào</span> <span>một ngày khác</span></h1>
    <p>Ghi ngày âm một lần. ${NAME} tính ngày dương cho từng năm, nhắc trước khi đến giỗ và làm sẵn lịch giỗ để gửi cả nhà. Dành cho Android và iPhone.</p>
    ${store()}
  </div>
  <div class="treo" data-lich>
    <div class="bia-lich" aria-hidden="true"><span class="dinh"></span><span class="ten-lich">${NAME}</span></div>
    <div class="tap">
      <div class="to">
        <div class="dau-to"><span class="thang-duong">Tháng ${firstDate.date.getUTCMonth() + 1}</span> <span class="nam-duong">${firstDate.date.getUTCFullYear()}</span></div>
        <div class="so">${firstDate.date.getUTCDate()}</div>
        <div class="thu">${weekday(firstDate.date)}</div>
        <div class="am"><span class="ngay-am">${firstDate.lunarDay} tháng ${MONTHS[firstDate.month - 1]}</span> <span class="nam-am">năm ${firstDate.yearName}</span></div>
      </div>
    </div>
  </div>
  <div class="tra-ngay">
    <div class="chon">
      <span id="chon-ten">Thử với ngày giỗ nhà mình, theo âm lịch</span>
      <div class="o-chon" role="group" aria-labelledby="chon-ten">
        <span class="cap"><label for="ngay">Ngày</label>
        <select id="ngay" autocomplete="off">${options(Array.from({ length: 30 }, (_, i) => [i + 1, i + 1]), demo.day)}</select></span>
        <span class="cap"><label for="thang">tháng</label>
        <select id="thang" autocomplete="off">${options(MONTHS.map((m, i) => [i + 1, m]), demo.month)}</select></span>
      </div>
    </div>
    <ol class="cac-nam" aria-label="Ngày dương các năm tới">
      ${dates.map((m) => `<li><span class="mot-nam"><span class="nam">${m.date.getUTCFullYear()}</span> <span class="ngay-duong">${dayMonth(m.date)}</span> <span class="thu-nho">${weekday(m.date)}</span></span></li>`).join('\n      ')}
    </ol>
    <p class="ghi-chu" role="status">Năm lần giỗ tới của ngày ${demo.day} tháng ${MONTHS[demo.month - 1]} âm lịch.</p>
  </div>
</section>`;

const yearPicture = `<section class="ca-nam">
  <div class="hai-to">
    ${image('lich-nam-2.webp', 900, 1240, 'Ảnh lịch giỗ thứ hai: các ngày giỗ từ tháng Mười đến tháng Chạp', ' class="to-sau"')}
    ${image('lich-nam-1.webp', 900, 1405, 'Ảnh lịch giỗ Đinh Mùi 2027: từng ngày dương, thứ, tên người và ngày âm', ' class="to-truoc"')}
  </div>
  <div class="loi">
    <h2>Lịch giỗ cả năm, gửi vào nhóm gia đình</h2>
    <p>Ứng dụng làm danh sách của bạn thành ảnh: ngày dương, thứ, tên người và ngày âm, chữ to để người lớn tuổi đọc được.</p>
    <p>Người nhận chỉ cần mở ảnh trong nhóm chat. Không phải cài gì thêm.</p>
    <p class="nho">Tên người trong ảnh là hư cấu.</p>
  </div>
</section>`;

// The words of the three reminders are the app's own.
const reminders = { 10: 'Còn 7 ngày nữa là giỗ Ông nội', 16: 'Ngày mai là giỗ Ông nội', 17: 'Hôm nay là giỗ Ông nội' };
const reminderDays = Array.from({ length: 8 }, (_, i) => {
  const date = new Date(Date.UTC(2027, 1, 10 + i));
  const day = date.getUTCDate();
  if (!reminders[day]) return `<li class="ngay-thuong"><span class="la">${day}</span></li>`;
  return `<li class="ngay-nhac"><span class="la">${day}<small>${weekday(date)}</small></span>
      <div class="loi-nhac"><span class="tu-ai"><img src="img/icon.svg" width="22" height="22" alt="">${NAME}</span><strong>${reminders[day]}</strong><span>Trần Văn Nhẫn. Thứ Tư, 17/02/2027, ngày 12 tháng Giêng âm lịch.</span></div></li>`;
}).join('\n    ');
const reminderSection = `<section class="nhac">
  <div class="loi">
    <h2>Trước bảy ngày để lo liệu, trước một ngày để khỏi quên</h2>
    <p>Và một lời nhắc vào sáng ngày giỗ. Mặc định nhắc lúc 7 giờ sáng; bạn đổi được giờ, bật tắt từng lần nhắc.</p>
    <p>Có thể bật thêm nhắc ngày rằm và mùng một.</p>
  </div>
  <ol class="day-ngay" aria-label="Ví dụ các lời nhắc trong tháng 2 năm 2027">
    ${reminderDays}
  </ol>
</section>`;

const cases = `<section class="ca-kho">
  <h2>Lịch âm có năm khác thường, ứng dụng ghi rõ lý do</h2>
  <dl>
    <div>
      <dt>Mất ngày 30, năm nay tháng ấy chỉ có 29 ngày</dt>
      <dd><p>Giỗ tính vào ngày 29, kèm lời giải thích để cả nhà cùng biết.</p>
      <button type="button" data-thu="30/6" hidden>Xem ngày 30 tháng Sáu</button></dd>
    </div>
    <div>
      <dt>Năm nhuận có hai tháng giống nhau</dt>
      <dd><p>Mặc định giỗ theo tháng thường. Nhà nào giỗ theo tháng nhuận thì đổi cho từng người.</p>
      <button type="button" data-thu="nhuan" hidden>Xem ngày 10 tháng nhuận</button></dd>
    </div>
    <div>
      <dt>Chỉ nhớ ngày dương lúc mất</dt>
      <dd><p>Nhập ngày dương, từ năm 1900 trở lại đây. Ứng dụng đổi sang ngày âm rồi tính giỗ từ đó.</p></dd>
    </div>
  </dl>
</section>`;

const film = `<section class="xem-app">
  <div class="loi">
    <h2>Xem ứng dụng chạy thật</h2>
    <p>Video chưa đến 30 giây, không có tiếng: thêm một ngày giỗ, tạo ảnh lịch cả năm và nhận lời nhắc. Quay trên máy Android.</p>
  </div>
  <video controls muted playsinline preload="none" poster="img/video.webp" width="1080" height="1920" aria-label="Video giới thiệu ${NAME}, có phụ đề trên hình">
    <source src="video/gioi-thieu.mp4" type="video/mp4">
  </video>
  <figure class="man-1">${image('them.webp', 720, 987, 'Màn thêm ngày giỗ: chọn ngày 15 tháng 7 âm lịch, bên dưới hiện lần giỗ tới là thứ Hai, 16/08/2027')}<figcaption>Nhập ngày âm, thấy ngay lần giỗ tới</figcaption></figure>
  <figure class="man-2">${image('chi-tiet.webp', 720, 1040, 'Màn chi tiết: lần giỗ tới và khung giải thích vì sao giỗ ngày 29')}<figcaption>Mỗi người một trang, có lời giải thích</figcaption></figure>
</section>`;

const privacy = `<section class="rieng">
  <h2>Danh sách của gia đình ở lại trên điện thoại của bạn</h2>
  <div class="hai-cot">
    <ul>
      <li>Không cần tài khoản, không quảng cáo, không theo dõi.</li>
      <li>Ứng dụng không tự gửi danh sách đi đâu. Ảnh lịch và file sao lưu chỉ được gửi khi chính bạn chia sẻ.</li>
      <li>Ngày giỗ được tính và nhắc ngay trên máy, không cần mạng.</li>
    </ul>
    <div>
      <h3>Nên biết trước khi dùng</h3>
      <p>Chúng tôi không giữ bản nào của danh sách, nên xin sao lưu ra file để phòng khi mất máy. File này không được mã hóa, xin cất ở nơi tin cậy.</p>
      <p>Trên iPhone, nếu bạn bật Sao lưu iCloud thì danh sách nằm trong bản sao lưu đó.</p>
      <p>Điện thoại Android tiết kiệm pin có thể báo trễ, có khi khoảng một giờ. Trên máy nào cũng nên thỉnh thoảng mở ứng dụng để lịch nhắc được nạp tiếp.</p>
    </div>
  </div>
  <p><a href="${POLICY}">Đọc chính sách riêng tư</a></p>
</section>`;

const closing = `<section class="ket">
  <h2>Ghi một lần, nhớ nhiều năm</h2>
  ${store()}
  <p>Cần giúp hoặc muốn góp ý, xin xem <a href="${HELP}">trang hỗ trợ</a>.</p>
</section>`;

const data = JSON.stringify({ table, count: demo.count });
const script = `<script type="application/json" id="lich-am">${data}</script>\n<script src="app.js" defer></script>\n`;

// ---------------------------------------------------------------- Policy page
function policyBody() {
  let html = read('src/chinh-sach.html');
  const fill = { 'TÊN NHÀ PHÁT TRIỂN': publisher.name, 'EMAIL LIÊN HỆ': publisher.email, 'NGÀY HIỆU LỰC': publisher.policyDate, 'ĐỊA CHỈ': publisher.address };
  for (const [label, value] of Object.entries(fill)) {
    if (value) html = html.replaceAll(`<mark>[${label}]</mark>`, esc(value));
  }
  // The first line is sentences and the last block is lines; drop those without a value.
  html = html.replace(/<p>Nhà phát triển: [\s\S]*?<\/p>/, (p) => {
    const kept = p.slice(3, -4).split(/(?<=\.) (?=Liên hệ:|Hiệu lực)/).filter((s) => !s.includes('<mark>'));
    return kept.length ? `<p>${kept.join(' ')}</p>` : '';
  });
  html = html.replace(/(<h2>Liên hệ<\/h2>\s*)<p>([\s\S]*?)<\/p>/, (_, head, lines) => {
    const kept = lines.split(/<br>\s*/).filter((s) => !s.includes('<mark>'));
    return `${head}<p>${kept.join('<br>\n')}</p>${mail ? '' : `<p>${LATER}</p>`}`;
  }).replace('<p></p>', '');
  if (mail) html = html.replaceAll(`: ${esc(publisher.email)}`, `: ${mail}`);
  if (html.includes('<mark>')) throw new Error('chinh-sach.html has a blank this script does not know');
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
  <nav class="muc-luc" aria-label="Mục lục"><strong>Trong trang này</strong><ul>${contents.join('')}</ul></nav>
  <article>
${html}
  </article>
</div>`;
}

// ---------------------------------------------------------------- Help page
const questions = [
  ['khong-nhac', 'Không thấy lời nhắc', `<ol>
    <li>Mở ứng dụng, vào <b>Cài đặt</b>, bấm <b>Gửi thử thông báo</b>.</li>
    <li>Nếu không thấy gì, mở phần thông báo trong cài đặt của điện thoại và cho phép ${NAME}.</li>
    <li>Trên Android, nếu màn chính có khung “Điện thoại có thể ngừng nhắc”, bấm <b>Xem cách làm</b> rồi làm theo.</li>
    <li>Nếu thấy lời nhắc mà máy không kêu và màn chính có khung “Lời nhắc đang im lặng”, làm theo hướng dẫn trong khung đó.</li>
    <li>Kiểm tra máy có đang bật Không làm phiền, Tập trung hoặc tiết kiệm pin không.</li></ol>
    <p>Thỉnh thoảng nên mở ứng dụng. Để lâu không mở, một số máy Android xóa lịch nhắc; trên iPhone, ứng dụng chỉ đặt trước được một số lời nhắc và nạp thêm mỗi lần mở.</p>`],
  ['nhac-tre', 'Lời nhắc đến trễ', `<p>Để tiết kiệm pin, điện thoại Android có thể báo trễ hơn giờ đã chọn, có khi khoảng một giờ. Máy tắt suốt cả ngày thì lỡ lời nhắc của ngày đó. Muốn chắc hơn, xin chọn giờ nhắc sớm hơn trong <b>Cài đặt</b>, mục <b>Giờ nhắc</b>.</p>`],
  ['sai-ngay', 'Ngày giỗ khác với lệ của nhà', `<p>Xem lại ngày âm đã nhập trước. Tháng không có ngày 30 thì ứng dụng tính ngày 29. Năm có hai tháng giống nhau, ứng dụng tính theo tháng thường; bạn mở người đó, bấm <b>Sửa</b> để đổi.</p><p>Vẫn thấy sai, xin gửi cho chúng tôi ngày âm hoặc ngày dương lúc mất, và ngày ứng dụng đang hiện.</p>`],
  ['doi-may', 'Chuyển danh sách sang máy mới', `<ol>
    <li>Trên máy cũ, vào <b>Cài đặt</b>, bấm <b>Sao lưu ra file</b>, rồi gửi file cho chính mình.</li>
    <li>Trên máy mới, tải file về, mở ứng dụng, vào <b>Cài đặt</b>, bấm <b>Khôi phục từ file</b>.</li></ol>
    <p>Cách này dùng được giữa Android và iPhone. Khôi phục sẽ thay toàn bộ danh sách đang có. File không được mã hóa: xin đừng gửi vào nhóm đông người.</p>`],
  ['lay-lai', 'Khôi phục nhầm danh sách', `<p>Vào <b>Cài đặt</b>, bấm <b>Lấy lại danh sách trước đây</b>. Ứng dụng giữ 5 danh sách gần nhất đã bị thay khi khôi phục.</p>`],
  ['mat-may', 'Mất máy hoặc đã gỡ ứng dụng', `<p>Còn file sao lưu thì cài lại ứng dụng rồi bấm <b>Khôi phục từ file</b>. Nếu iPhone cũ có bật Sao lưu iCloud, danh sách nằm trong bản sao lưu đó và trở lại khi bạn khôi phục máy từ iCloud.</p><p>Không có cả hai thì chúng tôi không lấy lại giúp được, vì không giữ bản nào của danh sách.</p>`],
  ['xoa-du-lieu', 'Xóa dữ liệu', `<p>Xóa một người: mở người đó, bấm <b>Xóa ngày giỗ này</b>.</p>
    <p>Xóa toàn bộ trên Android: vào cài đặt của điện thoại, chọn Ứng dụng, ${NAME}, Bộ nhớ, rồi Xóa dữ liệu; hoặc gỡ ứng dụng. Tên mục có thể hơi khác tùy máy.</p>
    <p>Xóa toàn bộ trên iPhone: xóa hẳn ứng dụng ${NAME} khỏi máy. Bản đã có trong sao lưu iCloud hoặc trên máy tính xin xóa ở nơi đó.</p>
    <p>Chúng tôi không giữ dữ liệu của bạn nên không có gì để xóa ở phía chúng tôi. Ảnh và file bạn đã gửi đi, xin xóa tại nơi đã gửi.</p>`],
];
const help = `<div class="van-ban">
  <h1>Hỗ trợ</h1>
  <nav class="muc-luc" aria-label="Mục lục"><strong>Bạn đang gặp chuyện gì?</strong><ul>${questions.map(([id, q]) => `<li><a href="#${id}">${q}</a></li>`).join('')}</ul></nav>
  <article>
    <p class="mo">Phần lớn chuyện trục trặc nằm ở cài đặt thông báo của điện thoại.${mail ? ` Chưa thấy cách xử lý ở đây, xin viết cho chúng tôi: ${mail}.` : ''}</p>
    ${questions.map(([id, q, a]) => `<section><h2 id="${id}">${q}</h2>${a}</section>`).join('\n    ')}
    <section><h2 id="lien-he">Viết cho chúng tôi</h2><p>${mail ? `Email: ${mail}.` : LATER} Khi viết, xin ghi tên máy, phiên bản Android hoặc iOS và việc bạn đang làm lúc gặp lỗi. Xin đừng gửi kèm file sao lưu nếu không thật cần, vì trong đó có tên và ngày giỗ của gia đình.</p></section>
  </article>
</div>`;

const notFound = `<div class="van-ban"><article><h1>Không có trang này</h1><p class="mo">Đường dẫn có thể đã gõ nhầm hoặc trang đã đổi chỗ.</p><p><a href="${new URL(siteUrl).pathname}">Về trang chính</a>, hoặc xem <a href="${new URL(siteUrl).pathname}${HELP}">trang hỗ trợ</a>.</p></article></div>`;

// ---------------------------------------------------------------- Write
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(path.join(HERE, 'static'), OUT, { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
const write = (file, text) => writeFileSync(path.join(OUT, file), text);
const description = 'Ghi ngày giỗ theo âm lịch một lần, được nhắc trước mỗi năm và gửi lịch giỗ cả năm cho gia đình bằng ảnh chữ to. Cho Android và iPhone, không cần tài khoản.';
write('index.html', page({ file: 'index.html', title: `${NAME}: nhắc ngày giỗ theo âm lịch`, description, className: 'trang-chinh', script,
  body: [hero, yearPicture, reminderSection, cases, film, privacy, closing].join('\n\n') }));
write(POLICY, page({ file: POLICY, title: `Chính sách riêng tư - ${NAME}`, description: `Ứng dụng ${NAME} lưu những gì, ở đâu, và cách xóa.`, body: policyBody() }));
write(HELP, page({ file: HELP, title: `Hỗ trợ - ${NAME}`, description: `Cách xử lý khi không thấy lời nhắc, đổi máy, khôi phục và xóa dữ liệu trong ${NAME}.`, body: help }));
// Served for any address, so its links are absolute.
write('404.html', page({ file: '404.html', title: `Không có trang này - ${NAME}`, description, body: notFound, base: new URL(siteUrl).pathname }));
write('style.css', read('src/theme.css') + read('src/style.css'));
const plain = (file) => read(file).replace(/^import .*$/gm, '').replace(/^export /gm, '');
write('app.js', `(() => {\n${plain('src/gio.js')}\n${plain('src/app.js')}\n})();\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', POLICY, HELP].map((f) => `  <url><loc>${siteUrl}${f}</loc></url>`).join('\n')}\n</urlset>\n`);
write('email.js', read('src/email.js'));
console.log(`dist/ written${missing.length ? `; still missing: ${missing.join(', ')}` : ''}`);
