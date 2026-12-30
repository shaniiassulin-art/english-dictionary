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
    await st.setJSON(k, { ...(o && o.n === d.length && o.u ? { u: o.u } : {}), n: d.length, done: d, m: Math.min(180, Math.max(1, Math.round(+b.state.m || 10))) });
  }
  if (b.test && sub) { if (!await st.get(id)) return J({ err: 'nosub' }, 404); const s = await send(sub, { title: 'ככה תיראה ההתראה 🔔', body: 'לחיצה פותחת את המסע היומי', url: '/?part=now', tag: 'test' }, await keys(st)); return J({ ok: s < 300 ? 1 : 0, status: s }) }
  /* the hours of today's parts, after they were divided again */
  const c = await st.get('cfg', { type: 'json' }); if (!c || !c.on) return J({ ok: 1 });
  const { day, min } = local(new Date(), c.tz), P = await plan(st, c, day, min), S = await dayState(st, c, day);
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
/* answers from the widget that the site hasn't taken in yet: wa/<question id> = {i,c,t,ms,q}; their time counts for the day's parts right away */
/* Dec 31: the widget is off (the site has the same switch, WGON) – it gets no questions, its answers are not kept and don't count for the day */
export const WGOFF_S = process.env.WGON !== '1';
export async function answers(st) { if (WGOFF_S) return []; const L = []; for (const b of (await st.list({ prefix: 'wa/' })).blobs) { const x = await st.get(b.key, { type: 'json' }); if (x) L.push(x) } return L }
const H5 = 5 * 3600e3;
async function dayState(st, cfg, day, A) {
  let S = await st.get('state/' + day, { type: 'json' }); const n = cfg.ts.length; A = (A || await answers(st)).filter(x => local(new Date(x.t - H5), cfg.tz).day === day);
  if (!A.length && (!S || S.n === n)) return S;
  if (!S || S.n !== n) { const Q = await st.get('wq', { type: 'json' }); S = { n, m: Q && Q.n === n && Q.m || 10, done: Array(n).fill(0) } }
  const u = Array.from({ length: n }, (_, i) => S.done[i] ? S.m * 6e4 : (S.u || [])[i] || 0); let ms = A.reduce((a, x) => a + (x.ms || 0), 0);
  for (let i = 0; i < n && ms > 0; i++) if (!S.done[i]) { const g = Math.min(ms, Math.max(0, S.m * 6e4 - u[i])); u[i] += g; ms -= g; if (u[i] >= S.m * 6e4 - 1) S.done[i] = 1 }
  return { ...S, u };
}
const str = (x, n) => String(x == null ? '' : x).slice(0, n);
const cleanQ = x => x && Array.isArray(x.o) && x.o.length === 4 && x.a >= 0 && x.a < 4 ? { k: str(x.k, 120), s: +x.s || 0, t: x.t === 'he' ? 'he' : 'en', q: str(x.q, 400), o: x.o.map(o => str(o, 40)), w: (Array.isArray(x.w) ? x.w : []).slice(0, 4).map(o => str(o, 40)), a: +x.a, en: str(x.en, 400), he: str(x.he, 400), e: str(x.e, 60), m: str(x.m, 120), kn: x.kn ? 1 : 0, src: str(x.src, 12) } : null;
const cleanItem = x => { const q = cleanQ(x); return q && /^[\w-]{5,60}$/.test(x.i || '') && /^\d{4}-\d\d-\d\d$/.test(x.d || '') ? { i: x.i, d: x.d, ...q } : null };
const cleanGrp = x => x && /^[\w-]{5,60}$/.test(x.g || '') && Array.isArray(x.v) ? { g: x.g, b: Math.max(0, Math.min(99, +x.b || 0)), r: x.r === 2 ? 2 : 1, n: x.n ? 1 : 0, ty: x.ty === 0 ? 0 : 1, v: x.v.slice(0, 3).map(cleanQ).filter(Boolean) } : null;
/* the questions left, in order: the reviews, then the new words' round 1, then round 2 once round 1 is all right. A miss comes again at the end of its round with its next question */
function queue(Q, A, day) {
  const by = new Map(A.map(x => [x.i, x])), rev = (Q.items || []).filter(x => x.d <= day && !by.has(x.i)), R = { 1: [], 2: [] }; let typed = 0;
  for (const g of Q.L || []) { if (!g.v.length) continue; let n = g.b, ok = false, last = 0; for (; by.has(g.g + '_' + n); n++) { const x = by.get(g.g + '_' + n); last = x.t; if (x.c === x.q.a) ok = true } if (ok) { if (g.r === 2 && g.ty !== 0) typed++; continue }
    R[g.r].push({ i: g.g + '_' + n, r: g.r, nw: g.r === 1 && g.n && n === g.b ? 1 : 0, ty: g.ty !== 0 ? 1 : 0, last, ...g.v[n % g.v.length] }) }
  const s = L => L.sort((a, b) => a.last - b.last); return { rev, r1: s(R[1]), r2: s(R[2]), typed };
}
/* minutes of every part of the day, as the site knows them (never less than what is saved) */
async function saveState(st, p) {
  if (!/^\d{4}-\d\d-\d\d$/.test(p.day || '')) return; const n = Math.min(12, Math.max(1, +p.n || 6)), m = Math.min(180, Math.max(1, Math.round(+p.m || 10))), u = Array.from({ length: n }, (_, i) => Math.max(0, +(p.u || [])[i] || 0)), k = 'state/' + p.day, o = await st.get(k, { type: 'json' });
  const same = o && o.n === n, uu = u.map((v, i) => Math.max(v, same && o.u && o.u[i] || 0));
  await st.setJSON(k, { n, m, u: uu, done: uu.map((v, i) => v >= m * 6e4 - 1 || (same && o.done[i]) ? 1 : 0) });
}
/* the chosen word as the widget showed it: when the options changed meanwhile, the answer is still read by its word, not by its place */
function byWord(q, x) { const o = str(x.o, 40); let c = +x.c; if (!(c >= 0 && c < 4)) return null; if (!o || q.o[c] === o) return { q, c }; const j = q.o.indexOf(o); if (j >= 0) return { q, c: j };
  const right = x.ok ? 1 : 0; if (right) return { q, c: q.a }; c = q.a === c ? (c + 1) % 4 : c; const oo = q.o.slice(), w = q.w.slice(); oo[c] = o; w[c] = o; return { q: { ...q, o: oo, w }, c } }
/* the widget: GET = the questions left for today + where the day stands; POST {a:[{i,c,t,ms}]} = answers. The site: GET ?take=1 = the answers, POST {ack,pub} = taken in + the new questions */
export async function widget(req, now = new Date()) {
  if (WGOFF_S) return new URL(req.url).searchParams.get('take') ? J({ answers: [] }) : J({ ready: 0, off: 1, ok: 1 });
  const st = mk(), url = new URL(req.url), cfg0 = await st.get('cfg', { type: 'json' });
  if (req.method === 'POST') {
    const txt = await req.text(); if (txt.length > 300000) return J({ err: 'big' }, 413); let b; try { b = JSON.parse(txt) } catch { return J({ err: 'json' }, 400) }
    if (Array.isArray(b.a)) { const Q = await st.get('wq', { type: 'json' }), find = i => { const q = (Q && Q.items || []).find(x => x.i === i); if (q) return q; const m = /^(.+)_(\d+)$/.exec(String(i || '')), g = m && (Q && Q.L || []).find(x => x.g === m[1] && x.v.length); return g && +m[2] >= g.b && +m[2] < g.b + 60 ? { i, r: g.r, ...g.v[+m[2] % g.v.length] } : null }; let n = 0;
      for (const x of b.a.slice(0, 60)) { const q0 = find(x && x.i), bw = q0 && byWord(q0, x); if (!bw) continue; const { q, c } = bw; const t = Math.min(now.getTime(), Math.max(now.getTime() - 3 * 864e5, +x.t || now.getTime())); await st.setJSON('wa/' + q.i, { i: q.i, c, t, ms: Math.min(6e4, Math.max(0, +x.ms || 0)), q }, { onlyIfNew: true }); n++ } if (!b.pub) return status(st, cfg0, now) }
    /* a review was just answered in the site: it leaves the widget's questions at once, with the day's minutes (a small message, sent after every answer) */
    const f = b.off; if (f && Array.isArray(f.ids)) { const Q = await st.get('wq', { type: 'json' }), ids = new Set(f.ids.slice(0, 300)); if (!Q || Q.day !== f.day) return J({ ok: 0 });
      Q.items = (Q.items || []).filter(x => !ids.has(x.i)); for (const c of ['typ', 'tn', 'rev', 'na', 'nar']) if (f[c] != null) Q[c] = +f[c] || 0; await st.setJSON('wq', Q); await saveState(st, f); return J({ ok: 1 }) }
    const p = b.pub, keep = [];
    if (p && Array.isArray(p.items) && /^\d{4}-\d\d-\d\d$/.test(p.day || '')) {
      const n = Math.min(12, Math.max(1, +p.n || 6)), m = Math.min(180, Math.max(1, Math.round(+p.m || 10)));
      /* a question that was already given stays as it is (same sentence, same options, same order), whichever device sends it again; f = changed on purpose (the sentence was fixed) or on screen in the site */
      const was = new Map(((await st.get('wq', { type: 'json' }) || {}).items || []).map(x => [x.i, x])), one = x => { const q = cleanItem(x), o = q && was.get(q.i); if (!o || x.f) return q; if (o.q !== q.q || o.o.join('|') !== q.o.join('|')) keep.push(o); return { ...o, d: q.d } };
      const c = cleanCfg({ ts: p.ts, tz: p.tz, on: 0 });
      await st.setJSON('wq', { items: p.items.slice(0, 160).map(one).filter(Boolean), n, m, day: p.day, ts: c && c.ts, tz: c && c.tz, L: (Array.isArray(p.L) ? p.L : []).slice(0, 60).map(cleanGrp).filter(Boolean), sort: +p.sort || 0, typ: +p.typ || 0, tn: p.tn == null ? null : +p.tn || 0, na: +p.na || 0, nar: +p.nar || 0, rev: +p.rev || 0 });
      await saveState(st, p);
      for (const i of (Array.isArray(b.ack) ? b.ack : []).slice(0, 400)) if (/^[\w-]{5,60}$/.test(i)) await st.delete('wa/' + i);
    }
    return J({ ok: 1, keep });
  }
  if (req.method !== 'GET') return J({ err: 'method' }, 405);
  if (url.searchParams.get('take')) return J({ answers: await answers(st) });
  return status(st, cfg0, now);
}
/* step: rev (choosing reviews) · new (new words, choosing) – both in the widget; sort · choose (no ready question) · typ · rest = to do in the app; done */
async function status(st, cfg0, now) {
  const A = await answers(st), Q = await st.get('wq', { type: 'json' }); if (!Q) return J({ ready: 0 });
  const cfg = cfg0 || { ts: Q.ts || ['09:00'], tz: Q.tz || 'Asia/Jerusalem', on: false }, day = local(new Date(now.getTime() - H5), cfg.tz).day, n = cfg.ts.length, S = await dayState(st, cfg, day, A), same = Q.day === day;
  const W = queue(Q, A, day), O = openParts(S, n), m = S ? S.m : Q.m, f = O.length ? O[0] : -1, P = cfg.on ? await plan(st, cfg, day, local(now, cfg.tz).min) : null, T = P ? times(cfg, P, O) : cfg.ts;
  const sort = same ? Q.sort || 0 : -1, L = [...W.rev, ...(W.r1.length ? W.r1 : W.r2)], nl = W.r1.length + W.r2.length;
  const typ = Q.typ + W.typed + W.r2.filter(x => x.ty).length;
  const ch = Q.na ? [['choose', Q.na]] : [], so = sort ? [['sort', sort]] : [];
  /* reviews that have no ready question for the widget come before the sorting, like in the journey */
  const app = [...(Q.nar && same ? [...ch, ...so] : [...so, ...ch]), ...(typ || sort ? [['typ', typ]] : []), /* the last step = the reviews of the new words: also while some are still being learned */ ...(Q.rev || sort || nl || W.typed || (Q.tn == null ? typ : Q.tn) ? [['rest', Q.rev]] : [])];
  const step = W.rev.length ? 'rev' : nl ? 'new' : app.length ? app[0][0] : 'done';
  return J({ ready: 1, day, n, m, part: f + 1, leftMin: f < 0 ? 0 : Math.max(0, Math.ceil((m * 6e4 - ((S && S.u || [])[f] || 0)) / 6e4)), doneParts: n - O.length, next: O.length > 1 ? [O[1] + 1, T[O[1]]] : null, step, left: W.rev.length + nl, rl: W.rev.length, nl, app, items: L.slice(0, 24).map(({ i, s, t, q, o, a, en, he, e, m, r, nw }) => ({ i, s: r ? 0 : s || 0, /* the review's number, 0 = a new word */ t, q, o, a, en, he, e, m, r: r || 0, nw: nw || 0 })) });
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
  const S = await dayState(st, cfg, day), O = openParts(S, n), ok = S && S.n === n, save = () => st.setJSON('plan/' + day, P); if (!O.length) return { sent: 0 };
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
