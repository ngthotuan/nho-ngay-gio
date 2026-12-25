// Reads the languages, refuses one that lacks a word, and says where each page lives.
import { LANGUAGES, X_DEFAULT } from './index.mjs';

export const PAGE_KEYS = ['home', 'privacy', 'support'];
/** Only the site's own language has old addresses to keep. */
const OWN_ONLY = ['legacy'];

export const languages = await Promise.all(LANGUAGES.map(async (code) => (await import(`./${code}.mjs`)).default));
export const own = languages[0];
export const fallback = languages.find((l) => l.code === X_DEFAULT) ?? own;

const kind = (v) => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v);

/** Every key of the model, with the same kind of value and lists of the same length, no others. */
function compare(model, other, at, problems) {
  if (kind(model) !== kind(other)) {
    problems.push(other === undefined ? `${at} is missing` : `${at} should be a ${kind(model)}, is a ${kind(other)}`);
  } else if (kind(model) === 'list') {
    if (model.length !== other.length) problems.push(`${at} needs ${model.length} items, has ${other.length}`);
    model.forEach((v, i) => i < other.length && compare(v, other[i], `${at}[${i}]`, problems));
  } else if (kind(model) === 'object') {
    const under = (key) => (at ? `${at}.${key}` : key);
    for (const key of Object.keys(model)) if (at || !OWN_ONLY.includes(key)) compare(model[key], other[key], under(key), problems);
    for (const key of Object.keys(other)) if (!(key in model)) problems.push(`${under(key)} is not a key of src/lang/${own.code}.mjs`);
  } else if (kind(model) === 'string' && model && !other) problems.push(`${at} is empty`);
}

const problems = [];
languages.forEach((lang, i) => {
  const found = [];
  if (i) compare(own, lang, '', found);
  if (lang.code !== LANGUAGES[i]) found.push(`code is "${lang.code}"`);
  // The calendar words come from a function, which also goes to the browser as written.
  if (i && typeof lang.calendar === 'function') compare(own.calendar(), lang.calendar(), 'calendar()', found);
  problems.push(...found.map((text) => `src/lang/${LANGUAGES[i]}.mjs: ${text}`));
});
if (own.path !== '') problems.push(`src/lang/${own.code}.mjs: the first language lives at the root, path ''`);

/** The folder of a page below the site root: "" or ends with a slash. */
export const route = (lang, key) => [lang.path, lang.pages[key]].filter(Boolean).map((part) => `${part}/`).join('');

if (!problems.length) {
  const routes = languages.flatMap((l) => PAGE_KEYS.map((k) => route(l, k)));
  if (new Set(routes).size !== routes.length) problems.push('two pages have the same address: check path and pages in src/lang/');
}
if (problems.length) throw new Error(`the languages are not complete:\n- ${problems.join('\n- ')}`);
