// Shows the built site on this computer: npm run preview. Opening dist/ as files does not work,
// because a link to a folder only finds its index.html through a server.
import { base, serve } from './serve.mjs';

const { origin } = await serve(Number(process.env.PORT) || 4173);
console.log(`${origin}${base}  (Ctrl+C to stop)`);
