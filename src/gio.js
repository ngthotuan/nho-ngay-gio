// The memorial in one lunar year, read from the month table (src/lich-am.json). Same rules as the
// app: the regular month of a repeated pair, and day 29 when the month has no day 30.
// tools/check.mjs compares every date with the app's own calculation.
// No words here: each language words the result in src/lang/.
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
