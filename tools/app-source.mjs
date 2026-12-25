// Runs TypeScript modules of the app (a separate, private project) without building it.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

/** The names of the blanks, the same in every language; build.mjs fills them. */
const BLANKS = { name: 'TÊN NHÀ PHÁT TRIỂN', email: 'EMAIL LIÊN HỆ', policyDate: 'NGÀY HIỆU LỰC', address: 'ĐỊA CHỈ' };
const blank = (key) => `<mark>[${BLANKS[key]}]</mark>`;

/**
 * The app's policy in one language with its publisher details as blanks: this repository is public.
 * Vietnamese is the page the app project publishes; the others are written from the words the app
 * shows.
 */
export function policySource(root, code) {
  const load = appSource(root);
  const { publisher } = load('src/config');
  // Every form a detail can take: as in the config, and as the language writes it (the date).
  const forms = [publisher];
  let body;
  if (code === 'vi') {
    body = readFileSync(path.join(root, 'docs/phat-hanh/chinh-sach-rieng-tu.html'), 'utf8').match(/<body>([\s\S]*)<\/body>/)[1].trim();
  } else {
    const { privacyPolicyIn, publisherIn } = load('src/legal/privacyPolicy');
    const policy = privacyPolicyIn?.(code);
    if (!policy?.blocks) throw new Error(`the app has no privacyPolicyIn('${code}') in src/legal/privacyPolicy.ts`);
    forms.push(publisherIn(code, publisher));
    body = policyHtml(policy);
  }
  for (const values of forms) {
    for (const key of Object.keys(BLANKS)) {
      if (values[key]) body = body.replaceAll(values[key], blank(key));
    }
  }
  return `${body}\n`;
}

/** The app's policy structure as HTML, shaped like the published Vietnamese page. */
function policyHtml({ title, byline, blocks, contact }) {
  const text = (s) => s
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\{(name|email|policyDate|address)\}/g, (_, key) => blank(key));
  const out = [`<h1>${text(title)}</h1>`, `<p>${byline.map(text).join(' ')}</p>`];
  let open = '';
  const close = () => {
    if (open) out.push(open === 'table' ? '</tbody>\n</table>' : '</ul>');
    open = '';
  };
  for (const block of blocks) {
    if (block.kind === 'bullet') {
      if (open !== 'list') { close(); out.push('<ul>'); open = 'list'; }
      out.push(`<li>${text(block.text)}</li>`);
    } else if (block.kind === 'tableHeader') {
      close();
      open = 'table';
      out.push(`<table>\n<thead><tr><th scope="col">${text(block.name)}</th><th scope="col">${text(block.text)}</th></tr></thead>\n<tbody>`);
    } else if (block.kind === 'row') {
      if (open !== 'table') throw new Error('policy: a table row without a tableHeader');
      out.push(`<tr><td>${text(block.name)}</td><td>${text(block.text)}</td></tr>`);
    } else if (block.kind === 'heading' || block.kind === 'paragraph') {
      close();
      const tag = block.kind === 'heading' ? 'h2' : 'p';
      out.push(`<${tag}>${text(block.text)}</${tag}>`);
    } else throw new Error(`policy: unknown block ${block.kind}`);
  }
  close();
  out.push(`<h2>${text(contact.title)}</h2>`, `<p>${contact.lines.map(text).join('<br>\n')}</p>`);
  return out.join('\n');
}

export function appSource(root) {
  const ts = createRequire(path.join(root, 'package.json'))('typescript');
  const cache = new Map();
  const load = (file) => {
    const full = [`${file}.ts`, path.join(file, 'index.ts')].map((f) => path.join(root, f)).find(existsSync);
    if (!full) throw new Error(`${file} is not in the app`);
    if (cache.has(full)) return cache.get(full).exports;
    const module = { exports: {} };
    cache.set(full, module);
    const code = ts.transpileModule(readFileSync(full, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const dir = path.dirname(path.relative(root, full));
    new Function('exports', 'require', 'module', code)(module.exports, (id) => load(path.join(dir, id)), module);
    return module.exports;
  };
  return load;
}
