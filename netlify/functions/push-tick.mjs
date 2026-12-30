import { tick } from '../lib/core.mjs';
export default async () => { const r = await tick(); if (r.sent) console.log('sent', r.sent); return new Response('ok') };
// UTC; the hours cover 05:00–01:00 in Israel, the exact times are checked in her time zone
export const config = { schedule: '*/5 2-22 * * *' };
