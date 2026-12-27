// Serves dist/ under its GitHub Pages path, the way GitHub Pages does: a folder gives its
// index.html, a folder without the closing slash is redirected, anything unknown gives 404.html.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

import { config } from '../src/config.mjs';

const DIST = path.resolve(import.meta.dirname, '../dist');
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', xml: 'application/xml', json: 'application/json', txt: 'text/plain' };
export const base = new URL(config.siteUrl).pathname;

export async function serve(port = 0) {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    let file = pathname.startsWith(base) ? path.join(DIST, pathname.slice(base.length)) : '';
    if (file && existsSync(file) && statSync(file).isDirectory()) {
      if (!pathname.endsWith('/')) return response.writeHead(301, { location: `${pathname}/` }).end();
      file = path.join(file, 'index.html');
    }
    const found = file.startsWith(DIST) && existsSync(file) && statSync(file).isFile();
    if (!found) file = path.join(DIST, '404.html');
    response.writeHead(found ? 200 : 404, { 'content-type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream' });
    response.end(readFileSync(file));
  });
  await new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', done));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}
