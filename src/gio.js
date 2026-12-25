// The memorial in one lunar year, read from the month table (src/lich-am.json). Same rules as the
// app: the regular month of a repeated pair, and day 29 when the month has no day 30.
// tools/check.mjs compares every date with the app's own calculation.
export const MONTHS = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
export const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const DAY = 86400000;

export function memorial(table, day, month, year) {
  const entry = table[year];
  if (!entry) return null;
  const [, , length, start] = entry.months.find(([m, leap]) => m === month && !leap);
  const lunarDay = Math.min(day, length);
  return {
    year,
    yearName: entry.name,
    askedDay: day,
    lunarDay,
    month,
    twoMonths: entry.months.some(([m, leap]) => m === month && leap),
    // Counted in UTC, so the visitor's time zone cannot move the day.
    date: new Date(Date.parse(start) + (lunarDay - 1) * DAY),
  };
}

/** The next memorials from a day on ("2026-12-25"), one per lunar year. */
export function upcoming(table, day, month, from, count) {
  return Object.keys(table)
    .map((year) => memorial(table, day, month, Number(year)))
    .filter((m) => m.date.getTime() >= Date.parse(from))
    .slice(0, count);
}

/** The next leap month whose regular twin is still ahead, or null. */
export function nextLeapMonth(table, day, from) {
  for (const [year, { months }] of Object.entries(table)) {
    const leap = months.find(([, isLeap]) => isLeap);
    if (leap && memorial(table, day, leap[0], Number(year)).date.getTime() >= Date.parse(from)) return leap[0];
  }
  return null;
}

const two = (n) => String(n).padStart(2, '0');
export const dayMonth = (date) => `${two(date.getUTCDate())}/${two(date.getUTCMonth() + 1)}`;
export const weekday = (date) => WEEKDAYS[date.getUTCDay()];

/** What is worth knowing about this year's date. */
export function note(m, previous) {
  const name = `tháng ${MONTHS[m.month - 1]}`;
  if (m.lunarDay !== m.askedDay) {
    return `Năm ${m.yearName}, ${name} chỉ có ${m.lunarDay} ngày, nên giỗ vào ngày ${m.lunarDay}.`;
  }
  if (m.twoMonths) {
    return `Năm ${m.yearName} có hai ${name}. Ứng dụng tính theo tháng thường, nhà có lệ khác thì đổi được.`;
  }
  if (previous) {
    const p = previous.date;
    const years = m.date.getUTCFullYear() - p.getUTCFullYear();
    if (years === 0) return `Năm dương ${m.date.getUTCFullYear()} có hai lần giỗ này, vì năm âm ngắn hơn năm dương.`;
    if (years === 2) return `Năm dương ${p.getUTCFullYear() + 1} không có lần giỗ này: lần trước rơi vào cuối năm ${p.getUTCFullYear()}, lần sau vào đầu năm ${m.date.getUTCFullYear()}.`;
    const days = Math.round((m.date.getTime() - Date.UTC(p.getUTCFullYear() + 1, p.getUTCMonth(), p.getUTCDate())) / DAY);
    if (days === 0) return 'Trùng ngày dương với năm trước.';
    return `${days < 0 ? 'Sớm' : 'Muộn'} hơn năm trước ${Math.abs(days)} ngày.`;
  }
  return 'Bấm từng năm để xem ngày dương đổi ra sao.';
}
