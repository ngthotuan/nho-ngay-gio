// Asks Google Play whether the app's page is open yet. Until Google approves the app the page
// answers 404, and a button leading there would only show visitors an error.
const WAIT_MS = 10_000;

/** true: open. false: not open yet. Throws when Google Play gives no clear answer. */
export async function isOpen(url, get = fetch) {
  if (!url) return false;
  let answer = '';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      // The app is offered in Vietnam only, so ask as a visitor from there.
      const { status } = await get(`${url}&hl=vi&gl=VN`, { signal: AbortSignal.timeout(WAIT_MS) });
      if (status === 200) return true;
      if (status === 404) return false;
      answer = `status ${status}`;
    } catch (error) {
      answer = error.message;
    }
  }
  throw new Error(`cannot tell whether the Google Play page is open: ${answer}`);
}
