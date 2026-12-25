// The wall calendar on the front page. The page already shows one date without this script.
// L holds the words of the page's language; build.mjs puts it in front of this file.
import { nextLeapMonth, upcoming } from './gio.js';

const root = document.querySelector('[data-lich]');
if (root) {
  const { table, count } = JSON.parse(document.getElementById('lich-am').textContent);
  const dayField = document.getElementById('ngay');
  const monthField = document.getElementById('thang');
  const page = root.querySelector('.to');
  const pad = root.querySelector('.tap');
  const list = document.querySelector('.cac-nam');
  const noteLine = document.querySelector('.ghi-chu');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
  const unusual = (m) => m.lunarDay !== m.askedDay || m.twoMonths;
  let dates = [];
  let chosen = 0;

  const set = (name, text) => { page.querySelector(`.${name}`).textContent = text; };

  function tear() {
    if (still.matches || !page.animate) return;
    const old = page.cloneNode(true);
    old.classList.add('roi');
    old.setAttribute('aria-hidden', 'true');
    pad.append(old);
    old.animate(
      [
        { transform: 'none', opacity: 1, easing: 'ease-in' },
        { transform: 'perspective(900px) rotateX(16deg) rotate(-2deg) translateY(10px)', opacity: 1, offset: 0.25, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: 'perspective(900px) rotateX(7deg) rotate(-12deg) translate(-46px, 76%)', opacity: 1, offset: 0.8 },
        { transform: 'perspective(900px) rotateX(4deg) rotate(-17deg) translate(-70px, 115%)', opacity: 0 },
      ],
      { duration: 620 },
    ).finished.finally(() => old.remove());
  }

  function show(index, animate) {
    if (animate) tear();
    chosen = index;
    const m = dates[index];
    page.classList.toggle('chu-nhat', m.date.getUTCDay() === 0);
    set('thang-duong', L.solarMonth(m.date));
    set('nam-duong', m.date.getUTCFullYear());
    set('so', m.date.getUTCDate());
    set('thu', L.weekday(m.date));
    set('ngay-am', L.lunarDate(m.lunarDay, m.month));
    set('nam-am', L.yearName(m.yearName));
    const spoken = document.createElement('span');
    spoken.className = 'chi-doc';
    spoken.textContent = `${L.fullDate(m.date)}. `;
    noteLine.replaceChildren(spoken, L.note(m, dates[index - 1]));
    noteLine.classList.toggle('can-biet', unusual(m));
    list.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  }

  function recalculate(animate, pick = () => 0) {
    const next = upcoming(table, Number(dayField.value), Number(monthField.value), today, count);
    if (!next.length) return; // Past the last year of the table: leave the page as it was served.
    dates = next;
    list.replaceChildren(
      ...dates.map((m, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        for (const [name, text] of [['nam', m.date.getUTCFullYear()], ['ngay-duong', L.shortDate(m.date)], ['thu-nho', L.shortWeekday(m.date)]]) {
          const span = document.createElement('span');
          span.className = name;
          span.textContent = text;
          button.append(span, ' ');
        }
        button.addEventListener('click', () => i !== chosen && show(i, true));
        const item = document.createElement('li');
        item.append(button);
        return item;
      }),
    );
    show(Math.max(0, pick(dates)), animate);
  }

  dayField.addEventListener('change', () => recalculate(true));
  monthField.addEventListener('change', () => recalculate(true));
  document.querySelectorAll('[data-thu]').forEach((button) => {
    if (button.dataset.thu === 'nhuan') {
      const month = nextLeapMonth(table, 10, today);
      if (!month) return;
      button.dataset.thu = `10/${month}`;
      button.textContent = L.seeDay(10, month);
    }
    const [askedDay, askedMonth] = button.dataset.thu.split('/').map(Number);
    if (!upcoming(table, askedDay, askedMonth, today, count).some(unusual)) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      const [day, month] = button.dataset.thu.split('/');
      dayField.value = day;
      monthField.value = month;
      root.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'center' });
      recalculate(true, (all) => all.findIndex(unusual));
    });
  });
  recalculate(false);
}
