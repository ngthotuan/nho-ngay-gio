// Runs TypeScript modules of the app (a separate, private project) without building it.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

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
