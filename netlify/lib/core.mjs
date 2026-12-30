// Daily-journey notifications. Blobs store "push": keys (made here on first use, never leave the server), sub/<hash>, cfg, state/<day>, sent/<day>/<part>-<time>
import { createHash } from 'node:crypto';
import { getStore, genKeys, send } from './push-lib.mjs';
let mk = () => getStore({ name: 'push', consistency: 'strong' });
export const _store = f => { mk = f };
const HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
let hostOk = u => { try { const x = new URL(u); return x.protocol === 'https:' && HOSTS.test(x.hostname) } catch { return false } };
export const _hosts = f => { hostOk = f };
export const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 32);
export async function keys(st) {
  let k = await st.get('keys', { type: 'json' }); if (k) return k;
  await st.setJSON('keys', genKeys(), { onlyIfNew: true }); return st.get('keys', { type: 'json' });
}
const cleanSub = s => s && typeof s.endpoint === 'string' && s.endpoint.length < 1000 && hostOk(s.endpoint) && s.keys && /^[\w-]{20,200}$/.test(s.keys.p256dh || '') && /^[\w-]{10,60}$/.test(s.keys.auth || '') ? { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } } : null;
const cleanCfg = c => {
  if (!c || !Array.isArray(c.ts) || !c.ts.length || c.ts.length > 12 || !c.ts.every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) return null;
  let tz = String(c.tz || ''); try { new Intl.DateTimeFormat('en', { timeZone: tz }) } catch { tz = 'Asia/Jerusalem' }
  return { ts: c.ts, tz, on: !!c.on, t: +c.t || 0 };
};
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function api(req) {
  const st = mk();
  if (req.method === 'GET') return J({ key: (await keys(st)).publicKey });
  if (req.method !== 'POST') return J({ err: 'method' }, 405);
  const txt = await req.text(); if (txt.length > 6000) return J({ err: 'big' }, 413);
  let b; try { b = JSON.parse(txt) } catch { return J({ err: 'json' }, 400) }
  const sub = cleanSub(b.sub), id = sub && 'sub/' + hash(sub.endpoint);
  if (b.sub && !sub) return J({ err: 'sub' }, 400);
  if (sub && b.off) { await st.delete(id); return J({ ok: 1 }) }
  if (sub && !b.test) { const L = (await st.list({ prefix: 'sub/' })).blobs; if (L.length >= 10 && !L.some(x => x.key === id)) return J({ err: 'many' }, 429); await st.setJSON(id, sub) }
  const cfg = cleanCfg(b.cfg);
  if (cfg) { const old = await st.get('cfg', { type: 'json' }); if (!old || cfg.t >= old.t) await st.setJSON('cfg', cfg) }
  if (b.state && /^\d{4}-\d\d-\d\d$/.test(b.state.day || '') && Array.isArray(b.state.done)) {
    const k = 'state/' + b.state.day, o = await st.get(k, { type: 'json' }), d = b.state.done.slice(0, 12).map(x => x ? 1 : 0);
    if (o && o.n === d.length) o.done.forEach((v, i) => { if (v) d[i] = 1 });
    await st.setJSON(k, { n: d.length, done: d, m: Math.min(180, Math.max(1, Math.round(+b.state.m || 10))) });
  }
  if (b.test && sub) { if (!await st.get(id)) return J({ err: 'nosub' }, 404); const s = await send(sub, { title: 'ככה תיראה ההתראה 🔔', body: 'לחיצה פותחת את המסע היומי', url: '/?part=now', tag: 'test' }, await keys(st)); return J({ ok: s < 300 ? 1 : 0, status: s }) }
  return J({ ok: 1 });
}
export function local(now, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
/* every 5 minutes: at each hour that has come (up to 20 minutes ago, once) – the FIRST part not done yet; at the day's last hour – all the parts left.
   Nothing when she is ahead (every part up to this hour is done). */
export async function tick(now = new Date()) {
  const st = mk(), cfg = await st.get('cfg', { type: 'json' }); if (!cfg || !cfg.on) return { sent: 0 };
  const { day, min } = local(now, cfg.tz), n = cfg.ts.length, due = cfg.ts.map((t, i) => ({ t, i, d: min - (+t.slice(0, 2) * 60 + +t.slice(3)) })).filter(x => x.d >= 0 && x.d < 20);
  if (!due.length) return { sent: 0 };
  const S = await st.get('state/' + day, { type: 'json' }); let sent = 0;
  for (const x of due) {
    const ok = S && S.n === n, open = Array.from({ length: n }, (_, i) => i).filter(i => !(ok && S.done[i])), f = open[0], all = x.i === n - 1 && open.length > 1;
    if (f === undefined || f > x.i) continue;
    const r = await st.set(`sent/${day}/${x.i}-${x.t.replace(':', '')}`, '1', { onlyIfNew: true }); if (r && r.modified === false) continue;
    const k = await keys(st);
    const p = all ? { title: `נשארו ${open.length} חלקים להיום${ok ? ` · ${S.m * open.length} דקות` : ''}`, body: `${open.length === n ? 'כל החלקים של היום' : 'חלקים ' + open.map(i => i + 1).join(', ')} – לחצי כדי להשלים את כולם ברצף`, url: '/?part=all', tag: 'journey' }
      : { title: `חלק ${f + 1} מתוך ${n}${ok ? ` · ${S.m} דקות` : ''}`, body: open.length === 1 ? 'החלק האחרון להיום – לחצי כדי להתחיל' : f < x.i ? 'החלק הזה עוד לא בוצע – לחצי כדי להתחיל' : 'המסע היומי מחכה לך – לחצי כדי להתחיל', url: `/?part=${f + 1}`, tag: 'journey' };
    for (const b of (await st.list({ prefix: 'sub/' })).blobs) {
      const sub = await st.get(b.key, { type: 'json' }); if (!sub) continue;
      try { const s = await send(sub, p, k); if (s === 404 || s === 410) await st.delete(b.key); else if (s < 300) sent++; else console.log('push status', s) } catch (e) { console.log('push error', e && e.message) }
    }
  }
  /* yesterday's leftovers */
  for (const pre of ['sent/', 'state/']) for (const b of (await st.list({ prefix: pre })).blobs) if (b.key.slice(pre.length, pre.length + 10) < day) await st.delete(b.key);
  return { sent };
}
