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
  /* the hours of today's parts, after they were divided again */
  const c = await st.get('cfg', { type: 'json' }); if (!c || !c.on) return J({ ok: 1 });
  const { day, min } = local(new Date(), c.tz), P = await plan(st, c, day, min), S = await st.get('state/' + day, { type: 'json' });
  return J({ ok: 1, day, k: c.ts.join(), times: times(c, P, openParts(S, c.ts.length)) });
}
export function local(now, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const mn = t => +t.slice(0, 2) * 60 + +t.slice(3), hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const r5 = m => Math.round(m / 5) * 5;
/* the day's plan of notifications: {k: the hours it was made for, next: minute of the next one (null = no more), T: the last one, f: the part it was for, re: the hours were divided again} */
async function plan(st, cfg, day, min) {
  const k = cfg.ts.join(), P = await st.get('plan/' + day, { type: 'json' }); if (P && P.k === k) return P;
  const a = cfg.ts.map(mn).filter(m => m > min - 20); return { k, next: a.length ? a[0] : null, T: null, f: null, re: 0 };
}
const openParts = (S, n) => Array.from({ length: n }, (_, i) => i).filter(i => !(S && S.n === n && S.done[i]));
/* the hour of every part as it stands now – shown on the journey page */
function times(cfg, P, O) {
  const t = cfg.ts.map(mn), end = t[t.length - 1]; if (!P.re) return cfg.ts;
  let L = O; if (P.T !== null && O[0] === P.f) { t[O[0]] = P.T; L = O.slice(1) }
  const a = P.next === null ? end : P.next; L.forEach((p, j) => { t[p] = L.length > 1 ? r5(a + (end - a) * j / (L.length - 1)) : a }); return t.map(hm);
}
/* every 5 minutes. A notification is always for the FIRST part not done yet. When a part was missed, the time left until the day's last hour is divided
   equally between the parts not done; the first and last hours stay as she set them, and the last one is for all the parts left.
   Ahead of the hours (part f before its own hour) → waits for that hour. */
export async function tick(now = new Date()) {
  const st = mk(), cfg = await st.get('cfg', { type: 'json' }); if (!cfg || !cfg.on) return { sent: 0 };
  const { day, min } = local(now, cfg.tz), n = cfg.ts.length, t = cfg.ts.map(mn), end = t[n - 1], P = await plan(st, cfg, day, min); let sent = 0;
  if (P.next === null || min < P.next) return { sent: 0 };
  const S = await st.get('state/' + day, { type: 'json' }), O = openParts(S, n), ok = S && S.n === n, save = () => st.setJSON('plan/' + day, P); if (!O.length) return { sent: 0 };
  const f = O[0], last = P.next >= end, T = min - P.next > 20 ? min : P.next;
  if (T - end > 20) { P.next = null; await save(); return { sent: 0 } }
  if (!last && T < t[f]) { P.next = t[f]; await save(); return { sent: 0 } }
  const again = P.f === f; P.T = T; P.f = f;
  if (last) P.next = null;
  else if (T <= t[f] && f < n - 1) P.next = t[f + 1];
  else { const lo = Math.min(45, (end - t[0]) / Math.max(1, n - 1)); P.re = 1; P.next = O.length > 1 ? r5(T + Math.max(lo, (end - T) / (O.length - 1))) : end; if (end - P.next < lo) P.next = end }
  await save();
  const r = await st.set(`sent/${day}/${T}`, '1', { onlyIfNew: true });
  if (!(r && r.modified === false)) {
    const k = await keys(st), nx = P.next === null ? '' : ` · ההתראה הבאה ב־${hm(P.next)}`;
    const p = last && O.length > 1 ? { title: `נשארו ${O.length} חלקים להיום${ok ? ` · ${S.m * O.length} דקות` : ''}`, body: `${O.length === n ? 'כל החלקים של היום' : 'חלקים ' + O.map(i => i + 1).join(', ')} – לחצי כדי להשלים את כולם ברצף`, url: '/?part=all', tag: 'journey' }
      : { title: `חלק ${f + 1} מתוך ${n}${ok ? ` · ${S.m} דקות` : ''}`, body: O.length === 1 ? 'החלק האחרון להיום – לחצי כדי להתחיל' : T > t[f] ? (again ? 'החלק הזה עוד לא בוצע' : 'לחצי כדי להתחיל') + nx : 'המסע היומי מחכה לך – לחצי כדי להתחיל', url: `/?part=${f + 1}`, tag: 'journey' };
    for (const b of (await st.list({ prefix: 'sub/' })).blobs) {
      const sub = await st.get(b.key, { type: 'json' }); if (!sub) continue;
      try { const s = await send(sub, p, k); if (s === 404 || s === 410) await st.delete(b.key); else if (s < 300) sent++; else console.log('push status', s) } catch (e) { console.log('push error', e && e.message) }
    }
  }
  /* yesterday's leftovers */
  for (const pre of ['sent/', 'state/', 'plan/']) for (const b of (await st.list({ prefix: pre })).blobs) if (b.key.slice(pre.length, pre.length + 10) < day) await st.delete(b.key);
  return { sent };
}
