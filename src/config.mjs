// site.config.json is public. The e-mail is not in it, because robots read public repositories:
// it comes from PUBLISHER_EMAIL (a GitHub secret) or, on this computer, from site.local.json,
// which git ignores: { "email": "...", "app": "path to the app" }
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SITE = path.resolve(import.meta.dirname, '..');
const read = (file) => JSON.parse(readFileSync(path.join(SITE, file), 'utf8'));
const local = existsSync(path.join(SITE, 'site.local.json')) ? read('site.local.json') : {};

export const config = read('site.config.json');
config.publisher.email = (process.env.PUBLISHER_EMAIL || local.email || '').trim();
/** The app's folder on this computer. Not there on GitHub. */
export const appPath = path.resolve(SITE, local.app || 'no-app');
/** Which publisher details Google Play needs and are still empty. */
export const missing = ['name', 'email', 'policyDate'].filter((key) => !config.publisher[key]);
