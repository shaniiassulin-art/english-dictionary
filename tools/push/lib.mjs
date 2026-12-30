// bundled into netlify/lib/push-lib.mjs (npx esbuild, see CLAUDE.md) so the site needs no package.json / install step
export { getStore } from '@netlify/blobs';
import { generateVAPIDKeys, generateRequestDetails } from 'web-push';
export const genKeys = () => generateVAPIDKeys();
export async function send(sub, payload, keys) {
  const d = generateRequestDetails(sub, JSON.stringify(payload), { TTL: 3600, urgency: 'high', contentEncoding: 'aes128gcm', vapidDetails: { subject: 'https://amirnet-dictionary.netlify.app', publicKey: keys.publicKey, privateKey: keys.privateKey } });
  const r = await fetch(d.endpoint, { method: 'POST', headers: d.headers, body: d.body });
  return r.status;
}
