/* ================= 🎯 אמירנט: exam practice + active word learning =================
   Data (src/amiram.json → amiram.json next to the page, fetched when the section opens):
   q[id] = {t:'sc'|'rs'|'rc', q, o[4], a (1-4), he (Hebrew translation), oh[4] (Hebrew of each option, with the book's notes),
            ex (book explanation, rc), x (passage id, rc), my (her circled answer in the book), gl [[en,he]] (her glosses in the book)}
   x[id] = {l:[lines, '' = new paragraph], gl}; s = [{id,t,u,ids}] units in book order.
   State AMS (localStorage dictAm, synced as field "am"):
     a[qid] = {h:[[choice,ok,ms,time]], r:[reason codes], n:'her note', box, due, t}   – attempts and the mistakes notebook
     w[key] = {e,h,c (context),src,st (stage 0-6),due,as (association),my (her sentence),ok,bad,t}   – the word workshop
     n = new words per day, nd = {day: count}
   Gemini answers (method explanations, mistake analysis, associations) are cached on the device only (dictAmAi). */
const AMSRC=['amiram.json','https://cdn.jsdelivr.net/gh/shaniiassulin-art/english-dictionary@main/amiram.json','https://raw.githubusercontent.com/shaniiassulin-art/english-dictionary/main/amiram.json'];
let AMD=null,AMDP=null;
function amLoad(){if(AMD)return Promise.resolve(AMD);if(AMDP)return AMDP;
  AMDP=(async()=>{for(const u of AMSRC){try{const r=await fetch(u+(u==='amiram.json'?'?v='+AMV:''));if(r.ok){AMD=await r.json();return AMD}}catch(e){}}AMDP=null;throw 0})();return AMDP}
const AMV='7';
let AMS={a:{},w:{},n:8,nd:{},t:0};try{Object.assign(AMS,JSON.parse(LS.get('dictAm')||'{}'))}catch(e){}
try{setTimeout(()=>{amFixW&&amFixW();try{wLrUnmark()}catch(e){}try{wLrBack()}catch(e){}try{wR1Release()}catch(e){}try{wLearnedSync()}catch(e){}},0)}catch(e){}
function amSave(){if(JVR)return;AMS.t=Date.now();LS.set('dictAm',JSON.stringify(AMS));dirty()}
let AMAI={};try{AMAI=JSON.parse(LS.get('dictAmAi')||'{}')}catch(e){}
const AMAIS=pObj('amai',AMAI,'dictAmAi',5000),amAiSave=AMAIS.save;let AMAIOK=false;const AMAIR=AMAIS.ready.then(()=>{AMAIOK=true;/* read after the first draw (slow storage): draw again with the ready answers */Promise.all(PREADYS).then(()=>{try{if(window.BOOTED&&S&&(S.screen==='amq'||S.screen==='amwl'))amRedrawKeep()}catch(e){}})});
/* once (Oct 30, her request): all solved questions and simulations start again from zero; mistakes are handled on the spot, no retry list */
/* the one-time reset of question attempts (Oct 30) has a FIXED time. It used to run again on any device / browser whose storage was empty (iPhone clears a site's storage after days without a visit, the home-screen app has its own storage), set the reset time to "now" and so wiped every answer on all devices at the next sync (Nov 20, her report: answered questions came back in the journey) */
const AR0=Date.parse('2026-10-30T14:00:00+02:00');
if(!LS.get('dictAmReset1')){LS.set('dictAmReset1','1');if(!AMS.ar&&Object.keys(AMS.a||{}).length&&Object.values(AMS.a).every(x=>!(x.h||[]).some(r=>r[3]>AR0))){AMS.ar=AR0;AMS.a={};AMS.ex={};LS.set('dictAm',JSON.stringify(AMS))}}
if(AMS.ar&&AMS.ar!==AR0){AMS.ar=AR0;LS.set('dictAm',JSON.stringify(AMS))}
/* sync merge: per question / per word the newer entry wins; attempt lists are joined */
function jpMerge(p,q){if(!p||!Array.isArray(p.b))return q;if(!q||!Array.isArray(q.b))return p;const nw=(q.t||0)>(p.t||0)?q:p,ol=nw===p?q:p;const byId={};ol.b.forEach(x=>{if(x&&x.id)byId[x.id]=x});
  const b=nw.b.map(x=>{const y=x&&byId[x.id];if(!y)return x;const z={...x};z.d=Math.max(x.d||0,y.d||0);z.used=Math.max(x.used||0,y.used||0);z.go=Math.max(x.go||0,y.go||0)||x.go||y.go||0;
    /* a step really finished on the other copy stays finished (a step skipped there may come back on by itself) */if(!x.done&&y.done&&!y.skip&&!(x.k==='rev2'||x.k==='new'||(x.rl||0)>y.done))z.done=y.done;
    for(const f of ['qs','ws','theme','qt0','qv'])if(z[f]==null&&y[f]!=null)z[f]=y[f];
    /* sorting done on either copy stays (Dec 31): the words that were sorted stay the step's words */if(x.k==='new'){const sx=x.sorted||(x.srt||[]).length,sy=y.sorted||(y.srt||[]).length;if(sy&&!sx&&Array.isArray(y.ws)&&!(x.d>y.d)){for(const f of ['ws','srt','sorted','srn','carry'])if(y[f]!=null)z[f]=y[f]}else if(sx&&sy){z.srt=[...new Set([...(x.srt||[]),...(y.srt||[])])];if(!z.srt.length)delete z.srt;z.sorted=x.sorted||y.sorted;z.srn=Math.max(x.srn||0,y.srn||0)}}
    return z});return{...nw,b}}
function amMerge(a,b){a=a||{};b=b||{};const o={a:{},w:{},n:(b.t||0)>(a.t||0)?b.n||a.n||8:a.n||b.n||8,nd:{},na:(b.t||0)>(a.t||0)?(b.na??a.na):(a.na??b.na),sch:(b.sch&&(!a.sch||b.sch.t>a.sch.t))?b.sch:a.sch,t:Math.max(a.t||0,b.t||0),ar:(a.ar||b.ar)?AR0:0};
  for(const s of [a.a||{},b.a||{}])for(const k in s){const x=s[k],y=o.a[k];
    if(!y){o.a[k]=JSON.parse(JSON.stringify(x));continue}
    const h=[...(y.h||[])];(x.h||[]).forEach(r=>{if(!h.some(z=>z[3]===r[3]))h.push(r)});h.sort((p,q)=>p[3]-q[3]);
    o.a[k]=(x.t||0)>(y.t||0)?{...x,h}:{...y,h}}
  /* per word: the copy with the latest answer (log, or `pt` = a round moved by the round-2 quiz) wins (an old copy whose time was bumped must never erase answers done on another device), then the newest */const lastA=w=>{let m=w&&w.pt||0;(w&&w.log||[]).forEach(r=>{if(r&&r[0]>m)m=r[0]});return m};
  for(const s of [a.w||{},b.w||{}])for(const k in s){const x=s[k],y=o.w[k];if(!y){o.w[k]=x;continue}const lx=lastA(x),ly=lastA(y);if(lx>ly||(lx===ly&&(x.t||0)>(y.t||0)))o.w[k]=x}
  for(const s of [a.nd||{},b.nd||{}])for(const k in s)o.nd[k]=Math.max(o.nd[k]||0,s[k]);
  /* attempts and simulations from before the reset are dropped */
  if(o.ar){for(const k in o.a){const x=o.a[k];x.h=(x.h||[]).filter(r=>r[3]>o.ar);if(!x.h.length&&(x.t||0)<=o.ar)delete o.a[k]}}
  o.js=[a.js,b.js].filter(Boolean).sort()[0];o.tm={};for(const x of [a.tm||{},b.tm||{}])for(const k in x)o.tm[k]=Math.max(o.tm[k]||0,x[k]);o.tx={};for(const x of [a.tx||{},b.tx||{}])for(const k in x)o.tx[k]=Math.max(o.tx[k]||0,x[k]);
  /* day plans: the newer plan gives the steps, but each step keeps the progress made on either device (counts, minutes, started / done) – a device with an old copy that only touched the plan (a skip, a relit step, an extra step) must not erase progress */
  o.jp={};for(const x of [a.jp||{},b.jp||{}])for(const k in x){const y=o.jp[k];o.jp[k]=y?jpMerge(y,x[k]):x[k]}
  for(const f of ['ls','hc','rd','ex','wpa','uw','ka','wga','so']){o[f]={};for(const s of [a[f]||{},b[f]||{}])for(const k in s){const v=s[k],w=o[f][k],tv=Array.isArray(v)?v[1]:v&&v.t||v,tw=Array.isArray(w)?w[1]:w&&w.t||w;if(w===undefined||(tv||0)>(tw||0))o[f][k]=v}}
  if(o.ar)for(const k in o.ex)if((o.ex[k].t||0)<=o.ar)delete o.ex[k];
  /* the open learning round / question session, so another device goes on from the same place (newest wins) */
  /* the answered pages of the last journey steps (Dec 25): both devices' answers together */
  /* the day in parts: the newer hours; per day the newer split, each part keeps the longer time (only when both devices split the day the same way) */
  {const x=a.pn,y=b.pn,v=!x?y:!y?x:(y.t||0)>(x.t||0)?y:x;if(v)o.pn=v}o.pd={};for(const s of [a.pd||{},b.pd||{}])for(const k in s){const x=s[k],y=o.pd[k];if(!y){o.pd[k]=x;continue}const z=(x.t||0)>(y.t||0)?x:y,w=z===x?y:x;o.pd[k]=z.n===w.n?{...z,m:Math.min(z.m,w.m),u:z.u.map((v,i)=>Math.max(v||0,w.u[i]||0))}:z}
  o.jv={};for(const s of [a.jv||{},b.jv||{}])for(const k in s){const y=o.jv[k];if(!y){o.jv[k]={t:s[k].t,L:s[k].L.slice()};continue}const hv=new Set(y.L.map(e=>e.k+'|'+e.t));y.L=y.L.concat(s[k].L.filter(e=>!hv.has(e.k+'|'+e.t))).sort((p,q)=>p.t-q.t);y.t=Math.max(y.t||0,s[k].t||0)}
  jvCap(o.jv);
  {const x=a.rp,y=b.rp;const v=!x?y:!y?x:(y.t||0)>(x.t||0)?y:x;if(v)o.rp=v}
  o.ss={};for(const f of ['ws','aq','fp']){const x=(a.ss||{})[f],y=(b.ss||{})[f];const v=!x?y:!y?x:(y[1]||0)>(x[1]||0)?y:x;if(v)o.ss[f]=v}
  return o}
/* stored words keep their review number in the path they were made in (w.pv: none/1 = full path of 6 reviews, 2 = without the translation reviews);
   mapped once when the path changes (no w.t bump – automatic) */
function amPathVer(w){const want=WTROFF?2:1;
  /* Dec 14 (her "publish" at review 4): a word created after the switch and marked ✓ ("known", st = learned) before its first reload had no pv and was mapped like the old 6-review path (learned 5 → review 4). Words that started after the switch are on the short path. */
  if(w.pv==null&&WTROFF){const L=w.log||[],t0=Math.min(w.add||Infinity,...L.map(r=>r[0]));if(t0>=Date.parse('2026-11-28T00:00:00+02:00')||!L.length&&!(w.st>=4)){w.pv=2;return}}
  const have=w.pv===2?2:1;if(have===want){if(WTROFF&&w.pv!==2)w.pv=2;return}const st=w.st||0;
  if(want===2){const M={4:4,5:4,6:5,7:5};if(M[st]!=null){if(M[st]!==st||st===4)delete w.rv;w.st=M[st];if(w.st>=WMAST)w.due=0}w.pv=2}
  else{const M={4:5,5:7};if(M[st]!=null){w.st=M[st];delete w.rv;if(w.st>=7)w.due=0}w.pv=1}}
function amFixW(){const A=AMS.w||(AMS.w={});for(const k of Object.keys(A)){const w=A[k];if(!w||typeof w!=='object'||typeof w.e!=='string'||!w.e){delete A[k];continue}if(!w.k)w.k=k;amPathVer(w);lrFix(w);lrSkip(w);if(w.st>=1&&w.st<WMAST&&typeof wReplay==='function'){const R=wReplay(w);if(R.known){w.st=WMAST;w.due=0;delete w.rv;delete w.rvh;w.t=amNow()}}if(w.kn&&w.st>1&&w.st<WMAST&&!KNREV.includes(w.st)){w.st=w.st<3?3:WMAST;if(w.st>=WMAST)w.due=0;delete w.rv}if(w.e2hBad&&typeof w.e2hBad!=='number')delete w.e2hBad;if(w.e2hBad===1)delete w.e2hBad;/* a stored Gemini sentence with another meaning of the word (made before senseOk) is dropped – a new one is made (no t bump) */try{if(typeof senseOk==='function'&&DIX){const bad=r=>r&&r.he&&r.src==='ai'&&(!senseOk(w,r.he)||(wOtherMeanings(w).length&&!heHasMean(w,r.he)));if(bad(w.trc))delete w.trc;if(bad(w.rv))delete w.rv}}catch(e){}
  /* Hebrew sentences blanked straight from a book translation (Nov 16 version) could blank the wrong word – dropped, made again */
  if(w.rvh&&!w.rvh.g&&w.rvh.src!=='ai')delete w.rvh;if(typeof w.st!=='number')w.st=0;
  /* a card's word (c:<id>) learns that card's single meaning – older entries could hold all the meanings joined */
  const c=String(w.k).startsWith('c:')&&typeof W!=='undefined'&&W[String(w.k).slice(2)];if(c){if(c.h[0]&&w.h!==c.h[0])w.h=c.h[0];if(!w.src||!String(w.src).startsWith('dict:'))w.src='dict:'+c.id}
  else if(/ · /.test(w.h||'')&&typeof W!=='undefined'){try{const cc=wCard(w);if(cc&&cc.h[0])w.h=cc.h[0]}catch(e){}}}
  /* the same card learned twice (an older word entry + its c:<id> entry): one path only */
  if(typeof W!=='undefined')for(const k of Object.keys(A)){if(String(k).startsWith('c:'))continue;const w=A[k];let cid=w.src&&String(w.src).startsWith('dict:')?String(w.src).slice(5):null;
    if(!cid){try{const cc=wCard(w);cid=cc&&cc.id}catch(e){}}const c=cid&&A['c:'+cid];if(!c||c===w)continue;
    if(w.st>c.st||(w.st===c.st&&(w.t||0)>(c.t||0)))Object.assign(c,{st:w.st,due:w.due,ok:Math.max(w.ok||0,c.ok||0),bad:Math.max(w.bad||0,c.bad||0)});
    c.log=[...(c.log||[]),...(w.log||[])].sort((a,b)=>a[0]-b[0]).slice(-40);c.as=c.as||w.as;c.used=[...new Set([...(c.used||[]),...(w.used||[])])].slice(-24);c.t=Math.max(w.t||0,c.t||0);delete A[k]}}
function amApply(m){AMS=Object.assign({a:{},w:{},n:8,nd:{}},m||{});try{uwSync()}catch(e){}amFixW();LS.set('dictAm',JSON.stringify(AMS));amTakeSess();setTimeout(()=>{try{wLearnedSync();wKnownTrim()}catch(e){}},0)}
/* a session saved later on another device replaces this device's copy (not while it is open on this screen) */
function amTakeSess(force){const ss=AMS.ss||{};try{
  const w=ss.ws;if(w&&(w[1]||0)>(+LS.get('dictAmWsT')||0)&&(force||S.screen!=='amwl'&&!(S.screen==='quiz'&&/^JW/.test(String(S.active||''))))){WS=w[0];LS.set('dictAmWs',JSON.stringify(WS));LS.set('dictAmWsT',String(w[1]))}
  const q=ss.aq;if(q&&(q[1]||0)>(+LS.get('dictAmQT')||0)&&(force||S.screen!=='amq')){AQ=q[0];LS.set('dictAmQ',JSON.stringify(AQ));LS.set('dictAmQT',String(q[1]))}
  const f=ss.fp;if(f&&(f[1]||0)>(+LS.get('dictAmFpT')||0)&&(force||S.screen!=='amfpl')){FP=f[0];LS.set('dictAmFp',JSON.stringify(FP));LS.set('dictAmFpT',String(f[1]))}}catch(e){}}
function amSessPut(f,v){const t=Date.now();AMS.ss=AMS.ss||{};AMS.ss[f]=[v,t];LS.set({ws:'dictAmWsT',aq:'dictAmQT',fp:'dictAmFpT'}[f],String(t));LS.set('dictAm',JSON.stringify(AMS));try{dirty()}catch(e){}}
const DAY=864e5;
const amNow=()=>Date.now();

/* ---------- words: dictionary lookup ---------- */
const DIX={};DW.forEach(w=>{const k=w.e.toLowerCase();(DIX[k]=DIX[k]||[]).push(w)});
/* words she added to the dictionary (AMS.uw[key]={e,h,s,tr,t}) become real cards: level UL, id "u|<english>" – in words / DW / W / DIX, so everything works on them */
function uwSync(){const U=AMS.uw||{};let ch=0;for(const k in U){const u=U[k];if(!u||!u.e||!u.h||u.del)continue;const id='u|'+u.e.toLowerCase();if(W[id])continue;
  const c={id,e:u.e,h:[u.h],others:[],l:UL,s:u.s||''};words.push(c);DW.push(c);W[id]=c;const lk=u.e.toLowerCase();(DIX[lk]=DIX[lk]||[]).push(c);if(u.tr)EXTRA[id]=Object.assign(EXTRA[id]||{},{tr:u.tr});ch=1}return ch}
function uwAdd(e,h,s,tr){e=String(e||'').trim();h=String(h||'').trim();if(!e||!h)return null;const k=e.toLowerCase();AMS.uw=AMS.uw||{};AMS.uw[k]={e,h,s:s||'',tr:tr||'',t:amNow()};amSave();uwSync();return W['u|'+k]||null}
try{uwSync()}catch(e){}
/* irregular forms → base word, so a tapped 'swam' finds 'swim' in her dictionary (Dec 9, her screenshot) */
const IRR={"arose":"arise","arisen":"arise","awoke":"awake","awoken":"awake","was":"be","were":"be","been":"be","bore":"bear","born":"bear","borne":"bear","beaten":"beat","became":"become","began":"begin","begun":"begin","bent":"bend","bound":"bind","bit":"bite","bitten":"bite","bled":"bleed","blew":"blow","blown":"blow","broke":"break","broken":"break","bred":"breed","brought":"bring","built":"build","burnt":"burn","bought":"buy","caught":"catch","chose":"choose","chosen":"choose","clung":"cling","came":"come","crept":"creep","dealt":"deal","dug":"dig","did":"do","done":"do","does":"do","drew":"draw","drawn":"draw","dreamt":"dream","drank":"drink","drunk":"drink","drove":"drive","driven":"drive","ate":"eat","eaten":"eat","fell":"fall","fallen":"fall","fed":"feed","felt":"feel","fought":"fight","found":"find","fled":"flee","flung":"fling","flew":"fly","flown":"fly","flies":"fly","forbade":"forbid","forbidden":"forbid","forgot":"forget","forgotten":"forget","forgave":"forgive","forgiven":"forgive","froze":"freeze","frozen":"freeze","got":"get","gotten":"get","gave":"give","given":"give","went":"go","gone":"go","goes":"go","ground":"grind","grew":"grow","grown":"grow","hung":"hang","had":"have","has":"have","heard":"hear","hid":"hide","hidden":"hide","held":"hold","kept":"keep","knelt":"kneel","knew":"know","known":"know","laid":"lay","led":"lead","leant":"lean","leapt":"leap","learnt":"learn","left":"leave","lent":"lend","lay":"lie","lain":"lie","lit":"light","lost":"lose","made":"make","meant":"mean","met":"meet","misled":"mislead","overcame":"overcome","paid":"pay","proven":"prove","rode":"ride","ridden":"ride","rang":"ring","rung":"ring","rose":"rise","risen":"rise","ran":"run","said":"say","saw":"see","seen":"see","sought":"seek","sold":"sell","sent":"send","sewn":"sew","shook":"shake","shaken":"shake","shone":"shine","shot":"shoot","shown":"show","shrank":"shrink","shrunk":"shrink","sang":"sing","sung":"sing","sank":"sink","sunk":"sink","sat":"sit","slept":"sleep","slid":"slide","spoke":"speak","spoken":"speak","sped":"speed","spent":"spend","spilt":"spill","spun":"spin","spat":"spit","sprang":"spring","sprung":"spring","stood":"stand","stole":"steal","stolen":"steal","stuck":"stick","stung":"sting","stank":"stink","stunk":"stink","struck":"strike","stricken":"strike","strove":"strive","striven":"strive","swore":"swear","sworn":"swear","swept":"sweep","swollen":"swell","swam":"swim","swum":"swim","swung":"swing","took":"take","taken":"take","taught":"teach","tore":"tear","torn":"tear","told":"tell","thought":"think","threw":"throw","thrown":"throw","trod":"tread","trodden":"tread","understood":"understand","undertook":"undertake","undertaken":"undertake","woke":"wake","woken":"wake","wore":"wear","worn":"wear","wove":"weave","woven":"weave","wept":"weep","won":"win","wound":"wind","withdrew":"withdraw","withdrawn":"withdraw","withheld":"withhold","withstood":"withstand","wrote":"write","written":"write","children":"child","men":"man","women":"woman","people":"person","mice":"mouse","teeth":"tooth","feet":"foot","geese":"goose","analyses":"analysis","crises":"crisis","phenomena":"phenomenon","criteria":"criterion","data":"datum","leaves":"leaf","lives":"life","knives":"knife","wives":"wife","halves":"half","shelves":"shelf","thieves":"thief","wolves":"wolf","better":"good","best":"good","worse":"bad","worst":"bad","further":"far","farther":"far","less":"little","least":"little","more":"many","most":"many"};
function dictFind(e){let k=String(e||'').toLowerCase().replace(/[^a-z' \-]/g,'').trim();if(!k)return null;
  const cand=[k];if(IRR[k])cand.push(IRR[k]);if(k.endsWith('ies'))cand.push(k.slice(0,-3)+'y');if(k.endsWith('es'))cand.push(k.slice(0,-2));if(k.endsWith('s'))cand.push(k.slice(0,-1));
  if(k.endsWith('ied'))cand.push(k.slice(0,-3)+'y');if(k.endsWith('ed')){cand.push(k.slice(0,-2),k.slice(0,-1));if(/(.)\1ed$/.test(k))cand.push(k.slice(0,-3))}
  if(k.endsWith('ing')){cand.push(k.slice(0,-3),k.slice(0,-3)+'e');if(/(.)\1ing$/.test(k))cand.push(k.slice(0,-4))}
  if(k.endsWith('ly'))cand.push(k.slice(0,-2),k.slice(0,-2)+'e',k.slice(0,-3)+'y',k.slice(0,-3)+'le');
  for(const c of cand)if(DIX[c])return {e:DIX[c][0].e,cards:DIX[c],h:[...new Set(DIX[c].map(w=>w.h[0]))]};return null}
const TRC={};pObj('trc',TRC,'',4000);
/* a word's meaning: every meaning in her dictionary; a word that isn't there – its meaning in this sentence (Gemini), else Google, else Gemini without the sentence (MyMemory is not used for single words – it gave "fed" = פדרל ריזרב) */
const TRX={};pObj('trx',TRX,'',4000);
async function amTrans(e,sent){const k=e.toLowerCase();const d=dictFind(e);if(d)return TRC[k]={h:d.h.join(' · '),hs:d.h,src:'המילון שלך'};
  const c=await amCtxTrans(e,sent);if(c)return c;
  if(TRC[k])return TRC[k];
  for(const f of [trGoogle,trGemini]){try{const r=await f(e,'en','he');if(!r||!/[\u05d0-\u05ea]/.test(r.main||''))continue;const alt=(r.alts||[]).map(p=>p.w.slice(0,3).join(', ')).join(' · ');return TRC[k]={h:r.main+(alt?' ('+alt+')':''),src:r.src}}catch(x){}}
  return {h:'',src:''}}
/* the word's meaning in the sentence it was tapped in (also for dictionary words – shown beside the dictionary's meanings, her request) */
/* Dec 16 (her screenshot: "accounts of historical events" shown as חשבונות though the translation on the page says סיפורים): the Hebrew translation of the sentence
   that is already known (on the page, the book, a fixed one) is given to Gemini, which only finds the word in it */
function sentHeKnown(sent){const L=String(sent||'').trim().toLowerCase();if(!L)return '';{const b=typeof sbTr==='function'?sbTr(String(sent).trim()):'';if(b)return b}const t=x=>x&&x.h&&/[א-ת]/.test(x.h)?x.h:'';
  let h=t(TRC['m|'+L])||t(TRC[L]);if(h)return h;try{const w=WS&&WS.list&&AMS.w[WS.list[WS.i]];h=sentHe(w,sent);if(h)return h}catch(x){}
  /* a longer sentence that holds it (the page's sentence) */try{const P=[WS&&WS.res,WS&&WS.cur].filter(o=>o&&o.en&&o.he&&o.en.toLowerCase().includes(L));if(P.length&&P[0].en.toLowerCase()===L)return P[0].he}catch(x){}return ''}
/* the word's Hebrew in a Hebrew sentence: a Hebrew word of the sentence that has the same stem as one of the word's translations (prefix letters allowed) */
function ctxAlign(sh,cands){const T=String(sh||'').split(/[^\u05d0-\u05ea]+/).filter(x=>x.length>=2);if(!T.length)return '';
  const stem=x=>x.replace(/[ךםןףץ]$/,c=>({ך:'כ',ם:'מ',ן:'נ',ף:'פ',ץ:'צ'})[c]);
  for(const c of cands){const cc=String(c).trim();if(/\s/.test(cc)&&String(sh).includes(cc))return cc}
  for(const c of cands)for(const cw of String(c).split(/[^\u05d0-\u05ea]+/).filter(x=>x.length>=3)){const b=stem(cw).slice(0,Math.max(3,cw.length-1));
    for(const t of T){const tt=stem(t);for(const x of [tt,tt.replace(/^[ובלמשכה]/,''),tt.replace(/^[ובלמשכה]{2}/,'')])if(x.length>=3&&x.startsWith(b))return t}}return ''}
async function amCtxTrans(e,sent,hs){const k=String(e).toLowerCase();sent=String(sent||'').trim();const known=sentHeKnown(sent);
  if(sent&&sent.split(/\s+/).length>=3&&!/\s/.test(e.trim())){const ck='p2|'+k+'|'+sent;if(TRX[ck]&&!/Google/.test(TRX[ck].src||''))return TRX[ck];
    let gw=GKEY()?'':'key';
    if(GKEY()){try{const r=await aiRun('','',null,{prompt:`An English word appears in a sentence. Find how it is translated IN THIS SENTENCE.\nStep 0: if in this sentence the word is part of a phrase that is translated together – a phrasal verb (give up, look after), a fixed expression (in spite of, take care of, as well as) or a compound noun – \"phrase\" = that whole phrase exactly as it appears in the sentence, and from here on translate the whole phrase; else \"phrase\" = \"\".\n${known?`Step 1: here is the sentence's correct Hebrew translation – use it as "sent_he": «${known}».`:'Step 1: translate the whole sentence into correct, natural Hebrew ("sent_he") – think about what the word means HERE (e.g. "accounts of events" = תיאורים / סיפורים, not חשבונות).'}\nStep 2: "he" = the Hebrew word(s) in that translation that render the word – exactly as they appear there (1-4 words, plain Hebrew letters). If in Hebrew the word becomes a prefix letter (ל / ב / מ / כ / ה / ש / ו – e.g. into → ל in "לחתיכות"), write the prefix with ־ and the Hebrew word it is attached to in brackets, e.g. "ל־ (לחתיכות)".${hs&&hs.length?`\nMeanings in the student's dictionary: ${hs.join(' | ')} – use one of them ONLY if it is exactly what this sentence means in natural Hebrew; never force a dictionary meaning that doesn't fit (e.g. into = "אל תוך" does NOT fit "cut the paper into pieces" – there it is ל־).`:''}\nWord: "${e}"\nSentence: «${sent}»\nReply as JSON: {"phrase":"...","sent_he":"...","he":"..."}`,temp:.1});
      const h=r&&r.j&&String(r.j.he||'').replace(/\u05be/g,'-').trim();if(h&&/[\u05d0-\u05ea]/.test(h)&&!/[\u0600-\u06ff\u0590-\u05cf\ufb1d-\ufb4f]/.test(h)){const ph=String(r.j.phrase||'').trim();const isPh=ph&&ph.toLowerCase()!==k&&ph.toLowerCase().includes(k)&&ph.split(/\s+/).length<=5;return TRX[ck]={h:isPh?`${h} (בצירוף ${ph})`:h,ph:isPh?ph:'',src:isPh?'הצירוף במשפט':'לפי ההקשר במשפט'}}gw=(r&&r.why)||'timeout'}catch(x){gw='timeout'}}
    /* Dec 20 (her screenshot: "cautions" shown as אזהרות from Google, though in the sentence it is a verb – מזהירה – Gemini hadn't answered):
       without Gemini the sentence is translated by Google and the word's Google translations (main + by part of speech) are looked for in it, so the
       form the sentence uses is shown; only when none is found the plain word translation shows, marked "בלי הקשר" with the reason and a retry.
       Never kept – a later tap asks Gemini again. */
    try{const r=await trGoogle(e,'en','he');if(r&&/[\u05d0-\u05ea]/.test(r.main||'')){
      let sh=known;if(!sh){try{const s2=await trGoogle(sent,'en','he');sh=s2&&s2.main||''}catch(x){}}
      const cands=[r.main,...(r.alts||[]).flatMap(p=>p.w||[])].filter(Boolean),pk=ctxAlign(sh,cands);
      if(pk)return {h:pk,src:'לפי ההקשר במשפט'};
      return {h:r.main,src:'Google Translate · בלי הקשר',nocx:1,why:gw}}}catch(x){}}
  return null}
const amPopCx=()=>{const c=AMPOP&&AMPOP.cx;if(!c||c.none)return '';return `<p class="am-popcx">${c.pend?'⏳ בודקת מה הפירוש במשפט…':`<b>בהקשר של המשפט:</b> ${esc(c.h)}`}</p><p class="hint" style="margin:6px 0 2px">${AMPOP.h&&AMPOP.h.hs&&AMPOP.h.hs.length>1?'כל הפירושים במילון:':'במילון:'}</p>`};
const STOP=new Set('a an the of to in on at by for and or but is are was were be been being it its this that these those he she they we you i his her their our your with as from not no so if than then there here have has had do does did can could will would shall should may might must also very more most much many such only just into about over under after before while when which who whom whose what where why how all any some each both other one two three'.split(' '));
/* 🔊 any English text: the recording if there is one, the Gemini English voice if chosen, else the phone's voice */
const DSENT=new Set(RAW.flatMap(r=>Array.isArray(r.s)?r.s:[r.s]).filter(Boolean));
/* the sentence bank is recorded too (tools/gen_audio.py b); AMD.sbm = the ones without a recording */
let SBREC=null;function sbRec(t){if(!AMD||!AMD.sb||!AMD.sbm)return false;if(!SBREC){SBREC=new Set();for(const v of Object.values(AMD.sb)){(v.e||[]).forEach(x=>SBREC.add(x[0]));(v.h||[]).forEach(x=>SBREC.add(x[1]))}AMD.sbm.forEach(x=>SBREC.delete(x))}return SBREC.has(t)}
function amSay(t){t=String(t||'').replace(/_{2,}/g,' mmm ').trim();if(!t)return;unlockAudio();
  if(WORDSET.has(t)||DSENT.has(t)){speak(t);return}
  if(AUDS.has(t)||sbRec(t)){playFile('s',t).then(ok=>{if(ok===false)playUrl(enUrl(t))});return}
  {const lo=t.toLowerCase().replace(/[^a-z']/g,'');if(lo&&!/\s/.test(t.trim())){if(WORDSET.has(lo)){speak(lo);return}if(AUDX.has(lo)){playFile('w',lo).then(ok=>{if(ok===false)playUrl(enUrl(t))});return}}}
  /* a speaker she tapped keeps working through the slower fallbacks, also in שקט */
  if(typeof MANT!=='undefined'&&Date.now()-MANT<1500)MANT=Date.now()+20000;
  /* no recording (Nov 25, her report: sentence speakers silent): online voice in the <audio> element → Gemini voice (also <audio>, plays on silent mode) → device voice (silenced by iPhone's silent switch – says so) */
  const dev=()=>ttsEn(t,.9);
  const gem=()=>GKEY()?(amToast('⏳ מכינה הקראה…'),gemSay(t,.95,enGem||'Kore',true).then(ok=>{if(!ok)dev()})):dev();
  if(enGem&&GKEY()){stopAudio();try{speechSynthesis.cancel()}catch(e){}gemSay(t,.95,enGem,true).then(ok=>{if(!ok)playUrl(enUrl(t)).then(o=>{if(o===false)dev()})});return}
  playUrl(enUrl(t)).then(ok=>{if(ok===false)gem()})}
const SAYB=(t,cls)=>`<button class="spk am-say${cls?' '+cls:''}" data-amsay="${esc(t)}" aria-label="השמעה">${SPK}</button>`;
/* every English word in a text as a tappable span; connectors found by connFind (cs) are coloured instead */
function tapEn(t,cs){t=String(t);const ph=[];
  (cs||[]).forEach(c=>c.ws.slice().sort((a,b)=>b.length-a.length).forEach(w=>{t=t.replace(new RegExp('(^|[^A-Za-z\u0001])('+w.replace(/ /g,'\\s+')+')(?=[^A-Za-z]|$)','gi'),(m,a,b)=>{ph.push('<b class="cn cn-'+c.k+'">'+esc(b)+'</b>');return a+'\u0001'+(ph.length-1)+'\u0002'})}));
  return t.split(/(\u0001\d+\u0002|[A-Za-z][A-Za-z'\-]*[A-Za-z]|[A-Za-z])/).map((x,i)=>{if(!(i%2))return esc(x);
    const m=x.match(/^\u0001(\d+)\u0002$/);if(m)return ph[+m[1]];
    if(STOP.has(x.toLowerCase())||x.length<3)return esc(x);const db=TAPDB&&dictFind(x),kn=db&&db.cards&&db.cards.length&&db.cards.every(isY);return `<span class="tw${db?' db':''}" data-tw="${esc(x)}">${esc(x)}</span>`}).join('')}
let TAPDB=false;
/* ---------- connectors: detected in the sentence, with what they tell us ---------- */
const CONN=[
  ['ניגוד','contrast',['but','although','though','even though','however','yet','while','whereas','despite','in spite of','nevertheless','nonetheless','rather than','instead','unlike','on the other hand','contrary to','even if'],'שני חלקי המשפט הפוכים זה לזה – ההשלמה צריכה להיות ההפך מהחלק השני.'],
  ['סיבה','cause',['because','since','due to','owing to','thanks to','because of','as a result of','for this reason'],'חלק אחד הוא הסיבה לשני – ההשלמה צריכה להתאים להיגיון של סיבה ותוצאה.'],
  ['תוצאה','result',['therefore','thus','hence','consequently','as a result','so that','thereby','accordingly','leading to','in order to'],'החלק השני נובע מהראשון – ההשלמה היא תוצאה הגיונית שלו.'],
  ['הוספה','addition',['also','moreover','furthermore','in addition','as well as','besides','not only','along with'],'החלקים באותו כיוון – ההשלמה ממשיכה את הרעיון (דומה, לא הפוכה).'],
  ['דוגמה','example',['for example','such as','for instance','including'],'מה שבא אחרי הוא דוגמה למה שלפני – ההשלמה היא שם הקטגוריה שהדוגמאות שייכות אליה.'],
  ['זמן','time',['when','before','after','until','once','as soon as','during','by the time','since'],'סדר זמנים – שימי לב מה קרה קודם ומה אחר כך.'],
  ['תנאי','condition',['if','unless','provided that','as long as','only if','either','neither'],'משהו קורה רק בתנאי מסוים.'],
  ['השוואה','compare',['similarly','likewise','just as','than','compared to','the same as'],'משווים בין שני דברים – בדקי מי גדול/קטן/דומה למי.'],
  ['שלילה / הגבלה','neg',['not','never','no longer','rarely','hardly','seldom','without'],'מילה שהופכת או מגבילה את המשמעות – קל לפספס אותה, והיא משנה הכול.']];
function connFind(t){const s=' '+String(t).toLowerCase().replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ')+' ',out=[];
  CONN.forEach(([he,k,ws,tip])=>{const hit=ws.filter(w=>s.includes(' '+w+' '));if(hit.length)out.push({he,k,ws:hit,tip})});return out}

/* ---------- reading comprehension question types (from the course book) ---------- */
const RCT={
  refer:['refer to','נאתר את המילה, נחזור אחורה לתחילת המשפט ונקרא אותו עד הסוף. התשובה נמצאת תמיד <b>לפני</b> המילה (לפעמים במשפט הקודם). מסיח נפוץ: מילה אחרת מאותו משפט/פסקה.'],
  vocab:['אוצר מילים','קוראים את <b>כל המשפט</b> שבו המילה (לא רק את השורה), מבינים את המשמעות בהקשר – ורק אז עוברים לתשובות. זהירות: לעיתים המילה מופיעה במשמעות הפחות נפוצה שלה.'],
  func:['תפקיד פרט','שואלים <b>למה</b> הפרט מופיע, לא מה הוא אומר. קוראים את המשפט בעיון, חושבים מה התפקיד (דוגמה? ניגוד? חיזוק?) ורק אז לתשובות. מסיח נפוץ: תשובה שמצטטת את תוכן הפרט.'],
  infer:['הסקה','התשובה לא כתובה במפורש – לוקחים את המשפט הרלוונטי צעד אחד קטן קדימה. מסיחים נפוצים: תשובה שמצטטת את הקטע, ותשובה שמרחיקה לכת מדי.'],
  para:['פסקה','קוראים את המשפט הראשון של הפסקה ומרפרפים על השאר (דוגמאות, פרטים). מסיח נפוץ: פרט שמופיע בפסקה אבל אינו הרעיון המרכזי שלה.'],
  main:['רעיון מרכזי','משאירים לסוף. קוראים את הפסקה הראשונה ואת המשפט הראשון של כל פסקה. מסיחים: תשובה רחבה מדי, ותשובה צרה מדי (רק פסקה אחת).'],
  detail:['פרט','התשובה כתובה בקטע במפורש. מאתרים את המשפט לפי מילות מפתח מהשאלה וקוראים רק אותו. מסיחים: מידע ממקום אחר בקטע, ומשפט כמעט זהה עם שינוי קטן (not, always…).']};
function rcType(q){const s=q.toLowerCase();
  if(/refers? to/.test(s))return 'refer';
  if(/(word|phrase|expression)[^.]*(replaced|closest|means|meaning|restated)|closest in meaning|could best be replaced|means the same|best be restated|"[^"]+" \(line \d+\) (is|could|can)/.test(s))return 'vocab';
  if(/is used (to|in order)|in order to|mentions?[^.]*(to|because|in order)|in quotation|quotation marks|the author (uses|mentions|cites|refers)|serves to|purpose of mentioning|example of/.test(s))return 'func';
  if(/inferred|understood|implies|implied|suggests?|probably|most likely|conclude/.test(s))return 'infer';
  if(/(first|second|third|fourth|fifth|last|final|next|previous|this) paragraph/.test(s)&&/main|mainly|purpose|discuss|describe|deals/.test(s))return 'para';
  if(/main (purpose|idea|topic|subject)|good title|mainly (about|concerned|discusses)|the text|the passage|best title/.test(s))return 'main';
  return 'detail'}
const AMTN={sc:'השלמת משפטים',rs:'ניסוח מחדש',rc:'הבנת הנקרא',yb:'יסודות',wf:'יצירת מילים',gc:'דקדוק בהקשר',lc:'השלמת קטע שמיעה',lq:'הרצאה / שיחה',wr:'משימת כתיבה'};
const AMTI={sc:'✏️',rs:'🔁',rc:'📖',yb:'🧱',wf:'🧬',gc:'🧩',lc:'🎧',lq:'🎙',wr:'📝'};
const AMTARGET={sc:30,rs:60,rc:70,yb:20,wf:40,gc:30,lc:60,lq:90,wr:900};
/* the section names as they appear in the exam */
const AMEN={sc:'Sentence Completion',rs:'Restatement',rc:'Text and Questions',yb:'Basics',wf:'Word Formation',gc:'Grammar in Context',lc:'Listening: Text Continuation',lq:'Lecture / Conversation',wr:'Writing Task'};
const AMINS={sc:['Choose the word or phrase that best completes the sentence.','בחרי את המילה או הביטוי שמשלימים את המשפט בצורה הטובה ביותר.'],
  rs:['Choose the sentence that is closest in meaning to the original sentence.','בחרי את המשפט שמשמעותו הקרובה ביותר למשפט המקורי.'],
  rc:['Read the text and answer the questions that follow it.','קראי את הקטע וענִי על השאלות שאחריו.'],
  yb:['Choose or write the correct answer.','בחרי או כתבי את התשובה הנכונה.'],
  wf:['Complete the sentence with a new word formed from the word in bold. Type one word only, using letters only.','השלימי את המשפט במילה חדשה שנוצרת מהמילה המודגשת. מקלידים מילה אחת בלבד, באותיות בלבד.'],
  gc:['Choose the answer that best completes the sentence.','בחרי את התשובה שמשלימה את המשפט בצורה הטובה ביותר.'],
  lc:['Listen to the recording. It stops before the last sentence ends. Choose the answer that best completes it.','האזיני להקלטה. היא נעצרת לפני שהמשפט האחרון נגמר. בחרי את ההשלמה המתאימה ביותר.'],
  lq:['Listen to the recording and answer the questions.','האזיני להקלטה וענִי על השאלות.'],
  wr:['Write 90–120 words on the topic. Relate to the topic, use appropriate vocabulary and correct grammar, and organize your text well.','כתבי 90–120 מילים על הנושא: להתייחס לנושא, אוצר מילים מתאים, דקדוק נכון וטקסט מאורגן.']};
const AMNEW=['wf','gc','lc','lq','wr'];
/* right answer? (basics fill-ins have a typed answer) */
const amNorm=t=>String(t||'').toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
function amIsOk(q,c){if(q.t==='wr')return c==='w1';return typeof q.a==='string'?[q.a,...(q.alt||[])].some(a=>amNorm(c)===amNorm(a)):c===q.a}
const amCourse=s=>!s.b&&s.t!=='yb'&&!s.nt;
/* why she got it wrong – chosen by her before the analysis */
const WHY=[['vocabQ','לא הכרתי מילה במשפט'],['vocabA','לא הכרתי מילים בתשובות'],['conn','פספסתי מילת קישור / את המבנה'],['similar','התבלבלתי בין מילים דומות'],['trap','בחרתי משהו שמופיע בטקסט אבל לא עונה על השאלה'],['extra','לא שמתי לב למידע נוסף / חסר / קיצוני'],['rushed','מיהרתי / לחץ זמן'],['guess','ניחשתי']];

/* ---------- attempts and the mistakes notebook ---------- */
const BOXD=[1,3,7];
function amAtt(id){return AMS.a[id]}
function amLast(id){const a=AMS.a[id];return a&&a.h&&a.h.length?a.h[a.h.length-1]:null}
function amRecord(id,choice,ms){if(AQ&&AQ.jr)jrCount(AQ.jr);
  /* a course question answered outside the journey for the first time counts for today's step of its type (her request: what she did syncs with the daily practice) */
  else if(/^[cbn]/.test(id)&&!amLast(id)){try{const t=AMD.q[id]&&AMD.q[id].t,P=(AMS.jp||{})[dayKey()],x=P&&P.b.find(b=>b.k==='q'&&b.qt===t&&!b.done);if(x)jrCount(x.id)}catch(e){}}const q=AMD.q[id],ok=amIsOk(q,choice),a=AMS.a[id]=AMS.a[id]||{h:[]};const now=amNow();
  const wasMist=amIsMist(id);a.h.push([choice,ok?1:0,Math.round(ms||0),now]);
  if(!ok){a.box=0;a.due=now+DAY;a.fixed=0}
  else if(wasMist){a.box=(a.box||0)+1;if(a.box>=BOXD.length){a.fixed=now;a.due=0}else a.due=now+BOXD[a.box]*DAY}
  a.t=now;amSave();return ok}
/* in the notebook: wrong at least once (here or in the book) and not fixed yet */
function amEverWrong(id){const a=AMS.a[id];return !!(a&&a.h.some(r=>!r[1]))}
function amIsMist(id){if(!AMD.q[id])return false;const a=AMS.a[id];if(!amEverWrong(id))return false;return !(a&&a.fixed)}
function amMistDue(id){const a=AMS.a[id];if(!amIsMist(id))return false;return !a||!a.due||a.due<=amNow()}
function amSetStat(s){let done=0,ok=0;s.ids.forEach(id=>{const l=amLast(id);if(l){done++;if(l[1])ok++}});return {done,ok,n:s.ids.length}}

/* ---------- word workshop ---------- */
/* stages 1..6 = the next review after 20 minutes (same day), 1, 3, 7, 14 and 30 days; stage 7 = learned */
/* ARCHIVE of the full review path (6 reviews, with the two translation reviews 4 and 6). Turned off at her request (Nov 27):
   WTROFF=true keeps only reviews 1,2,3,5 of the full path (WKEEP) – set WTROFF=false to bring the translation reviews back
   (stored words are mapped between the two numberings by amPathVer, w.pv). */
const WTROFF=true,WKEEP=WTROFF?[0,1,2,3,5]:[0,1,2,3,4,5,6];
const WINT_ALL=[0,20*60e3,DAY,3*DAY,7*DAY,14*DAY,30*DAY];
const WINT=WKEEP.map(i=>WINT_ALL[i]),WMAST=WKEEP.length,WNR=WMAST-1,RVI=Array.from({length:WNR},(_,i)=>i+1);
/* a word she already knew that came back to the reviews (w.kn): only review 1 and review 3, then 🏆 (Dec 23, her request) */
const KNREV=[1,3],wRevs=w=>w&&w.kn?KNREV:RVI,wNextSt=(w,st)=>{const n=wRevs(w).find(i=>i>st);return n||WMAST};
const KNT='⭐ מילה שכבר ידעת – חזרה לחיזוק';
/* ONE table for the whole path – every explanation and every word's display is built from these two */
const WLRN=[['הפירוש מההקשר','משפט קל באנגלית עם המילה החדשה – מקלידים את הפירוש שלה, לפי מה שמבינים מההקשר. מיד רואים את התשובה, את האסוציאציה ואת תרגום המשפט. מי שרוצה יכולה לתרגם את כל המשפט במקום.'],
  ['הפירוש בעברית','רואים את המילה באנגלית וכותבים את הפירוש בעברית; Gemini בודק את התשובה (מילה נרדפת או ניסוח אחר של אותו פירוש נחשבים נכונים).'],
  ['משפט בעברית','משפט בעברית עם מקום ריק – בוחרים את המילה באנגלית מתוך 4.'],
  ['משפט באנגלית','משפט באנגלית עם מקום ריק – בוחרים את המילה מתוך 4.']];
/* reviews get harder one by one, and every review brings a new sentence: easy sentences early, hard exam sentences late
   (a sentence from the exam questions when there is one at that level, else Gemini writes one – the source is shown) */
const WREV_ALL=[null,['סיום הסבבים','משפט בעברית','משפט בעברית עם מקום ריק – בוחרים את המילה באנגלית מתוך 4.'],
  ['יום','משפט קל באנגלית','משפט קצר וקל באנגלית (מהשאלות כשיש, אחרת משפט שנכתב בשבילך) – בוחרים את המילה החסרה מתוך 4.'],
  ['3 ימים','הפירוש בעברית','רואים רק את המילה באנגלית, בלי אפשרויות, וכותבים מה הפירוש בעברית.'],
  ['שבוע','תרגום משפט','משפט באורך בינוני (מהשאלות כשיש) – מתרגמים את כל המשפט לעברית.'],
  ['שבועיים','משפט קשה באנגלית','משפט ארוך וקשה מהשאלות – בוחרים את המילה החסרה מתוך 4. אם אין משפט כזה בשאלות – משפט ברמה בינונית שנכתב בשבילך (ארוך יותר ממשפט קל, טבעי, לא אקדמי).'],
  ['חודש','תרגום משפט קשה','משפט ארוך וקשה מהשאלות (או ברמת המבחן) – מתרגמים את כל המשפט לעברית.']];
const WLV_ALL=[0,0,1,0,2,3,3];
const WREV=WKEEP.map(i=>WREV_ALL[i]),WLV=WKEEP.map(i=>WLV_ALL[i]);/* sentence level per review: 1 easy · 2 medium · 3 hard; 0 (a Hebrew task – its English fallback) counts as easy */
const WPN=WREV.map(r=>r?r[0]:'');
const WTASKN={he2en:'עברית ← אנגלית',cloze:'השלמה במשפט',mc:'משפט באנגלית',hecl:'משפט בעברית',cloze2:'משפט חדש',en2he:'הפירוש בעברית',tr:'תרגום משפט',write:'משפט חדש',gs:'הפירוש מההקשר',first:'שליפה ראשונה',r2:'סיבוב שני',learn:'למידה',known:'ידעתי מראש'};
/* Nov 30 (her request): before a translation is checked, her translation opens in a window – she reads it, can fix it in the box, and confirms with "אישור" */
function trConfirm(v,en,ok){let d=$('trCf');if(d)d.remove();d=document.createElement('div');d.id='trCf';d.className='am-cf';
  d.innerHTML=`<div class="am-cf-box" role="dialog" aria-modal="true" aria-label="אישור התרגום"><h3>התרגום שלך</h3>${en?`<p class="am-cf-en" dir="ltr">${esc(en)}</p>`:''}<p class="hint" style="margin:0">קראי את מה שכתבת – אפשר לתקן כאן לפני הבדיקה.</p><textarea class="am-in" id="trCfIn" rows="3" dir="rtl">${esc(v)}</textarea><div class="am-cf-row"><button class="btn secondary" id="trCfNo">חזרה</button><button class="btn" id="trCfOk">אישור</button></div></div>`;
  document.body.appendChild(d);const ta=$('trCfIn');setTimeout(()=>{try{ta.focus({preventScroll:true});ta.setSelectionRange(ta.value.length,ta.value.length)}catch(e){}},50);
  const close=()=>d.remove();$('trCfNo').onclick=close;d.onclick=e=>{if(e.target===d)close()};
  $('trCfOk').onclick=()=>{const nv=ta.value.trim();if(!nv){ta.focus();return}close();ok(nv)}}
function amSheet(title,html){let d=$('amSheet');if(d)d.remove();d=document.createElement('div');d.id='amSheet';d.className='am-sheet';
  d.innerHTML=`<div class="am-sheet-bg" data-sx></div><div class="am-sheet-in" role="dialog" aria-label="${esc(title)}"><div class="am-sheet-h"><b>${title}</b><button class="home-btn" data-sx aria-label="סגירה">✕</button></div><div class="am-sheet-b">${html}</div></div>`;
  document.body.appendChild(d);d.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>d.remove());d.querySelectorAll('[data-sgo]').forEach(b=>b.onclick=()=>{d.remove();go({screen:b.dataset.sgo,mfrom:'am'})})}
function amToast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
/* a sync replaces AMS with the merged copy – a word object held by an open page (or by a Gemini answer that comes back later) is then no longer the stored one, and a grade written to it would be lost. Always write to the stored word. */
const wLive=w=>w&&AMS&&AMS.w&&AMS.w[wK(w)]||w;
function wLog(w,task,res,hint,s0){const r=[amNow(),task,res,hint||0];if(s0!=null)r.push(s0);(w.log=w.log||[]).push(r);if(w.log.length>60)w.log.shift()}
/* Dec 14 (her question "this word didn't pass 4 reviews"): the word's reviews worked out again from its log – every graded answer, from which review to which.
   Entries since Dec 14 carry the review they were answered at (5th field); older ones are replayed by the rules of their time:
   wrong = two back before Nov 23, then one back, and since Dec 23 the word stays (6th field = the review it stayed in), the 6-review numbering before Nov 27 (mapped like amPathVer), the ungraded translation warm-up before Nov 6. */
const RPT23=Date.parse('2026-11-24T05:00:00+02:00'),RPT27=Date.parse('2026-11-27T05:00:00+02:00'),RPT6=Date.parse('2026-11-06T05:00:00+02:00');
const RPLRN=new Set(['first','r2','re','learn','write']);
function wReplay(w){const L=(w.log||[]).slice().sort((a,b)=>a[0]-b[0]);let st=0,full=1,rows=[],known=false;
  const start=L.findIndex(r=>r[1]==='first'||r[1]==='learn'||r[1]==='r2'||r[1]==='known');const cut=start<0||(w.log||[]).length>=40&&start!==0;
  for(const r of L){const [t,task,res,hint,s0,s1]=r;if(known&&task!=='first')continue;/* marked "I know it": learned – anything after it came from the old path bug */
    if(full&&t>=RPT27&&WTROFF){const M={4:4,5:4,6:5,7:5};if(M[st]!=null)st=M[st];full=0}
    const MX=full&&WTROFF?7:WMAST;
    if(task==='known'){st=MX;known=true;continue}
    if(task==='first'){st=1;known=false;continue}
    if(RPLRN.has(task))continue;
    if(task==='tr'&&t<RPT6)continue;
    if(st<1&&s0==null)st=1;const from=s0!=null?s0:st;let to=from;
    if(res>=1&&!hint)to=w.kn?wNextSt(w,from):Math.min(MX,from+1);else if(res<=0)to=s1!=null?s1:Math.max(1,from-(t<RPT23?2:1));
    st=to;rows.push({t,task,res,hint,from,to,old:full&&WTROFF})}
  if(full&&WTROFF){const M={4:4,5:4,6:5,7:5};if(M[st]!=null)st=M[st]}
  return {st:Math.min(st,WMAST),rows,cut,known}}
/* a word whose stage is higher than its log supports (or lower) – only when the whole log is there */
function wReplayOff(w){if(!w||w.kx||!(w.st>=1)||lrOf(w)<5)return null;const R=wReplay(w);if(R.known)return w.st<WMAST?{now:w.st,log:WMAST,R}:null;if(R.cut||!R.rows.length&&w.st<=1)return null;const e=R.st||1;return e!==Math.min(w.st,WMAST)?{now:w.st,log:e,R}:null}
function wReplayHtml(w){const R=wReplay(w),off=wReplayOff(w),lb=n=>n>=WMAST?'🏆':'חזרה '+n;
  if(!R.rows.length)return '<p class="hint" style="margin:0">המילה עוד לא עברה אף חזרה'+(w.kn?' – כבר ידעת אותה, ולכן יש לה רק חזרה 1 וחזרה 3.':' – רק את סבבי הלמידה')+(w.kn?'':w.st>=1&&lrOf(w)>=5?', והיא מחכה לחזרה 1.':'.')+'</p>';
  return `<ol class="am-rpl">${R.rows.map(r=>`<li class="${r.res>=1?'ok':r.res>0?'mid':'bad'}"><span>${r.res>=1?'✓':r.res>0?'≈':'✗'}</span><div><b>${lb(r.from)}${r.old?' (מהמסלול הישן)':''}</b> · ${WTASKN[r.task]||r.task}${r.hint?' · עם רמז':''}<small>${wDate(r.t)} · ${r.to>r.from?'עברה ל'+(r.to>=WMAST?'־🏆':lb(r.to)):r.to<r.from?'ירדה ל'+lb(r.to):'נשארה ב'+lb(r.to)}</small></div></li>`).join('')}</ol>`
   +(R.cut&&!w.kn?'<p class="hint" style="margin:0">היומן שומר רק את 40 התרגולים האחרונים, אז ייתכן שחסרות כאן חזרות ישנות.</p>':'')
   +(off?`<p class="am-rplw">⚠️ לפי היומן המילה צריכה להיות ב${lb(off.log)}, אבל היא רשומה ב${lb(off.now)}. <button class="link small-link" data-rplfix="${esc(wK(w))}">לתקן ל${lb(off.log)}</button></p>`:'')}
function wReplayFix(k){const w=AMS.w[k];if(!w)return;const o=wReplayOff(w);if(!o)return;w.st=o.log;if(w.st<WMAST&&!(w.due>0))w.due=amNow();w.t=amNow();delete w.rv;amSave()}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-rpl]');if(a){e.preventDefault();const w=AMS.w[a.dataset.rpl];if(w)amSheet('📜 החזרות של '+esc(w.e)+' · '+esc(w.h||''),wReplayHtml(w));return}const b=e.target.closest&&e.target.closest('[data-rplfix]');if(!b)return;e.preventDefault();wReplayFix(b.dataset.rplfix);const d=$('amSheet');if(d)d.remove();amToast('✓ המילה תוקנה לפי היומן');draw()},true);
function wKey(e){return String(e).toLowerCase().trim()}
const wK=w=>w.k||wKey(w.e);
function wAdd(e,h,c,src,key){const k=key||wKey(e);if(!k)return;let w=AMS.w[k];if(!w&&S.screen==='amq'&&AQ){AQ.added=(AQ.added||[]).filter(x=>x!==k).concat(k);amSaveQ()}
  if(!w){const d=dictFind(e);w=AMS.w[k]={k,e:d?d.e:e,h:h||(d?d.h[0]:''),c:c||'',src:src||'',st:0,due:0,add:amNow(),ok:0,bad:0,t:amNow()}}
  else{if(h&&!w.h)w.h=h;if(c&&!w.c)w.c=c;w.t=amNow()}
  amSave();return w}
function wKnownDict(e){const d=dictFind(e);return d&&d.cards.every(isY)}
/* reviews are by day (her report: after finishing all the reviews and leaving, more showed up – their exact time had passed meanwhile): a word due any time today (until tomorrow 05:00) is due now, so the day's reviews all come in one go */
function wDueEnd(ahead){return Math.max(amNow()+(ahead||0)+1,wNextMorning())}
function wIsDue(w,ahead){return w.st>=1&&w.st<WMAST&&w.due<wDueEnd(ahead)&&lrOf(w)>=5}
/* Dec 9 (her screenshot: a review-4 word in "בדיקת היום"): the day's check holds only words that finished their learning rounds today (review 1) – other due words belong to the morning review */
function wLrnToday(w){if(!w||w.st!==1||lrOf(w)<5)return false;const T=dayKey();return (w.log||[]).some(l=>l&&l[1]==='r2'&&dayKey(l[0])===T)}
function wDueR(k,ahead){const d=wDue(ahead);return k==='rev2'?d.filter(wLrnToday):d}
function wDue(ahead){return Object.values(AMS.w).filter(w=>wIsDue(w,ahead)).sort((a,b)=>a.due-b.due)}
const NAUTO={90:13,180:16};
function wNPer(k=dayKey()){return AMS.na===0?(AMS.n||8):JNEW}
function wNewToday(){return AMS.nd[dayKey()]||0}
/* how often a word shows up in the exam's sample questions (Nov 11, her request): sentence completion, restatement and reading
   comprehension – question text, the 4 options and the passages (the course book + the "חזרות וניהול זמנים" chapters). Word forms count too
   (-s/-es/-ed/-ing/-ly/-er, y→ies, e→ing, doubled consonant); a phrase is counted as a phrase. Grammar words (STOP) are not counted. */
let WFQ=null;
function wFreqMap(){if(WFQ||!AMD)return WFQ;const tc=new Map();let all='';
  const add=t=>{t=String(t||'');(t.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)||[]).forEach(w=>tc.set(w,(tc.get(w)||0)+1));all+=' '+t};
  Object.values(AMD.q||{}).forEach(q=>{if(!['sc','rs','rc'].includes(q.t))return;add(q.q);(q.o||[]).forEach(add)});
  Object.values(AMD.x||{}).forEach(x=>add((x.l||[]).join(' ')));
  WFQ={tc,all:' '+all.toLowerCase().replace(/[^a-z']+/g,' ').replace(/\s+/g,' ')+' ',m:new Map()};return WFQ}
/* Dec 20 (her screenshot: rat = עכברוש got the sentence "participants rated…" and the option "accordinged"): a short word with one vowel and a final
   consonant doubles it (rat → ratted, not rated – that is rate), and -d only after e */
function wForms(w){const cvc=/^[^aeiou]*[aeiou][bdgklmnprtv]$/.test(w)&&w.length<=4;const f=new Set([w,w+'s',w+'es',w+'ly']);if(!cvc)[w+'ed',w+'ing',w+'er',w+'est'].forEach(x=>f.add(x));if(/e$/.test(w)){f.add(w+'d');f.add(w.slice(0,-1)+'ing');f.add(w+'r');f.add(w+'st')}
  if(/[^aeiou]y$/.test(w)){const b=w.slice(0,-1);['ies','ied','ier','iest','ily'].forEach(x=>f.add(b+x))}
  if(/[^aeiou][aeiou][bdgkmnprt]$/.test(w)){const d=w+w.slice(-1);f.add(d+'ed');f.add(d+'ing');f.add(d+'er')}return f}
function wFreq(e){const F=wFreqMap();if(!F)return 0;e=String(e||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();if(!e)return 0;
  if(F.m.has(e))return F.m.get(e);let n=0;const ws=e.split(' ');
  if(ws.length===1){if(!STOP.has(e))for(const f of wForms(e))n+=F.tc.get(f)||0}
  else{const re=new RegExp(' '+ws.map(w=>w.replace(/'/g,"'")).join(' ')+"(?:s|es|ed|d|ing)?(?= )",'g');n=(F.all.match(re)||[]).length}
  F.m.set(e,n);return n}
/* Dec 23: in how many different exam texts a word appears (a sentence / restatement question = one text, a passage with its questions = one text) –
   so a word repeated 38 times in one passage (salt) isn't "common". A form that is a dictionary word itself (number for numb, patients for patient) or belongs
   to word+e (united for unit) doesn't count, nor do names like United States. */
let WSPD=null;
function wSpread(e){if(!AMD)return 0;if(!WSPD){const D={};const add=(k,t)=>{D[k]=(D[k]||'')+' '+String(t||'')};
    for(const [id,q] of Object.entries(AMD.q||{}))if(['sc','rs','rc'].includes(q.t)){const k=q.x||id;add(k,q.q);(q.o||[]).forEach(o=>add(k,o))}
    for(const [k,x] of Object.entries(AMD.x||{}))add(k,(x.l||[]).join(' '));
    const c=new Map(),txt=[];for(const k in D){const t=' '+D[k].replace(/United (States|Kingdom|Nations)/g,' ').toLowerCase().replace(/[^a-z']+/g,' ')+' ';txt.push(t);new Set(t.split(' ')).forEach(x=>{if(x){if(!c.has(x))c.set(x,new Set());c.get(x).add(txt.length-1)}})}WSPD={c,txt,m:new Map()}}
  e=String(e||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();if(!e)return 0;if(WSPD.m.has(e))return WSPD.m.get(e);
  let n=0;if(!e.includes(' ')){if(!STOP.has(e)){const S=new Set(),we=DIX[e+'e'];for(const f of wForms(e)){if(f!==e&&(DIX[f]||(we&&/(ed|es|er|est|ing)$/.test(f))))continue;(WSPD.c.get(f)||[]).forEach(i=>S.add(i))}n=S.size}}
  else n=WSPD.txt.filter(t=>t.includes(' '+e+' ')).length;WSPD.m.set(e,n);return n}
/* the same for one meaning of a word: its share of the word's uses */
function wSpreadW(w){const n=wSpread(w.e);if(!n)return 0;const f=wFreq(w.e);return f?n*wFreqW(w)/f:n}
/* frequency of ONE meaning (Dec 9, her screenshot: keep = "חלק מהמצודה" came first because "keep" is common – but in the questions it is
   לשמור / להמשיך): for a word with several meanings the word's count is shared by the exam sentences whose book translation holds each
   meaning (pSense); a meaning no translated sentence uses gets 0 when other meanings are used; no translated sentence at all → split evenly */
const WFQC=new Map();
/* loose Hebrew match by letters without ו/י and final forms: the infinitive's ל / לה dropped (לשמור → שמר matches שומרים, ישמור) */
const heSk=t=>String(t).replace(/[ךםןףץ]/g,x=>({'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'})[x]).replace(/[וי]/g,'');
function heMeanSk(m){const ts=heRaw(m).filter(t=>t.length>=3&&!HESTOP.has(t));if(!ts.length)return null;
  let t=ts.sort((a,b)=>b.length-a.length)[0];if(ts.length===1&&/^לה/.test(t)&&t.length>=5)t=t.slice(2);else if(ts.length===1&&/^ל/.test(t)&&t.length>=4)t=t.slice(1);
  const k=heSk(t);return k.length>=3?k:null}
function wFreqW(w){const e=String(w.e||'').toLowerCase().trim(),f=wFreq(e);if(!f)return 0;const L=DIX[e]||[];if(L.length<2)return f;
  const c=wCard(w);if(!c)return f/L.length;if(WFQC.has(c.id))return WFQC.get(c.id);const P=sPoolX()||[];
  const re=new RegExp('\\b'+e.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ed|d|ing|ly)?\\b','i');
  /* hand-made weights per meaning (src/mfreq.json, in DIX order): how common each meaning is in exam-style texts */
  const MF=AMD&&AMD.mf&&AMD.mf[e];if(Array.isArray(MF)&&MF.length===L.length){const sm=MF.reduce((a,b)=>a+b,0)||1;L.forEach((k,i)=>WFQC.set(k.id,f*MF[i]/sm));return WFQC.get(c.id)}
  const sk=L.map(k=>k.h.map(heMeanSk).filter(Boolean));let tot=0;const hits=L.map(()=>0);
  P.forEach(x=>{if(!x.he||!re.test(x.t))return;const H=heRaw(x.he).map(heSk);let any=0;
    sk.forEach((S,i)=>{if(S.some(m=>H.some(h=>h.includes(m)))){hits[i]++;any=1}});tot+=any});
  /* no translated sentence: the dictionary's first meaning is usually the common one */
  const wt=L.map((k,i)=>tot?hits[i]:1/(i+1)),sum=wt.reduce((a,b)=>a+b,0)||1;
  L.forEach((k,i)=>WFQC.set(k.id,f*wt[i]/sum));return WFQC.get(c.id)}
/* the queue of words to learn (Nov 11, her request): the words that appear most in the sample questions come first; among equally common words
   (and all words that never appear in them) the old order stays – words she collected from questions, then dictionary cards marked ✗, then unmarked
   ones, easier levels first. Only meanings marked ✗ or unmarked ever start (wNewOk). */
/* a waiting word may start only if it is a dictionary meaning marked ✗ or not marked (never ✓, never outside the dictionary) */
function wNewOk(w){if(!w||typeof w.e!=='string'||!w.e)return false;if(w.src&&String(w.src).startsWith('dict:')){const c=W[String(w.src).slice(5)];return !!c&&!isY(c)}
  const d=dictFind(w.e);return !!d&&d.cards.some(c=>!isY(c))}
function wKnownCard(w){if(!w.src||!w.src.startsWith('dict:'))return false;const c=W[w.src.slice(5)];return !!(c&&isY(c))}
function wQueue(n){const seen=new Set(Object.keys(AMS.w).filter(k=>AMS.w[k].st>0)),cand=[],extra=[];
  Object.values(AMS.w).filter(w=>w&&w.st===0&&wNewOk(w)).sort((a,b)=>(a.add||0)-(b.add||0)).forEach((w,i)=>{seen.add(wK(w));cand.push({w,f:wFreqW(w),r:0,i})});
  const mk=w=>({k:'c:'+w.id,e:w.e,h:w.h[0],c:w.s||'',src:'dict:'+w.id,st:0,fresh:1});
  /* one card = one meaning: each meaning of a word is learned on its own */
  DW.forEach((w,i)=>{const k='c:'+w.id;if(seen.has(k)||AMS.w[k]||isY(w))return;seen.add(k);
    (AMS.w[wKey(w.e)]?extra:cand).push({w:mk(w),f:wFreqW(mk(w)),r:isN(w)?1:2,i})});
  /* words she asked to learn soon (collected, r 0) come first, then by how often they appear in the exam questions */
  cand.sort((a,b)=>(a.r?1:0)-(b.r?1:0)||b.f-a.f||a.r-b.r||a.i-b.i);
  const out=cand.slice(0,n).map(x=>x.w);if(out.length<n)extra.sort((a,b)=>a.r-b.r||a.i-b.i).slice(0,n-out.length).forEach(x=>out.push(x.w));return out}
function wQueueCount(){const k=new Set(Object.keys(AMS.w));let n=Object.values(AMS.w).filter(w=>w&&w.st===0&&wNewOk(w)).length;
  return n+DW.filter(w=>!isY(w)&&!k.has('c:'+w.id)&&!k.has(wKey(w.e))).length}
function wMaster(w){w=wLive(w);w.st=WMAST;w.due=0;if(WTROFF)w.pv=2;
  if(w.src&&w.src.startsWith('dict:')){const c=W[w.src.slice(5)];if(c&&!isY(c))setKnow(c.id,'y');return}
  const d=dictFind(w.e);if(d)d.cards.forEach(c=>{if(!isY(c))setKnow(c.id,'y')})}
/* the dictionary card behind a workshop word (for its tip, notes, sentence and translation) */
function wCard(w){if(w.k&&String(w.k).startsWith('c:')&&W[String(w.k).slice(2)])return W[String(w.k).slice(2)];if(w.src&&w.src.startsWith('dict:'))return W[w.src.slice(5)]||null;const d=dictFind(w.e);if(!d)return null;return d.cards.find(c=>heMatch(c.h[0],w.h||''))||d.cards[0]}
/* 🧭 tips from the methods, for words where they really apply */
function wMethodTips(w){const out=[],e=String(w.e||'').toLowerCase().trim(),P=AMD&&AMD.px,L=AMD&&AMD.lists;if(!e)return out;
  for(const [he,k,ws,tip] of CONN)if(ws.includes(e)){out.push(['🔗','מילת קישור – '+he,tip+' בהשלמת משפטים ובניסוח מחדש מילה כזו היא בדרך כלל הרמז לתשובה.']);break}
  if(L&&L.conf){const it=L.conf.find(x=>x.e.toLowerCase()===e);if(it){const sib=L.conf.filter(x=>x.g===it.g&&x!==it);if(sib.length)out.push(['⚠️','מילים שקל לבלבל איתה',sib.map(x=>`<bdi>${esc(x.e)}</bdi> = ${esc(x.h)}`).join(' · ')+'. לתת לכל אחת אסוציאציה משלה.'])}}
  const pv=L&&(L.pv||[]).find(x=>x.e.toLowerCase()===e);
  if(pv||/^[a-z]+ (up|out|off|down|in|on|over|away|back|into|through|after|for|with|about|across|along|around|apart|forward)$/.test(e))out.push(['🧩','פועל מורכב','פועל + מילת יחס = יחידת משמעות אחת, ולפעמים שונה לגמרי מהחלקים. לא לתרגם מילה־מילה – לזכור את הצירוף כמילה אחת.']);
  else if(L&&(L.id||[]).some(x=>x.e.toLowerCase()===e))out.push(['💬','ביטוי','המשמעות של כל הצירוף יחד שונה מהמילים לחוד – לזכור אותו כיחידה אחת.']);
  if(P&&!e.includes(' ')){const PX=wPxMap();
    const base=b=>{for(const c of [b,b+'e',b.replace(/i$/,'y'),/(.)\1$/.test(b)?b.slice(0,-1):''])if(c&&c.length>=3&&DIX[c])return {e:c,h:[...new Set(DIX[c].map(x=>x.h[0]))].slice(0,2).join(' / ')};return null};
    let pre=null;for(const [t,h] of PX.pre){if(e.startsWith(t)&&e.length-t.length>=3){const b=base(e.slice(t.length));if(b&&b.e!==e){pre=`<bdi>${t}-</bdi> = ${esc(h)} &nbsp;+&nbsp; <bdi>${b.e}</bdi> = ${esc(b.h)}`;break}}}
    if(!pre)for(const E of P.pre)if(E.ex.some(([x])=>x.toLowerCase()===e)){pre=`מתחילה ב־<bdi>${esc(E.p)}-</bdi> = ${esc(wPxH(E.h))}`;break}
    if(pre)out.push(['🧬','פירוק המילה (תחילית)',pre+'. כך אפשר לנחש גם מילים שלא ראית.']);
    let suf=null;for(const [t,h] of PX.suf){if(e.endsWith(t)&&e.length-t.length>=3){const b=base(e.slice(0,-t.length));if(b&&b.e!==e){suf=`<bdi>${b.e}</bdi> = ${esc(b.h)} &nbsp;+&nbsp; <bdi>-${t}</bdi> = ${esc(h)}`;break}}}
    if(suf)out.push(['🧬','פירוק המילה (סופית)',suf+'.'])}
  const ai=AMAI['as|'+wK(w)];if(ai&&ai.method_tip)out.push(['🧭','טיפ מהשיטה',bdiEsc(ai.method_tip)]);
  return out}
/* prefixes / suffixes from the PDF (+ a few very common ones it lacks), longest first, meanings of a repeated one joined */
const wPxH=h=>String(h).replace(/\(.*$|\).*$/,'').replace(/\s+/g,' ').trim().replace(/[,;]$/,'');
let WPX=null;function wPxMap(){if(WPX)return WPX;const P=AMD.px,m={pre:{},suf:{}};
  const add=(k,t,h)=>{h=wPxH(h);if(!h)return;const o=m[k][t]=m[k][t]||[];if(!o.includes(h))o.push(h)};
  ['pre','suf'].forEach(k=>P[k].forEach(E=>E.p.toLowerCase().split(/[^a-z]+/).filter(t=>t.length>=2).forEach(t=>add(k,t,E.h))));
  add('pre','un','לא, ההיפך');add('suf','ful','מלא ב־');add('suf','ment','הופך פועל לשם עצם');add('suf','ness','הופך תואר לשם עצם');add('suf','ly','באופן…');
  const L=k=>Object.entries(m[k]).map(([t,h])=>[t,h.slice(0,2).join(' / ')]).sort((a,b)=>b[0].length-a[0].length);return WPX={pre:L('pre'),suf:L('suf')}}
function wMethodBox(w){const T=wMethodTips(w);return T.length?`<div class="am-box am-mtip"><h4>🧭 טיפ מהשיטה</h4>${T.map(([i,t,d])=>`<div class="am-rec"><span>${i}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>`:''}
/* Hebrew answer check: does what she typed match one of the meanings? */
const heNorm=t=>String(t).replace(/[\u0591-\u05C7]/g,'').replace(/[^\u05D0-\u05EA ]/g,' ').replace(/\s+/g,' ').trim();
function heMatch(typed,h){const a=heNorm(typed);if(a.length<2)return false;const ms=String(h).split(/[·;,/()]| או /).map(heNorm).filter(x=>x.length>1);
  const strip=x=>x.replace(/^(ו|ה|ל|ב|מ|ש)(?=..)/,'');
  return ms.some(m=>{if(m===a||m.includes(a)&&a.length>=3||a.includes(m)&&m.length>=3)return true;
    const at=a.split(' ').map(strip),mt=m.split(' ').map(strip);return at.some(x=>x.length>=3&&mt.some(y=>y.length>=3&&(x===y||x.startsWith(y)||y.startsWith(x))))})}
function lev(a,b){a=a.toLowerCase();b=b.toLowerCase();const d=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
/* Dec 16 (her request – "in the reviews every option must fit the sentence grammatically"): the options are shown in the form the word has in the sentence
   (published → included, performing → conducting…), like the exam; the value of each option stays its dictionary word */
let IRRINV=null;
function wTok(s,e){if(!s||!e)return '';const st=e.toLowerCase().slice(0,Math.max(3,e.length-2)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');{const sp=wLongSpans(s,e),r=new RegExp('\\b'+st+'[a-z]*','gi');let m;while((m=r.exec(s)))if(wFormMatch(m[0],e)&&!wInLong(sp,m.index,/\s/.test(e)?e.length:m[0].length))return m[0]}
  const lo=e.toLowerCase();const m2=String(s).match(/[A-Za-z]+/g)||[];return m2.find(x=>IRR[x.toLowerCase()]===lo)||''}
function wFormKind(tok,e){tok=String(tok||'').toLowerCase();e=String(e||'').toLowerCase();if(!tok||tok===e||/\s/.test(e))return '';
  if(IRR[tok]===e){const L=Object.keys(IRR).filter(f=>IRR[f]===e);return L.length>1&&tok===L[L.length-1]?'en':'ed'}
  if(/ing$/.test(tok)&&!/ing$/.test(e))return 'ing';if(/ed$/.test(tok)&&!/ed$/.test(e))return 'ed';if(/ly$/.test(tok)&&!/ly$/.test(e))return 'ly';if(tok===e+'s'||tok===e+'es'||/[^aeiou]y$/.test(e)&&tok===e.slice(0,-1)+'ies')return 's';return ''}
function wInfl(o,kind){if(!kind)return o;const ws=String(o).split(' ');let v=ws[0].toLowerCase();
  if(!IRRINV){IRRINV={};for(const [f,b] of Object.entries(IRR)){(IRRINV[b]=IRRINV[b]||[]).push(f)}}
  const cvc=/^[^aeiou]*[aeiou][bdgklmnprtv]$/.test(v);
  if(kind==='ed'||kind==='en'){const L=IRRINV[v];if(L&&L.length){/* IRR lists the past first, the participle last (began, begun) */v=kind==='en'?L[L.length-1]:L[0]}
    else v=/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':cvc?v+v.slice(-1)+'ed':v+'ed'}
  else if(kind==='ing')v=/ie$/.test(v)?v.slice(0,-2)+'ying':/[^e]e$/.test(v)&&v!=='be'?v.slice(0,-1)+'ing':cvc?v+v.slice(-1)+'ing':v+'ing';
  else if(kind==='s')v=/(s|x|z|ch|sh)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
  else if(kind==='ly')v=/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ily':/le$/.test(v)?v.slice(0,-1)+'y':v+'ly';
  ws[0]=v;return ws.join(' ')}
/* Dec 20 (her screenshot: "accordinged"): an option put into the sentence's form must be a real English word – a form no word list knows
   (AUDX = every word recorded, the dictionary, irregular forms) is never shown; that option is banned for this word and another is drawn */
const wRealW=x=>{x=String(x||'').toLowerCase();return /\s/.test(x)||AUDX.has(x)||WORDSET.has(x)||!!IRR[x]||(()=>{const d=dictFind(x);return !!d&&d.e.toLowerCase()===x})()};
function wFormFix(w,en){if(!en)return;const k=wK(w);for(let n=0;n<12;n++){const LB=wOptLab(w,en,1),O=wOpts(w),bad=O.filter(o=>o!==w.e&&LB(o).toLowerCase()!==o.toLowerCase()&&!wRealW(LB(o))).map(o=>o.toLowerCase());if(!bad.length)return;
  WS.optBan=WS.optBan||{};WS.optBan[k]=[...new Set((WS.optBan[k]||[]).concat(bad))];delete WS.opts[k]}}
/* the label of every option for this sentence: the answer as it is written in the sentence, the others in the same form */
function wOptLab(w,en,raw){const tok=wTok(en,w.e),me=w.e.toLowerCase();let kind=wFormKind(tok,w.e);if(kind==='ed'&&tok){const pre=(String(en).slice(0,String(en).indexOf(tok)).match(/([A-Za-z']+)\W*$/)||[])[1];if(/^(have|has|had|having|been|be|is|are|was|were|being|am|get|gets|got|'ve|'s)$/i.test(pre||''))kind='en'}return o=>{if(String(o).toLowerCase()===me&&kind)return tok.toLowerCase();const v=wInfl(o,kind);return raw||v===o||wRealW(v)?v:o}}
/* a word in a sentence counts as the word only when it is one of its forms (wForms / irregular), or – for words of 6+ letters – shares its stem
   (decide → decided / decision); a short word's stem alone matched other words (rat → rated / rather) */
function wFormMatch(tok,e){tok=String(tok||'').toLowerCase();e=String(e||'').toLowerCase();if(!tok||!e)return false;if(/\s/.test(e))return true;
  if(tok===e||wForms(e).has(tok)||IRR[tok]===e)return true;return e.length>=6&&tok.startsWith(e.slice(0,e.length-2))}
/* Dec 20 (her screenshot: "in order" = תקין, מסודר got the sentence "In order to create pure sugar…" – that is "in order to" = על מנת, another dictionary entry):
   an occurrence of the word inside a longer dictionary phrase (in order → in order to, order → in order, fact → in fact) doesn't count */
let LONGM=null;function wLongers(e){if(!LONGM){LONGM={};const all=new Set((typeof DW!=='undefined'?DW:[]).map(d=>String(d.e||'').toLowerCase().trim()).filter(x=>/\s/.test(x)));
    all.forEach(L=>{const ws=L.split(/\s+/);for(let i=0;i<ws.length;i++)for(let j=i+1;j<=ws.length;j++){if(i===0&&j===ws.length)continue;const sub=ws.slice(i,j).join(' ');(LONGM[sub]=LONGM[sub]||[]).push(L)}})}
  return LONGM[String(e||'').toLowerCase().trim()]||[]}
function wLongSpans(s,e){const out=[];for(const L of wLongers(e)){const r=new RegExp('\\b'+L.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')+'(s|es|ed|d|ing)?\\b','gi');let m;while((m=r.exec(s)))out.push([m.index,m.index+m[0].length])}return out}
const wInLong=(sp,i,n)=>sp.some(([a,b])=>i>=a&&i+n<=b);
function blankOut(s,e){if(!s)return '';const st=e.toLowerCase().slice(0,Math.max(3,e.length-2)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const sp=wLongSpans(s,e),r=new RegExp('\\b'+st+'[a-z]*','gi');let hit=null,m;while((m=r.exec(s))){if(wFormMatch(m[0],e)&&!wInLong(sp,m.index,/\s/.test(e)?e.length:m[0].length)){hit=m;break}}
  if(!hit)return '';return s.slice(0,hit.index)+'_'.repeat(Math.max(4,hit[0].length))+s.slice(hit.index+hit[0].length)}

/* ---------- Gemini helpers ---------- */
function aiNeedKey(){return GKEY()?'':'<p class="hint">כדי לקבל הסבר חכם צריך להפעיל את הבדיקה החכמה (מפתח ג׳מיני) בעמוד המשפטים.</p>'}
const gkResetTxt=()=>new Date(ptReset()).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
function aiWhyText(why){return {quota:'נגמרה המכסה היומית של ג׳מיני במפתח שלך (מתחדשת ב־'+gkResetTxt()+'). אפשר להוסיף מפתח נוסף בעמוד "התקדמות" ← 🔑 מפתחות ג׳מיני.',rate:'יותר מדי בקשות לג׳מיני בדקה האחרונה – נסי שוב בעוד דקה.',busy:'ג׳מיני עמוס כרגע – נסי שוב עוד רגע.',timeout:'ג׳מיני לא ענה בזמן – נסי שוב.',key:'מפתח ג׳מיני לא תקין.',mixed:'התשובה הגיעה משובשת – נסי שוב.'}[why]||('לא הצלחתי לקבל תשובה ('+(why||'שגיאה')+').')}
/* 🔑 Gemini keys (Dec 9): status + a sheet to add / replace keys – several keys from different Google projects, used in turn */
function gkStatus(){const K=gkList(),t=Date.now(),dead=Object.keys(GQD).filter(x=>GQD[x]>t);if(!K.length)return 'אין מפתח';
  const full=K.filter(k=>dead.filter(x=>x.startsWith(gkId(k)+'|')).length>=4).length;return K.length+(K.length>1?' מפתחות':' מפתח')+(full?' · '+full+' הגיעו למכסה היום':' · פעיל')}
function gkSheet(){const K=gkList(),t=Date.now();
  amSheet('🔑 מפתחות ג׳מיני',`<p>ג׳מיני (הבדיקות, המשפטים וההסברים) עובד עם מפתח חינמי של גוגל. <b>המכסה היומית היא לכל פרויקט בגוגל</b> – אם האפליקציה האחרת שלך משתמשת במפתח מאותו פרויקט, הן חולקות את אותה מכסה.</p>
  <p><b>מה לעשות:</b> להיכנס ל־<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> ← Create API key ← לבחור <b>Create API key in new project</b> (פרויקט חדש, לא של האפליקציה האחרת) ← להעתיק ולהדביק כאן. אפשר כמה מפתחות מכמה פרויקטים – כשאחד מגיע למכסה עוברים לבא.</p>
  ${K.map((k,i)=>{const d=Object.keys(GQD).filter(x=>x.startsWith(gkId(k)+'|')&&GQD[x]>t).length;return `<p>מפתח ${i+1} (…${esc(gkId(k))}): ${d?d+' מודלים הגיעו למכסה היום (מתחדש ב־'+gkResetTxt()+')':'✓ פעיל'}</p>`}).join('')}
  <input class="inp" id="gkNew" dir="ltr" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="מפתח נוסף (מתחיל ב־AIza)">
  <div class="row2"><button class="btn" id="gkAdd">➕ להוסיף מפתח</button>${K.length>1?'<button class="btn secondary" id="gkDrop">להשאיר רק את הראשון</button>':''}</div>
  <p class="hint">המפתחות נשמרים בחשבון שלך ועוברים לכל המכשירים.</p>`);
  const ad=$('gkAdd');if(ad)ad.onclick=()=>{const v=($('gkNew').value||'').trim();if(!/^[A-Za-z0-9_\-.]{20,}$/.test(v)){amToast('המפתח לא נראה תקין – צריך להעתיק אותו בשלמותו');return}
    if(K.includes(v)){amToast('המפתח הזה כבר קיים');return}setGKey([...gkOwn(),v].join(','));GQLAST=0;amToast('✓ המפתח נוסף');const sh=$('amSheet');if(sh)sh.remove();if(S.screen==='amp')draw()};
  const dr=$('gkDrop');if(dr)dr.onclick=()=>{setGKey(gkOwn()[0]||'');amToast('נשאר מפתח אחד');const sh=$('amSheet');if(sh)sh.remove();if(S.screen==='amp')draw()}}
const AIP={};
async function aiCached(key,prompt,temp,max,xo){if(!AMAIOK&&!AMAI[key])await AMAIR;if(AMAI[key]&&!AMAI[key].err)return AMAI[key];if(AIP[key])return AIP[key];
  AIP[key]=(async()=>{const r=await aiRun('','',null,{prompt,temp:temp??.3,max,...(xo||{})});delete AIP[key];
    if(r&&r.j){AMAI[key]={...r.j,mdl:r.mdl,t:amNow()};amAiSave();return AMAI[key]}return {err:aiWhyText(r&&r.why)}})();return AIP[key]}
/* 🌐 translate the answer options after answering (her request, Nov 30): Gemini translates them in the question's context, else Google per option */
const OTRO={},OTRP={};
function amOtrGet(q,id){const k0='otr|'+id;if(AMAI[k0]&&!AMAI[k0].err)return Promise.resolve(AMAI[k0]);if(OTRP[id])return OTRP[id];return OTRP[id]=amOtrRun(q,id)}
async function amOtrRun(q,id){const k='otr|'+id;delete AMAI[k];let o=null;
  if(GKEY()){try{const r=await aiCached(k,`Translate each answer option of this English exam question into Hebrew, with the meaning it has in this question (short, natural Hebrew; a word → its Hebrew word, a sentence → its full translation). Keep the order.\n${qText(q)}\nReply as JSON: {"o":["...", ...]} with exactly ${q.o.length} items.`,.2,1500);if(r&&Array.isArray(r.o)&&r.o.length===q.o.length&&r.o.every(x=>/[\u05d0-\u05ea]/.test(String(x))))o=r.o.map(String)}catch(x){}}
  if(!o){const g=[];for(const t of q.o){let v='';try{const r=await trGoogle(t,'en','he');if(r&&/[\u05d0-\u05ea]/.test(r.main||''))v=r.main}catch(x){}g.push(v)}if(g.some(Boolean))o=g}
  AMAI[k]=o?{o,t:amNow()}:{err:'לא הצלחתי לתרגם את התשובות – נסי שוב'};if(o)amAiSave();delete OTRP[id];return AMAI[k]}
function qText(q){const T=q.x&&AMD.x[q.x];
  return (T?'PASSAGE:\n'+[].concat(T.l||T.say||[]).join('\n')+'\n\n':'')+(q.ctx?'SITUATION: '+q.ctx+'\n':'')+(q.say?'TEXT HEARD: '+q.say+'\n':'')+(q.base?'BASE WORD (bold): '+q.base+'\n':'')+'QUESTION ('+AMTN[q.t]+'): '+q.q+'\n'+(q.o||[]).map((o,i)=>'('+(i+1)+') '+o).join('\n')+'\nCORRECT ANSWER: '+(typeof q.a==='string'?q.a:'('+q.a+')')+
    (q.he?'\nHebrew translation (from the course book): '+q.he:'')+(q.oh&&q.oh.length?'\nBook notes per option: '+q.oh.map((o,i)=>'('+(i+1)+') '+o).join(' | '):'')+(q.ex?'\nBook explanation: '+q.ex:'')}
const AIHE='Write in simple, everyday Hebrew, using only regular Hebrew letters (English words may appear in Latin letters). Be short and concrete. Answer ONLY with JSON.';
function promptMethod(q){return `You are an expert Israeli psychometric-exam English teacher. Explain to a Hebrew-speaking student, step by step, how to solve this ${q.t==='yb'?'basic English':q.t==='sc'?'Sentence Completion':q.t==='rs'?'Restatement':isNT(q.t)?AMEN[q.t]||q.t:'Reading Comprehension'} question using the course method.
${q.t==='wf'?'Method: 1) find the role of the gap from the words around it (a/the → noun, is/was/very → adjective, after a verb → adverb, can/will → verb), 2) name the part of speech needed, 3) change the bold base word with the right prefix / suffix (-tion, -ment, -ness, -ful, -less, -ly, -ize, un-, dis-…), 4) check plural / tense / negative meaning, 5) re-read the sentence.':q.t==='gc'?'Method: 1) find which grammar point the gap tests (tense, conditional, relative word, to / -ing, passive, comparison, preposition), 2) find the clues in the sentence (time words, if, who / which, the verb before the gap), 3) choose the only form that fits every clue, 4) eliminate each other option with its reason.':q.t==='lc'?'Method: 1) understand the situation (who is talking, to whom, about what), 2) follow the logic of the last sentence and its connector (however / so / because), 3) predict what has to come next, 4) choose the option that continues that logic; eliminate options unrelated to the topic.':q.t==='lq'?'Method: 1) read the question before listening, 2) catch the main point and the key details, 3) notice connectors (but / so / because) and the speaker\'s opinion, 4) eliminate options that add information, exaggerate or contradict what was said.':q.t==='yb'?'This is a basic English exercise ('+(q.ch||'')+'). Explain which grammar or vocabulary point it tests and why the correct answer fits.':q.t==='sc'?'Method: 1) read the sentence and translate it in your head WITHOUT looking at the options, 2) find the clue (a connector like but/although/because, a word that the blank must agree with or contrast with), 3) predict the missing word in Hebrew, 4) only then look for an option with that meaning, 5) re-read the full sentence.':q.t==='rs'?'Method: 1) translate the original and find its structure: who/what, what is said, and the relation between the parts (connector: contrast / cause / result / addition / time / condition), 2) eliminate options: added information, changed relation (different connector family), exaggeration (always/never/all), contradiction, reversed cause and effect, missing essential information, 3) check the last option fully.':'Method: identify the question type (main idea / paragraph / detail / function of a detail / inference / vocabulary / refer to), locate the exact sentence in the passage (by line or keywords), read it fully, predict the answer, then eliminate distractors typical for that type.'}
${qText(q)}
JSON: {"steps":["3-5 short steps in Hebrew, each naming exactly what to notice in THIS question (quote the clue English words)"],"rule":"one short general rule in Hebrew to remember for similar questions"}
${AIHE}`}
function promptWhy(q,choice,why,note){return `You are an expert, warm Israeli psychometric-exam English teacher. A Hebrew-speaking student answered this question wrong. Diagnose WHY, specifically, and teach her how not to fall into it again.
${qText(q)}
STUDENT CHOSE: (${choice}) ${q.o[choice-1]}
Her own reasons: ${why.map(k=>(WHY.find(w=>w[0]===k)||[,k])[1]).join('; ')||'(none given)'}${note?'\nHer note: '+note:''}
JSON: {"title":"a 3-6 word Hebrew name for the type of mistake (e.g. 'פספוס מילת ניגוד', 'מסיח שמצטט את הקטע')","why_wrong":"2-3 Hebrew sentences: what exactly makes her choice wrong (quote the English words)","why_right":"1-2 Hebrew sentences: why the correct answer is right","method":"which step of the solving method would have prevented this, and how to apply it to this exact question","rule":"one short rule to remember","words":[{"en":"a key English word from the question or options that she probably did not know","he":"its Hebrew meaning here"}]}
Give at most 5 words. ${AIHE}`}
function promptAssoc(w,old){return `Create memory associations (mnemonics) for a Hebrew-speaking student who does not know English, for the English word "${w.e}" meaning "${w.h}" (Hebrew).
Use the keyword method: take a Hebrew word, name, loanword common in spoken Hebrew, or famous brand that SOUNDS like the English word or its first syllables, and build a vivid, specific, slightly absurd or emotional mini-scene (1-2 sentences, present tense, talking to her as "את") in which that sound-alike is directly connected to the meaning. It must be unique and surprising, easy to picture, and the meaning must be impossible to miss. No other English words.
${old&&old.length?'Do NOT repeat these earlier ideas: '+old.join(' | '):''}
Also, ONLY if it truly applies to this word, add "method_tip": one short Hebrew line based on English word structure or the psychometric course methods – e.g. a known prefix/suffix/root that explains the meaning, a family word she may know, a connector type (contrast/cause…), a common confusion with a similar-looking word, or a typical exam context. Otherwise "".
JSON: {"method_tip":"","ideas":[{"sound":"the sound-alike in Hebrew letters and which part of the English word it matches, e.g. 'אבנדון ← abandon'","scene":"the scene in Hebrew","link":"one short line: «${w.e}» נשמע כמו ... ← ..."},{...},{...}]} – exactly 3 different ideas. ${AIHE}`}
/* Dec 20 (her screenshot: condition = "להכשיר, להתאים", Gemini wrote "You must condition your hair" = לשים קונדישנר, and its own check passed it):
   a Hebrew meaning can be read several ways, so every sentence prompt / check gets the card's own example (+ its translation) as the sense to keep,
   and the word's other meanings as senses to avoid; any other sense of the English word is wrong too */
function wSense(w){const c=typeof wCard==='function'?wCard(w):null,ex=c&&c.s,x=c&&EXTRA[c.xid||c.id],tr=x&&x.tr,om=wOtherMeanings(w);
  return (ex?` The sense is EXACTLY the one in this dictionary example: «${ex}»${tr?` (Hebrew: «${tr}»)`:''} – the word must do the same job as there.`:'')+(om.length?` NOT these other meanings of "${w.e}": ${om.map(m=>'"'+m+'"').join(', ')}.`:'')+` Any other sense of "${w.e}" that is not "${w.h}" (e.g. a sense close in English but translated differently in Hebrew) is WRONG.`}
function promptTrSent(w,old,lv){return `Write ONE English sentence for a Hebrew-speaking learner preparing for the Amirnet / psychometric English exam. It must use the English word "${w.e}" in exactly this meaning: "${w.h}" (Hebrew).${wSense(w)}
${lv===3?'Level: HARD – like a sentence in the exam itself: academic register, 18–30 words, two clauses joined by a connector (although, whereas, however, because, despite…), CEFR B2–C1.':lv===2?'Level: MEDIUM – CEFR B1, 10–16 words, a natural sentence like in a simple article, may have one connector.':'Level: EASY – every other word very common and simple (CEFR A1–A2, 5–12 words), so the learner understands everything except "'+w.e+'". Everyday situation, concrete, natural.'}
It must be COMPLETELY different from these sentences – another situation, other people, another place, other words (not a variation of them): ${JSON.stringify(old||[])}.
Before answering, check the word really means "${w.h}" in your sentence (not another meaning of "${w.e}"). The sentence must sound natural and realistic – something a native speaker would really say about a real situation (e.g. NOT "put our travel bags in this case" – bags don't go inside a case); use only verb + noun pairs natives really use together – NOT "conduct a rehearsal" (a band holds a rehearsal; conduct goes with a survey, an experiment, an investigation). Never use a fixed expression in which the word has another meaning (e.g. "in this case" = במקרה הזה, when the meaning is a box).
JSON: {"w_he":"the Hebrew word(s) in your translation that translate \"${w.e}\" – use the meaning's own Hebrew word (\"${w.h}\") or a form of it in the translation","en":"the sentence","he":"a natural, grammatically correct Hebrew translation of the whole sentence – correct verb forms (e.g. command: השווי / תשווי, never a made-up form like תשוות), correct prepositions (compare X with Y = להשוות את X ל-Y), as an Israeli would say it; read it again and fix any mistake before answering"}
${AIHE}`}
/* a second, strict check of every sentence Gemini writes (Nov 25, her report: "We can put our travel bags in this case" – unnatural, and "in this case" reads as במקרה הזה; "this happens a lot"): natural and realistic, exactly this meaning, not readable with another meaning / fixed phrase, a correct Hebrew translation. A failed check (network / quota) lets the sentence through. */
function promptVerify(w,en,he){return `You are a strict native-English editor and a Hebrew editor. A learner will practise the English word "${w.e}" in the meaning "${w.h}" (Hebrew) with this sentence:
English: «${en}»${he?`\nHebrew translation: «${he}»`:''}
Reject it (ok:false) if ANY of these is true:
1. The English is not natural, idiomatic English that a native speaker would really say, or the situation is unrealistic / odd (e.g. "put our travel bags in this case", "the bridge ate the soup").
2. "${w.e}" is not used in exactly the meaning "${w.h}".${wSense(w)}
3. A reader could naturally understand "${w.e}" in another meaning or as part of a fixed expression with another meaning (e.g. "in this case" = במקרה הזה, "on the other hand").
${he?'4. The Hebrew is not a correct, natural translation of the English (wrong meaning, wrong verb forms, gender or prepositions, or sounds odd to an Israeli).':''}
Be strict – when in doubt, reject.
JSON: {"ok":true or false,"why":"short reason in English"}
Answer ONLY with JSON.`}
const VERC={};pObj('verc',VERC,'',6000);
async function sentVerify(w,en,he){if(!GKEY()||!en)return true;const key=w.e+'|'+w.h+'|'+en+'|'+(he||'');if(key in VERC)return VERC[key];
  const r=await Promise.race([aiRun('','',null,{prompt:promptVerify(w,en,he),temp:.1}),new Promise(z=>setTimeout(()=>z(null),15000))]);const j=r&&r.j;
  const ok=!j||j.ok!==false;VERC[key]=ok;return ok}
/* Dec 7 (her request – making sentences took too long): one request writes 3 candidates, one request checks them all – instead of up to 3 rounds of write + check one by one */
const ASK3=`\nWrite THREE different candidates (three different situations), each following every rule above. Answer ONLY with JSON: {"items":[ <an object exactly as described above>, <another>, <another> ]}`;
function promptVerifyMany(w,cs){return `You are a strict native-English editor and a Hebrew editor. A learner will practise the English word "${w.e}" in the meaning "${w.h}" (Hebrew).${wSense(w)} Check each candidate sentence:
${cs.map((c,i)=>`${i+1}. English: «${c.en}»${c.he?` | Hebrew: «${String(c.he).replace(/\[\[|\]\]/g,'')}»`:''}`).join('\n')}
A candidate is NOT ok if: the English is not natural, idiomatic English a native speaker would really say, or the situation is odd; the word is not in a collocation natives really use (e.g. "conduct a rehearsal" is wrong – people hold / have a rehearsal; check the verb + noun pair); "${w.e}" is not used in exactly the meaning "${w.h}"; a reader could understand "${w.e}" in another meaning or as part of a fixed expression with another meaning; or the Hebrew is not a correct, natural translation (meaning, verb forms, gender, prepositions). Be strict.
JSON: {"results":[{"ok":true or false,"why":"short reason"}, … one per candidate, in order]}
Answer ONLY with JSON.`}
async function sentVerifyMany(w,cs,cap){if(!GKEY()||!cs.length)return 0;const kk=c=>w.e+'|'+w.h+'|'+c.en+'|'+String(c.he||'').replace(/\[\[|\]\]/g,'');
  const i0=cs.findIndex(c=>VERC[kk(c)]===true);if(i0>=0)return i0;const todo=cs.filter(c=>!(kk(c) in VERC));if(!todo.length)return -1;
  const r=await Promise.race([aiRun('','',null,{prompt:promptVerifyMany(w,todo),temp:.1,max:500}),new Promise(z=>setTimeout(()=>z(null),cap||15000))]);const R=r&&r.j&&Array.isArray(r.j.results)?r.j.results:null;
  if(!R)return cs.indexOf(todo[0]);todo.forEach((c,i)=>{VERC[kk(c)]=!(R[i]&&R[i].ok===false)});return cs.findIndex(c=>VERC[kk(c)]===true)}
/* Dec 7 (her request – "find another way", making sentences still took too long): when a round opens, every word's sentence is written in ONE batch request
   (a few words per request, run together) and checked in ONE request – instead of two requests per word, one word after another.
   While BQ is open, genChecked calls are collected and answered by the batch; a word the batch couldn't give falls back to its own request. */
let BQ=null;
/* a sentence made in the background redraws the page only when it is for the word on screen (a batch finishing must not redraw under her typing) */
const wOnScr=k=>!WS||!WS.list||WS.list[WS.i]===k||!!WS.view;
async function genChecked(w,mk,accept,tries){if(BQ)return new Promise(res=>BQ.push({w,mk,accept,tries,res}));return genChecked0(w,mk,accept,tries)}
function promptVerifyAll(L){return `You are a strict native-English editor and a Hebrew editor. Learners will practise English words with these sentences. Check each candidate:
${L.map((x,i)=>`${i+1}. word "${x.w.e}" in the meaning "${x.w.h}"${(()=>{const c=wCard(x.w);return c&&c.s?` (sense as in «${c.s}»${wOtherMeanings(x.w).length?'; not '+wOtherMeanings(x.w).map(m=>'"'+m+'"').join(', '):''})`:''})()}: English «${x.c.en}»${x.c.he?` | Hebrew «${String(x.c.he).replace(/\[\[|\]\]/g,'')}»`:''}`).join('\n')}
A candidate is NOT ok if: the English is not natural, idiomatic English a native speaker would really say, or the situation is odd; the word is not in a collocation natives really use (e.g. "conduct a rehearsal" is wrong – people hold / have a rehearsal; check the verb + noun pair); the word is not used in exactly the given meaning; a reader could understand it in another meaning or as part of a fixed expression with another meaning; or the Hebrew is not a correct, natural translation (meaning, verb forms, gender, prepositions). Be strict.
JSON: {"results":[{"ok":true or false}, … one per candidate, in order]}
Answer ONLY with JSON.`}
async function genBatch(Q){if(!Q.length)return;const chunks=[];for(let i=0;i<Q.length;i+=5)chunks.push(Q.slice(i,i+5));
  await Promise.all(chunks.map(async C=>{let out=null;
    try{const pr=`You write practice sentences for a Hebrew-speaking learner. There are ${C.length} separate tasks below. Do each task by its own instructions, and for each write THREE different candidates (three different situations).

`+C.map((x,i)=>`=== TASK ${i+1} ===
`+x.mk([]).replace(/Write ONE /,'Write ').replace(/\nJSON:[\s\S]*$/,m=>'\nEach candidate is an object like this – '+m.slice(1))).join('\n\n')+`

Answer ONLY with JSON: {"tasks":[{"items":[<candidate>,<candidate>,<candidate>]}, … one per task, in order]}`;
      const r=await Promise.race([aiRun('','',null,{prompt:pr,temp:.9,max:5000,hedge:8000,cap:40000,bg:1}),new Promise(z=>setTimeout(()=>z(null),100000))]);out=r&&r.j&&Array.isArray(r.j.tasks)?r.j.tasks:null}catch(e){}
    const L=[];C.forEach((x,i)=>{x.cs=[];const it=out&&out[i]&&(Array.isArray(out[i].items)?out[i].items:[out[i]])||[];for(const o of it){let c=null;try{c=o&&x.accept(o)}catch(e){}if(c&&!x.cs.some(y=>y.en===c.en)){x.cs.push(c);L.push({w:x.w,c,x})}}});
    if(L.length){const kk=(w,c)=>w.e+'|'+w.h+'|'+c.en+'|'+String(c.he||'').replace(/\[\[|\]\]/g,'');const todo=L.filter(y=>!(kk(y.w,y.c) in VERC));
      if(todo.length){let R=null;try{const r=await Promise.race([aiRun('','',null,{prompt:promptVerifyAll(todo),temp:.1,max:900,hedge:5000,bg:1}),new Promise(z=>setTimeout(()=>z(null),80000))]);R=r&&r.j&&Array.isArray(r.j.results)?r.j.results:null}catch(e){}
        todo.forEach((y,i)=>{VERC[kk(y.w,y.c)]=R?!(R[i]&&R[i].ok===false):true})}
      C.forEach(x=>{x.ok=x.cs.find(c=>VERC[kk(x.w,c)]===true)||null})}
    C.forEach(x=>{if(x.ok)x.res(x.ok);else genChecked0(x.w,x.mk,x.accept,x.tries).then(x.res,()=>x.res(null))})}))}
/* every word of the round (except the one on screen, which asks by itself at once) through the batch */
async function wBatchPrep(){if(!GKEY()||!WS||!WS.list)return;const Q=[];BQ=Q;try{for(let j=WS.i+1;j<WS.list.length;j++){const w=AMS.w[WS.list[j]];if(!w||(typeof wgOf==='function'&&wgOf(WS.list[j])))continue;let t='';try{t=wTaskNow(w)}catch(e){continue}
    try{if(t==='tr')trSent(w);else if(t==='mc'&&wRevNow(w))wRevSent(w);else if(t==='hecl')wHeRev(w)}catch(e){}}}finally{BQ=null}
  await genBatch(Q);await optBatch()}
/* the "only one option fits" check for every prepared word of the round in one request; words with a fitting wrong option get it banned and are checked again one by one */
async function optBatch(){if(!GKEY()||!WS||!WS.list)return;const L=[];
  for(let j=WS.i+1;j<WS.list.length&&L.length<14;j++){const k=WS.list[j],w=AMS.w[k];if(!w||(typeof wgOf==='function'&&wgOf(k)))continue;let t='';try{t=wTaskNow(w)}catch(e){continue}let sent='',isHe=false,enS='';
    try{if(t==='mc'&&wRevNow(w)){const r=wRevSent(w);if(r&&r.en){heClashFix(w);sent=blankOut(r.en,w.e)}}else if(t==='hecl'){const r=wHeRev(w);if(r&&r.he){heClashFix(w);sent=r.he;isHe=true;enS=r.en||''}}}catch(e){}
    if(sent&&!optOk(w,sent)&&!OPTP[optKey(w,sent)]){const LB=wOptLab(w,isHe?enS:(wRevSent(w)||{}).en||''),wr=wOpts(w).filter(o=>o!==w.e),back={};wr.concat(w.e).forEach(o=>back[LB(o).toLowerCase()]=o.toLowerCase());L.push({w,k,sent,isHe,enS,wrong:wr,lw:wr.map(LB),la:LB(w.e),back})}}
  if(!L.length)return;let R=null;
  try{const pr=`Vocabulary questions for a Hebrew-speaking student: in each, she chooses the English word that fills the gap. The student tells words apart only by their Hebrew meaning, so an option whose Hebrew translation is the same as the answer's (e.g. who / which / that = אשר / ש-), a synonym, a more general / more specific word (rodent for rat), or any word that makes a grammatical, sensible sentence – even with a somewhat different meaning (e.g. once / when / however for connectors) – ALSO fits. Put each option into the gap and read the sentence. Be strict. Judge each option alone: would a teacher have to accept it as a correct answer? Nouns of the same family fit too (e.g. «The ___ weakened him»: illness, infection, disease, injury all fit). When you are not sure – count it as fitting.
`+`The intended answer is NOT given (all options are listed in random order) – list in also_fit EVERY option that fits. For an English sentence: it gives a grammatical, natural, sensible sentence a native speaker could really say. For a Hebrew sentence (she sees only the Hebrew): it fits when it gives a natural sentence in the English gap OR its Hebrew translation makes sense in the Hebrew gap (e.g. «The doctor must ___ the surgery»: perform, conduct both fit).
`+L.map((x,i)=>`${i+1}. ${x.isHe?`Hebrew sentence (gap = the hidden Hebrew word): «${x.sent}»${x.enS?` | the same in English with the gap: «${blankOut(x.enS,x.w.e)}»`:''} | options: ${JSON.stringify(x.lw.concat(x.la).sort(()=>Math.random()-.5))}`:`Sentence: «${x.sent}» | options: ${JSON.stringify(x.lw.concat(x.la).sort(()=>Math.random()-.5))}`}`).join('\n')+`
Also list in "gram" every option that is NOT grammatically correct in the (English) gap – wrong part of speech or form; on the exam all options fit grammatically and only one fits the meaning.
JSON: {"results":[{"also_fit":["..."],"gram":["..."]}, … one per question, in order]}`;
    const r=await Promise.race([aiRun('','',null,{prompt:pr,temp:.1,max:900,hedge:5000,bg:1}),new Promise(z=>setTimeout(()=>z(null),60000))]);R=r&&r.j&&Array.isArray(r.j.results)?r.j.results:null}catch(e){}
  if(!R||!WS||!WS.list)return;L.forEach((x,i)=>{const a=WS&&WS.list[WS.i]!==x.k&&R[i]&&Array.isArray(R[i].also_fit)?R[i].also_fit.concat(Array.isArray(R[i].gram)?R[i].gram:[]).map(y=>String(y).toLowerCase().trim()).map(y=>x.back[y]||y).filter(y=>x.wrong.some(o=>o.toLowerCase()===y)):null;if(!a)return;
    if(!a.length){OPTV[optKey(x.w,x.sent)]=(WS.opts[x.k]||[]).join('|')}else{WS.optBan=WS.optBan||{};WS.optBan[x.k]=[...new Set((WS.optBan[x.k]||[]).concat(a))];delete WS.opts[x.k]}});
  OPTVS.save();wSave()}
/* Dec 7 (her request – "find another way"): everything is made in the background as soon as the app opens on the hub, long before she gets there:
   today's review sentences (one batch for all due words), the new-words step's translation sentences, and the explanation + word hints of every question of today's question steps */
let WARMT=0;
function amWarmUp(){if(!GKEY()||!AMD||Date.now()-WARMT<30*60e3)return;WARMT=Date.now();setTimeout(()=>{try{amWarmRun()}catch(e){}},1200)}
async function amWarmRun(){const real=WS,busy=real&&S.screen==='amwl';
  const fake=(o,keys,fn)=>{if(busy)return;const Q=[];WS=Object.assign({t0:-1,i:-1,list:keys,res:null,re:[],opts:{},hint:0},o);BQ=Q;try{keys.forEach(k=>{const w=AMS.w[k];if(w)try{fn(w)}catch(e){}})}finally{BQ=null;WS=real}return Q};
  const Qs=[];
  try{rpUpdate()}catch(e){}/* the reading passage gets the new words in the background */
  /* reviews due today */
  try{const due=wDue().map(w=>wK(w));if(due.length)Qs.push(...(fake({mode:'rev',step:'recall'},due,w=>{const t=wTaskNow(w);if(t==='mc'&&wRevNow(w))wRevSent(w);else if(t==='hecl')wHeRev(w)})||[]))}catch(e){}
  /* today's new words, round 1 (the translation sentence) */
  try{const P=(AMS.jp||{})[dayKey()];(P&&P.b||[]).filter(x=>x.k==='new'&&!x.done&&Array.isArray(x.ws)).forEach(x=>{const ks=x.ws.filter(k=>AMS.w[k]&&lrOf(AMS.w[k])===1&&!(AMS.w[k].trc&&AMS.w[k].trc.en));if(ks.length)Qs.push(...(fake({mode:'new',perWord:1,step:'tr'},ks,w=>trSent(w))||[]))})}catch(e){}
  if(Qs.length)genBatch(Qs).catch(()=>{});
  /* today's question steps: the set she will get (or already has) */
  try{const P=(AMS.jp||{})[dayKey()],ids=[];(P&&P.b||[]).filter(x=>x.k==='q'&&!x.done).forEach(x=>{const t0=x.qt0||0,todo=id=>{const l=amLast(id);return !l||(l[3]||0)<=t0};
      let L=(Array.isArray(x.qs)&&x.qv===2?x.qs:[]).filter(todo);if(!L.length)L=isNT(x.qt)?amNxIds(Math.max(1,x.n-x.d),x.qt):amDayIds(Math.max(1,x.n-x.d),x.qt);ids.push(...L)});
    if(AQ&&AQ.ids)ids.unshift(...AQ.ids.slice(AQ.i||0));/* and the next questions after today's (kept on the device, so the next days are ready too) */['sc','rs','rc'].forEach(t=>{try{ids.push(...amDayIds(10,t))}catch(e){}});amXplPre([...new Set(ids)].slice(0,60))}catch(e){}}
async function genChecked0(w,mk,accept,tries){const bad=[];for(let a=0;a<(tries||2);a++){
    const r=await Promise.race([aiRun('','',null,{prompt:mk(bad).replace(/Write ONE /,'Write ')+ASK3,temp:.9,max:1500}),new Promise(z=>setTimeout(()=>z(null),25000))]);const j=r&&r.j;
    const items=j?(Array.isArray(j.items)?j.items:[j]):[],cs=[];for(const it of items){let c=null;try{c=it&&accept(it)}catch(e){}if(c&&!cs.some(x=>x.en===c.en))cs.push(c)}
    if(!r||!j){GENWHY[wK(w)]=(r&&r.why)||'timeout';if(r&&['quota','key'].includes(r.why))break}else if(!cs.length)GENWHY[wK(w)]='rejected';else GENWHY[wK(w)]='verify';
    if(!cs.length)continue;/* Dec 7 (her request – still slow): the word she is waiting for doesn't wait more than 5 s for the check */const i=await sentVerifyMany(w,cs,5000);if(i>=0)return cs[i];cs.forEach(c=>bad.push(c.en))}return null}
function promptTr(w,en,he,mine){return `A Hebrew-speaking learner translated an English sentence into Hebrew, to practise the word "${w.e}" (meaning here: ${w.h}).
English: «${en}»
Reference translation: «${he}»
Her translation: «${mine}»
What counts is the word: word_ok is true if her Hebrew shows she understood "${w.e}" in this meaning ("${w.h}") – the same idea counts: a synonym, a related verb or form, an everyday / spoken way of saying it, even if its grammar is not perfect (e.g. for increase: לעלות / להעלות / להגדיל / להגביר / להוסיף are all right). word_ok is false only if she left the word out, gave it another meaning, or wrote something with a different meaning – then say which Hebrew word was expected.
The rest of the sentence does not decide the answer: when word_ok is true, ok is true. Mention ONLY real mistakes – a wrong meaning, a word left out, or wrong Hebrew grammar – each with its fix; if the word's Hebrew form is a bit off (e.g. לעלות instead of להעלות) say so gently as a small note. NEVER call a correct alternative a mistake: other word order, a synonym, "כל יום" vs "בכל יום", with or without "את", spelling slips – all fine, don't mention them. Don't invent mistakes: if her translation is fine, the feedback is a short praise only.
If the reference translation itself has a spelling mistake, give it corrected in reference_fixed (same words, only the spelling fixed); else reference_fixed is empty.
JSON: {"ok":same as word_ok,"word_ok":true or false,"feedback":"1–3 short Hebrew lines: about the word first, then only real mistakes and their fixes (if all is right – a short praise)","reference_fixed":""}
${AIHE}`}
function promptSent(w,t){return `A Hebrew-speaking English learner wrote a sentence to practise the word "${w.e}" (meaning: ${w.h}).
Sentence: «${t}»
Check grammar and spelling, and whether "${w.e}" (any grammatical form counts) is used correctly in that meaning, in a natural context.
JSON: {"ok":true if the sentence is correct and uses the word correctly,"word_ok":true or false,"fixes":["each needed change as one short Hebrew line: 'X ← Y – why'"],"corrected":"the corrected sentence (or the same)","hebrew":"Hebrew translation of the corrected sentence","tip":"if word_ok is false: one Hebrew line on how the word is really used + a short correct example; else empty"}
${AIHE}`}

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.am-hero{background:linear-gradient(135deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#000));color:var(--accent-ink);border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:10px}
.am-hero h2{margin:0;font-size:1.3rem}.am-hero p{margin:0;opacity:.92;font-size:.95rem;line-height:1.5}
.am-plan{display:flex;flex-direction:column;gap:8px}
.am-step{display:flex;align-items:center;gap:12px;background:color-mix(in srgb,var(--accent-ink) 14%,transparent);border:0;border-radius:12px;padding:10px 12px;color:inherit;text-align:right;cursor:pointer;font:inherit;width:100%}
.am-step .n{flex:none;width:30px;height:30px;border-radius:50%;background:var(--accent-ink);color:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:800}
.am-step .tx{flex:1}.am-step b{display:block}.am-step small{opacity:.85}
.am-step.done{opacity:.6}.am-step.done .n{background:transparent;color:var(--accent-ink);border:2px solid var(--accent-ink)}
.am-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.am-tile{background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:14px;text-align:right;cursor:pointer;display:flex;flex-direction:column;gap:4px;font:inherit;color:var(--ink);min-height:96px}
.am-tile .i{font-size:1.4rem}.am-tile b{font-size:1.02rem}.am-tile small{color:var(--muted);font-size:.85rem;line-height:1.35}
.am-units{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.am-unit{border:1.5px solid var(--line);background:var(--bg);border-radius:12px;min-height:58px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:inherit;color:var(--ink)}
.am-unit b{font-size:1.05rem}.am-unit small{font-size:.75rem;color:var(--muted)}
.am-unit.full{background:var(--ok-soft);border-color:var(--ok)}.am-unit.part{border-color:var(--accent)}.am-unit.mist small{color:var(--bad);font-weight:700}
.am-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.9rem;color:var(--muted)}
.am-chip{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:3px 10px;font-size:.82rem;font-weight:700;background:var(--surface);color:var(--ink)}
.am-chip.t{background:var(--accent-soft);color:var(--accent)}.am-chip.bad{background:var(--bad-soft);color:var(--bad)}.am-chip.ok{background:var(--ok-soft);color:var(--ok)}
.am-timer{margin-inline-start:auto;font-variant-numeric:tabular-nums;font-weight:700}.am-timer.over{color:var(--bad)}
.am-q{font-family:var(--en);direction:ltr;text-align:left;font-size:1.18rem;line-height:1.6;background:var(--surface);border-radius:14px;padding:14px 16px}
.am-q .blank{display:inline-block;min-width:3.2em;border-bottom:2px solid var(--accent)}
.tw{cursor:pointer;border-radius:4px}.tw:hover,.tw.on{background:var(--accent-soft)}
.cn{border-radius:4px;padding:0 2px;font-weight:700}.cn-contrast{background:#f6d7c4;color:#7a3511}.cn-cause,.cn-result{background:#d8e9d2;color:#2f5a23}.cn-addition,.cn-example{background:#d6e4f5;color:#204a7c}.cn-time,.cn-condition,.cn-compare{background:#eadcf3;color:#5a2d78}.cn-neg{background:#f6e7a6;color:#6a5100}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .cn{filter:brightness(.85) saturate(1.2)}}
.am-step-box{border:1.5px dashed var(--accent);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:var(--accent-soft)}
.am-step-box h4{margin:0;color:var(--accent);font-size:.98rem}
.am-step-box p{margin:0;line-height:1.55}
.am-in{width:100%;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font:inherit;font-size:1.02rem;background:var(--bg);color:var(--ink)}
.am-in:focus{border-color:var(--accent);outline:none}.am-in.en{font-family:var(--en);direction:ltr;text-align:left}
textarea.am-in{resize:vertical;min-height:70px}
.am-opts{display:flex;flex-direction:column;gap:10px}
.am-rp .tw.rpw{font-weight:700;color:var(--accent);background:var(--accent-soft);border-radius:4px;padding:0 2px}.am-rp{line-height:1.75}
.am-popcx{margin:0 0 2px;padding:6px 10px;border-radius:10px;background:var(--fill)}
.am-opt small.am-otr{display:block;font-family:var(--he);font-size:.85rem;font-weight:400;color:var(--muted);direction:rtl;margin-top:2px}
.am-trk .g:only-child .am-path>span{flex:1 1 0!important}.am-osay{margin-inline-start:auto;flex:none;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:var(--fill);color:var(--accent);font-style:normal;cursor:pointer}.am-osay svg{width:16px;height:16px}.am-fill{color:var(--ok);text-decoration:underline;text-underline-offset:3px}.am-qnav{display:flex;flex-direction:column;gap:6px}.am-qnums{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;direction:ltr}.am-qnums button{min-width:30px;height:30px;padding:0 6px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font:inherit;font-size:.78rem;color:var(--muted)}.am-qnums button.on{background:var(--btn);color:var(--btn-ink);border-color:var(--btn)}.am-qnums button.ok{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 50%,transparent)}.am-qnums button.bad{color:var(--bad);border-color:color-mix(in srgb,var(--bad) 50%,transparent)}.am-ohint{margin:0;font-size:.8rem;text-align:center}.am-srcl{margin:6px 0 0;font-size:.78rem;color:var(--muted);text-align:center}.am-popss{display:block;margin:4px 0 2px;font-size:.85rem}.am-pophs{margin:2px 0;padding-inline-start:20px}.am-pophs li{margin:1px 0}.am-popsent{font-family:var(--en);text-align:left;font-size:.92rem;line-height:1.5;margin:4px 0 6px;color:var(--ink)}.am-popsent .spk{vertical-align:middle;margin-right:6px}.am-opt{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;direction:ltr;border:2px solid var(--line);background:var(--bg);border-radius:14px;padding:12px 14px;font-family:var(--en);font-size:1.06rem;line-height:1.45;cursor:pointer;color:var(--ink)}
.am-opt .k{flex:none;font-weight:700;color:var(--muted)}
.am-opt.sel{border-color:var(--accent);background:var(--accent-soft)}
.am-opt.right{border-color:var(--ok);background:var(--ok-soft);border-width:3px}
.am-opt.wrong{border-color:var(--bad);background:var(--bad-soft)}
.am-opt.elim{opacity:.45;text-decoration:line-through}
.am-opt .he{display:block;direction:rtl;text-align:right;font-family:var(--he);font-size:.95rem;color:var(--muted);margin-top:4px;line-height:1.5}
.am-opt.right .he{color:var(--ok)}
.am-orow{display:flex;flex-direction:column;gap:4px}.am-oline{display:flex;gap:6px;align-items:center}.am-oline .am-opt{flex:1;min-width:0}
.spk.sm{width:34px;height:34px}.spk.sm svg{width:16px;height:16px}.spk.inl{width:28px;height:28px;vertical-align:middle;margin-inline-end:6px;float:left}.spk.inl svg{width:14px;height:14px}
/* a sentence with its speaker at the start: the speaker sits in its own column and every line of the sentence starts under the first one (her request) */
:is(.ctx,p,div)[dir=ltr]:has(>.spk.inl:first-child){position:relative;padding-left:40px!important;text-align:left}
:is(.ctx,p,div)[dir=ltr]:has(>.spk.inl:first-child)>.spk.inl:first-child{position:absolute;left:0;top:.15em;float:none;margin:0}
.am-qw{position:relative}.am-qw .am-q{padding-right:52px}.spk.corner{position:absolute;right:8px;bottom:8px;width:36px;height:36px}.spk.corner svg{width:17px;height:17px}
.am-intro{background:var(--accent-soft);border-radius:14px;padding:10px 14px;line-height:1.55;font-size:.95rem;margin:0}.am-intro b{color:var(--accent)}
.am-elim{display:flex;gap:5px;direction:rtl;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.am-elim::-webkit-scrollbar{display:none}
.am-elim button{flex:none;border:1px solid var(--line);background:var(--bg);border-radius:999px;padding:2px 8px;font:inherit;font-size:.74rem;cursor:pointer;color:var(--muted);white-space:nowrap}
.am-elim button[aria-pressed="true"]{background:var(--bad-soft);color:var(--bad);border-color:var(--bad)}
.am-fb{font-size:1.25rem;font-weight:800;text-align:center}.am-fb.ok{color:var(--ok)}.am-fb.bad{color:var(--bad)}
.am-box{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:var(--bg)}
.am-box h4{margin:0;font-size:1rem}.am-box p{margin:0;line-height:1.6}
.am-box ol,.am-box ul{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:5px;line-height:1.55}
.am-box.why{border-color:var(--bad);background:var(--bad-soft)}.am-box.why h4{color:var(--bad)}
.am-box.good{border-color:var(--ok);background:var(--ok-soft)}.am-box.good h4{color:var(--ok)}
.am-box .exl{white-space:pre-line;line-height:1.65}
.am-why{display:flex;flex-wrap:wrap;gap:6px}
.am-why button{border:1.5px solid var(--line);background:var(--bg);border-radius:999px;padding:6px 12px;font:inherit;font-size:.9rem;cursor:pointer;color:var(--ink)}
.am-why button[aria-pressed="true"]{background:var(--bad);border-color:var(--bad);color:var(--accent-ink)}
.am-words{display:flex;flex-direction:column;gap:6px}
.am-wrow{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding:6px 0}
.am-wrow .e{font-family:var(--en);font-weight:700;direction:ltr}.am-wrow .h{flex:1;color:var(--muted);font-size:.93rem}
.am-wrow button{flex:none;border:1.5px solid var(--accent);background:var(--bg);color:var(--accent);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85rem;cursor:pointer;font-weight:700}
.am-wrow button.in{border-color:var(--ok);color:var(--ok);background:var(--ok-soft)}
.am-pass{font-family:var(--en);direction:ltr;text-align:left;line-height:1.7;font-size:1.02rem;background:var(--surface);border-radius:14px;padding:12px 14px;max-height:46vh;overflow:auto;-webkit-overflow-scrolling:touch}.am-pass p{margin:0 0 .7em}.am-pass p:last-child{margin:0}.am-pass .lnm{font-family:var(--he);font-size:.68rem;color:var(--accent);font-weight:800;background:var(--accent-soft);border-radius:6px;padding:0 4px;margin-inline-end:3px;vertical-align:.35em}
.am-pass .ln{display:flex;gap:8px}.am-pass .ln i{flex:none;width:30px;text-align:right;color:var(--muted);font-style:normal;font-size:.78rem;padding-top:.3em}
.am-pass .pg{height:.7em}
.am-pass.big{max-height:none}
.am-nav{display:flex;gap:10px}.am-nav .btn{flex:1}
.am-pop{position:fixed;inset-inline:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:60;background:var(--bg);border:1.5px solid var(--accent);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px 14px;display:flex;flex-direction:column;gap:8px;max-width:560px;margin:0 auto}
.am-pop .e{font-family:var(--en);font-size:1.3rem;font-weight:700;direction:ltr;display:flex;align-items:center;gap:8px}
.am-pop .row{display:flex;gap:8px}.am-pop .row .btn{min-height:44px;font-size:1rem}
.am-card{background:var(--surface);border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:12px;align-items:stretch}
.am-card .w{font-family:var(--en);font-size:2rem;font-weight:700;direction:ltr;text-align:center;display:flex;justify-content:center;align-items:center;gap:10px}
.am-card .m{font-size:1.25rem;text-align:center;font-weight:700}
.am-card .ctx{font-family:var(--en);direction:ltr;text-align:left;color:var(--muted);line-height:1.5}
.am-hints{display:flex;flex-direction:column;gap:6px}
.am-hint{border-inline-start:4px solid var(--accent);background:var(--bg);border-radius:10px;padding:8px 12px;line-height:1.55}
.am-idea{border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);display:flex;flex-direction:column;gap:6px;cursor:pointer;text-align:right;font:inherit;color:var(--ink)}
.am-idea.on{border-color:var(--ok);background:var(--ok-soft)}
.am-idea small{color:var(--muted)}
.am-step-box .am-pill{background:var(--bg)}
.am-as1{margin:0;padding:12px 14px;border-radius:12px;background:var(--bg);line-height:1.6;font-size:1.02rem}
.am-prog{height:8px;border-radius:99px;background:var(--surface);overflow:hidden}.am-prog i{display:block;height:100%;background:var(--accent);border-radius:99px}
.am-stage{display:flex;gap:4px;justify-content:center}.am-stage i{width:18px;height:6px;border-radius:9px;background:var(--line)}.am-stage i.on{background:var(--ok)}
.am-m h3{margin:.2em 0}.am-m details{border:1.5px solid var(--line);border-radius:14px;padding:10px 14px;background:var(--bg)}
.am-m summary{font-weight:800;cursor:pointer;font-size:1.05rem}.am-m details[open] summary{margin-bottom:8px}
.am-m p,.am-m li{line-height:1.65}.am-m ol,.am-m ul{padding-inline-start:20px;margin:.3em 0}
.am-m table{border-collapse:collapse;width:100%;font-size:.92rem}.am-m td,.am-m th{border:1px solid var(--line);padding:6px;vertical-align:top}.am-m td.en{font-family:var(--en);direction:ltr;text-align:left}
.am-res{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.am-res li button{width:100%;display:flex;gap:10px;align-items:center;border:1.5px solid var(--line);background:var(--bg);border-radius:12px;padding:10px 12px;text-align:left;direction:ltr;font-family:var(--en);cursor:pointer;color:var(--ink)}
.am-res li button .s{flex:none;font-family:var(--he);font-weight:800}.am-res li button .tx{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.am-res li.ok .s{color:var(--ok)}.am-res li.bad .s{color:var(--bad)}
.am-big{font-size:2.2rem;font-weight:800;text-align:center}
.am-load{padding:40px 0;text-align:center;color:var(--muted)}
.st-screen{min-height:calc(100dvh - 60px)}.st-screen h1{font-size:1.6rem}
.st-app{width:100%;border:0;border-radius:22px;padding:26px 22px;min-height:170px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:6px;text-align:right;cursor:pointer;font:inherit;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.12)}
.st-app:active{transform:scale(.985)}.st-i{font-size:2.4rem;line-height:1}.st-t{font-size:1.5rem;font-weight:800}.st-d{font-size:.95rem;opacity:.92;line-height:1.4}
.st-dict{background:linear-gradient(135deg,#24548a,#163659)}.st-am{background:linear-gradient(135deg,#a4482f,#6d2b1b)}
/* ---- modern look (אמירנט + chooser) ---- */
:root{--cq:#3563e9;--cw:#7c4dff;--cm:#e5484d;--cs:#12a594;--cp:#e8890c;--card:#fff;--sh:0 1px 2px rgba(16,24,40,.06),0 6px 18px rgba(16,24,40,.07)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--card:#1c2026;--sh:0 1px 2px rgba(0,0,0,.4)}}
:root[data-theme="dark"]{--card:#1c2026;--sh:0 1px 2px rgba(0,0,0,.4)}
.st-screen .st-app{border-radius:28px;min-height:190px;position:relative;overflow:hidden;box-shadow:0 12px 30px rgba(30,40,80,.18)}
.st-screen .st-app::after{content:"";position:absolute;inset-inline-start:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.12)}
.st-dict{background:linear-gradient(140deg,#3563e9,#1e3a8a)!important}.st-am{background:linear-gradient(140deg,#7c4dff,#c2410c)!important}
.am-info{font-family:Georgia,serif;font-style:italic;font-weight:800;font-size:1.15rem;color:var(--accent)}
.am-scr{gap:14px}
.am-scr .nav{margin-bottom:2px}
.am-hero2{border-radius:28px;padding:18px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,#7c4dff 0%,#3563e9 55%,#1e3a8a 100%);box-shadow:0 14px 34px rgba(53,99,233,.28);display:flex;flex-direction:column;gap:14px}
.hr-top{display:flex;gap:14px;align-items:center}.hr-top h2{margin:2px 0;font-size:1.25rem;color:#fff}.hr-k{margin:0;font-size:.8rem;opacity:.85;font-weight:700;letter-spacing:.02em}.hr-d{margin:0;opacity:.9;font-size:.92rem}
.am-ring{width:76px;height:76px;flex:none}.am-ring .bg{fill:none;stroke:rgba(255,255,255,.22);stroke-width:8}.am-ring .fg{fill:none;stroke:#fff;stroke-width:8;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%;transition:stroke-dashoffset .6s}.am-ring text{fill:#fff;font-weight:800;font-size:17px;font-family:var(--he)}
.am-go{border:0;border-radius:18px;min-height:56px;font:inherit;font-weight:800;font-size:1.12rem;background:#fff;color:#2a3fb0;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.15)}
.hr-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hr-s{border:0;border-radius:14px;padding:8px 4px;background:rgba(255,255,255,.14);color:#fff;font:inherit;font-size:.74rem;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}.hr-s span{font-size:1.15rem}.hr-s.done{opacity:.6}
.am-gates{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.am-gate{position:relative;border:0;border-radius:24px;padding:16px;min-height:128px;text-align:right;display:flex;flex-direction:column;gap:4px;cursor:pointer;font:inherit;color:var(--ink);background:var(--card);box-shadow:var(--sh)}
.am-gate b{font-size:1.1rem;margin-top:6px}.am-gate small{color:var(--muted);font-size:.85rem}
.gi{width:46px;height:46px;border-radius:15px;display:inline-flex;align-items:center;justify-content:center;font-size:1.4rem;flex:none;background:var(--surface)}
.g-q .gi,.gi.g-q{background:color-mix(in srgb,var(--cq) 16%,transparent)}.g-w .gi,.gi.g-w{background:color-mix(in srgb,var(--cw) 16%,transparent)}.g-m .gi,.gi.g-m{background:color-mix(in srgb,var(--cm) 16%,transparent)}.g-s .gi,.gi.g-s{background:color-mix(in srgb,var(--cs) 16%,transparent)}.g-p .gi,.gi.g-p{background:color-mix(in srgb,var(--cp) 18%,transparent);font-family:Georgia,serif;font-style:italic;font-weight:800;color:var(--cp)}
.gb{position:absolute;top:12px;left:12px;min-width:26px;height:26px;padding:0 8px;border-radius:999px;background:var(--cm);color:var(--accent-ink);font-size:.8rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center}
.g-w .gb{background:var(--cw)}.g-q .gb{background:var(--cq)}
.am-row2{display:flex;gap:8px;flex-wrap:wrap}.am-pill{flex:1;border:0;border-radius:999px;min-height:46px;padding:0 14px;background:var(--card);box-shadow:var(--sh);font:inherit;font-weight:700;color:var(--ink);cursor:pointer;white-space:nowrap}.am-pill.sm{flex:none;min-height:34px;font-size:.85rem;padding:0 12px}
.am-resume{display:flex;align-items:center;gap:12px;border:0;border-radius:20px;padding:12px 16px;background:var(--card);box-shadow:var(--sh);font:inherit;color:var(--ink);text-align:right;cursor:pointer}.am-resume>span:first-child{font-size:1.3rem}.am-resume b{display:block}.am-resume small{color:var(--muted)}
.am-title{display:flex;gap:12px;align-items:center}.am-title h2{margin:0;font-size:1.35rem}.am-title p{margin:2px 0 0;color:var(--muted);font-size:.92rem;line-height:1.45}
.am-card2{position:relative;width:100%;display:flex;align-items:center;gap:12px;border:0;border-radius:20px;padding:14px;background:var(--card);box-shadow:var(--sh);font:inherit;color:var(--ink);text-align:right;cursor:pointer}
.am-card2 .grow{display:flex;flex-direction:column;gap:3px;min-width:0}.am-card2 b{font-size:1.05rem}.am-card2 small{color:var(--muted);font-size:.86rem;line-height:1.4}
.am-card2 .gb{position:static;margin-inline-start:auto}.am-card2:disabled{opacity:.55;cursor:default}
.am-card2:active,.am-gate:active,.am-pill:active,.am-go:active{transform:scale(.985)}
.am-mini{display:block;height:6px;border-radius:9px;background:var(--surface);overflow:hidden;margin:3px 0}.am-mini i{display:block;height:100%;background:var(--cq);border-radius:9px}
.am-scr .am-box{border:0;background:var(--card);box-shadow:var(--sh);border-radius:20px;padding:14px 16px}
.am-scr .am-box.why{background:color-mix(in srgb,var(--cm) 9%,var(--card))}.am-scr .am-box.good{background:color-mix(in srgb,var(--cs) 10%,var(--card))}
.am-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.am-tabs::-webkit-scrollbar{display:none}
.am-tabs button{flex:none;border:0;border-radius:999px;padding:8px 14px;background:var(--card);box-shadow:var(--sh);font:inherit;font-weight:700;color:var(--muted);cursor:pointer}.am-tabs button small{opacity:.75}
.am-tabs button[aria-pressed="true"]{background:var(--cw);color:var(--accent-ink)}
.am-rvh{margin:6px 0 0;font-size:.95rem;border:0!important;padding:0!important}.am-wl>li{width:100%}.am-rvh small{color:var(--muted);font-weight:400}.am-wl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.am-wl button{width:100%;display:grid;grid-template-columns:1fr auto;grid-template-areas:"e m" "h h";gap:2px 8px;border:0;border-radius:16px;padding:10px 14px;background:var(--card);box-shadow:var(--sh);font:inherit;color:var(--ink);text-align:right;cursor:pointer}
.am-wl .e{grid-area:e;font-family:var(--en);font-weight:700;font-size:1.08rem;text-align:left}.am-wl .h{grid-area:h;color:var(--muted);font-size:.9rem}.am-wl .m{grid-area:m;font-size:.8rem;color:var(--muted);white-space:nowrap}
.am-dots{letter-spacing:1px;color:var(--cw)}
.am-empty{text-align:center;color:var(--muted);padding:26px 10px;margin:0}
.am-wordhead{background:linear-gradient(150deg,color-mix(in srgb,var(--cw) 18%,var(--card)),var(--card));border-radius:24px;padding:18px;box-shadow:var(--sh);display:flex;flex-direction:column;gap:10px}
.am-wordhead .w{display:flex;justify-content:center;align-items:center;gap:10px;font-family:var(--en);font-size:2rem;font-weight:700}.am-wordhead .m{text-align:center;font-size:1.2rem;font-weight:700}
.am-track{display:flex;justify-content:space-between;gap:2px}.am-track span{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.66rem;color:var(--muted)}.am-track i{width:100%;height:6px;border-radius:9px;background:var(--line)}.am-track .done i{background:var(--cs)}.am-track .on i{background:var(--cw)}.am-track .on{color:var(--cw);font-weight:800}
.am-rec{display:flex;gap:10px;align-items:flex-start;padding:6px 0}.am-rec>span{font-size:1.3rem}.am-rec b{display:block}.am-rec p{margin:2px 0 0;color:var(--muted);line-height:1.5}
.am-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.am-log li{display:flex;align-items:center;gap:8px;font-size:.92rem}.am-log li>span{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none;color:#fff}.am-log li.ok>span{background:var(--cs)}.am-log li.bad>span{background:var(--cm)}.am-log li.mid>span{background:var(--cp)}.am-log small{color:var(--muted);margin-inline-start:auto}.am-rpl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}.am-rpl li{display:flex;align-items:flex-start;gap:10px;font-size:.92rem;line-height:1.45}.am-rpl li>span{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none;color:#fff}.am-rpl li.ok>span{background:var(--cs)}.am-rpl li.bad>span{background:var(--cm)}.am-rpl li.mid>span{background:var(--cp)}.am-rpl small{display:block;color:var(--muted)}.am-rplw{margin:10px 0 0;color:var(--bad,#b42318);font-size:.9rem}
.am-cta{position:sticky;bottom:0;z-index:5;display:flex;gap:10px;padding:10px 0 calc(6px + env(safe-area-inset-bottom,0px));background:linear-gradient(to top,var(--bg) 70%,transparent)}.am-cta .btn{flex:1;width:auto;min-width:0;min-height:54px;border-radius:16px}.am-cta .btn.secondary{flex:0 1 auto;min-width:64px;max-width:40%;padding-inline:14px}
.am-verdict{display:flex;align-items:center;gap:10px;border-radius:18px;padding:12px 16px;font-size:1.1rem}.am-verdict>span{width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:900;flex:none}.am-verdict small{margin-inline-start:auto;font-size:.82rem;opacity:.85}
.am-verdict.ok{background:color-mix(in srgb,var(--cs) 14%,transparent);color:var(--ok)}.am-verdict.ok>span{background:var(--cs)}.am-verdict.bad{background:color-mix(in srgb,var(--cm) 12%,transparent);color:var(--bad)}.am-verdict.bad>span{background:var(--cm)}
.am-vs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.am-vs div{border-radius:16px;padding:10px 12px;font-family:var(--en);display:flex;flex-direction:column;gap:2px}.am-vs small{font-family:var(--he);font-weight:800;font-size:.75rem}.am-vs .bad{background:color-mix(in srgb,var(--cm) 12%,transparent)}.am-vs .ok{background:color-mix(in srgb,var(--cs) 14%,transparent)}
.am-steps3{display:flex;gap:6px}.am-steps3 span{flex:1;text-align:center;padding:6px;border-radius:999px;background:var(--surface);font-size:.82rem;font-weight:700;color:var(--muted)}.am-steps3 span:empty{display:none}.am-steps3 .on{background:var(--cq);color:var(--accent-ink)}.am-steps3 .done{background:color-mix(in srgb,var(--cs) 18%,transparent);color:var(--ok)}
.am-tag{display:inline-block;margin:0;padding:3px 10px;border-radius:999px;background:var(--cm);color:var(--accent-ink);font-weight:800;font-size:.85rem}
.am-lesson{border-top:1px solid var(--line);padding:8px 0;display:flex;flex-direction:column;gap:6px}.am-lesson:first-of-type{border-top:0}.am-lesson p{margin:0;line-height:1.55}
.am-stat{display:grid;grid-template-columns:1fr 70px auto;align-items:center;gap:4px 8px;padding:6px 0}.am-stat small{grid-column:1/-1;color:var(--muted)}
.am-bars{display:flex;gap:6px;align-items:flex-end;justify-content:space-between}.am-bars>div{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px}.am-bars span{width:100%;max-width:30px;border-radius:8px 8px 3px 3px;background:var(--cw)}.am-bars span.ok{background:var(--cs)}.am-bars b{font-size:.85rem}.am-bars small{font-size:.66rem;color:var(--muted);text-align:center}
.he-opt{direction:rtl;text-align:right;font-family:var(--he)}
.am-help ul,.am-help ol{padding-inline-start:20px}.am-help li{margin:4px 0}
.am-scr .am-step-box{border:0;background:color-mix(in srgb,var(--cq) 9%,var(--card));box-shadow:var(--sh);border-radius:20px}
.am-scr .am-q{border-radius:20px}
body:has(.am-cta) .totop{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
.am-ex{display:flex;flex-direction:column;gap:3px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--line);font-size:.82rem;line-height:1.45;color:var(--ink);font-weight:500}
.am-ex .to{color:var(--accent);font-weight:700}.am-ex .fx{display:flex;flex-direction:column;color:var(--muted)}
.am-gate .am-ex{font-size:.78rem}
.am-exb{margin:0;padding:8px 12px;border-radius:14px;background:color-mix(in srgb,var(--cp) 11%,var(--card));font-size:.86rem;line-height:1.5;color:var(--ink)}
.am-ask{display:flex;flex-direction:column;gap:8px}
.am-askq{background:var(--fill,#eff1f5);border-radius:14px;padding:10px 12px}.am-askq p{margin:0;line-height:1.55}.am-askq .am-askt{font-weight:600;margin-bottom:4px}
.am-askd>summary{cursor:pointer;color:var(--accent);font-weight:600;list-style:none;text-align:center;padding:6px}.am-askd>summary::-webkit-details-marker{display:none}
.am-askd[open]{display:flex;flex-direction:column;gap:8px}
.am-exbox{display:flex;flex-direction:column;gap:5px;padding:12px 14px;border-radius:18px;background:color-mix(in srgb,var(--cp) 11%,var(--card));font-size:.88rem;line-height:1.5}
.am-extog{font-size:1.05rem}.am-extog.on{background:color-mix(in srgb,var(--cp) 25%,var(--surface))}
.am-pghelp{display:flex;flex-direction:column;gap:8px}.am-pghelp summary{font-weight:800;cursor:pointer;color:var(--cp)}.am-pghelp details[open] summary{margin-bottom:6px}
.am-hrow{display:flex;justify-content:space-between;gap:8px;width:100%;border:0;border-top:1px solid var(--line);background:none;padding:9px 0;font:inherit;color:var(--ink);cursor:pointer;text-align:right}.am-hrow small{color:var(--muted)}
.tw.db{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.am-plan2{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.am-plan2 li{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:14px}.am-plan2 .pi{width:32px;height:32px;border-radius:50%;background:var(--surface);display:inline-flex;align-items:center;justify-content:center;flex:none}.am-plan2 .pt{display:flex;flex-direction:column}.am-plan2 small{color:var(--muted)}
.am-plan2 li.on{background:color-mix(in srgb,var(--cw) 13%,transparent)}.am-plan2 li.on .pi{background:var(--cw);color:var(--accent-ink)}.am-plan2 li.tap{cursor:pointer}.am-plan2 li.tap:active{background:var(--accent-soft)}.am-plan2 li.done{opacity:.6}.am-plan2 li.skip{opacity:.45}.am-plan2 li.skip b{text-decoration:line-through}.am-plan2 li.done .pi{background:var(--cs);color:var(--accent-ink)}
.am-pq,.am-mo{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:var(--r-md,14px);background:var(--fill)}.am-pq p,.am-mo p{margin:0;font-size:.9rem;line-height:1.5}.am-pqh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.am-pqh span{font-size:.8rem;color:var(--muted)}.am-mo.fut{opacity:.75;border:1px dashed var(--line);background:none}.am-mon2{display:flex;flex-direction:column;gap:10px}.am-mofut summary{cursor:pointer;font-weight:700;padding:6px 0;color:var(--muted)}.am-box>.dgrid{margin-top:4px}.dtile small b{font-size:1.15rem;color:var(--ink,inherit)}
.am-day{display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}.am-day small{grid-column:1/-1;color:var(--muted)}.am-day.ok b{color:var(--ok)}.am-day.bad b{color:var(--bad)}
.am-stat3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin-bottom:8px}.am-stat3 b{display:block;font-size:22px}.am-stat3 small{color:var(--muted)}
.nav-ic{margin-inline-start:auto;display:flex;align-items:center;gap:8px}.nav-ic>*{margin:0!important}
:root{--cq:var(--accent);--cw:var(--accent);--cp:var(--accent);--cs:var(--ok);--cm:var(--bad);--card:var(--bg);--sh:none}
.am-scr .am-box,.am-card2,.am-gate,.am-resume,.am-topic,.am-wl button,.am-wordhead{background:var(--bg);border:1.5px solid var(--line);box-shadow:none;border-radius:16px}
.am-scr .am-box.good{background:var(--ok-soft,var(--bg));border-color:color-mix(in srgb,var(--ok) 35%,var(--line))}.am-scr .am-box.bad,.am-scr .am-box.why{background:var(--bad-soft,var(--bg));border-color:color-mix(in srgb,var(--bad) 35%,var(--line))}
.am-pill,.am-tabs button{background:var(--surface);box-shadow:none;border:0;border-radius:12px;color:var(--ink)}.am-tabs button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.am-hero2{background:var(--accent-soft);color:var(--ink);box-shadow:none;border-radius:16px;border:0}.am-hero2 h2,.hr-top h2{color:var(--ink)}.hr-k{color:var(--muted);opacity:1}.hr-d{opacity:1;color:var(--muted)}
.am-ring .bg{stroke:color-mix(in srgb,var(--accent) 18%,transparent)}.am-ring .fg{stroke:var(--accent)}.am-ring text{fill:var(--ink)}
.am-go{background:var(--accent);color:var(--accent-ink);border-radius:14px;box-shadow:none}.am-hero2 .btn{min-height:52px}
.gi,.g-q .gi,.gi.g-q,.g-w .gi,.gi.g-w,.g-m .gi,.gi.g-m,.g-s .gi,.gi.g-s,.g-p .gi,.gi.g-p{background:var(--surface);color:var(--ink);font-family:inherit;font-style:normal;border-radius:12px}
.am-mini.big{height:10px;background:color-mix(in srgb,var(--accent) 15%,transparent)}.am-mini i{background:var(--accent)}
.am-plan2 li.on{background:var(--accent-soft)}.am-plan2 li.on .pi{background:var(--accent);color:var(--accent-ink)}
details.am-exb{padding:6px 12px;border-radius:12px;background:var(--surface);font-size:.86rem;line-height:1.5}details.am-exb summary{cursor:pointer;color:var(--accent);font-weight:700;list-style:none}details.am-exb summary::-webkit-details-marker{display:none}details.am-exb[open] summary{margin-bottom:4px}
.am-exbox{background:var(--surface)}.am-pghelp summary{color:var(--accent)}
.st-screen .st-app,.st-dict,.st-am{background:var(--bg)!important;color:var(--ink)!important;border:1.5px solid var(--line);box-shadow:none!important;border-radius:18px!important;min-height:0!important}
.st-screen .st-app::after{display:none}.st-screen .st-app .st-d,.st-screen .st-app .st-x{color:var(--muted);opacity:1}.st-screen .st-app .st-t{color:var(--accent)}
.am-qw .am-q{padding:14px 16px 46px;text-align:justify;text-align-last:left;hyphens:none}.spk.corner{right:auto;left:8px}
details.am-exb{align-self:flex-start;width:fit-content;max-width:100%;padding:4px 10px;border:1.5px dashed color-mix(in srgb,var(--accent) 45%,var(--line));border-radius:10px;background:color-mix(in srgb,var(--accent-soft) 55%,var(--bg));font-size:.84rem;line-height:1.5;color:var(--ink);box-shadow:none}
details.am-exb>summary{cursor:pointer;color:var(--accent);font-weight:700;font-size:.8rem;list-style:none;display:flex;align-items:center;gap:6px;white-space:nowrap}
details.am-exb>summary::before{content:"i";font-family:Georgia,serif;font-style:italic;font-weight:800;width:16px;height:16px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:inline-flex;align-items:center;justify-content:center;font-size:.7rem;flex:none}
details.am-exb>summary::after{content:"▾";font-size:.75rem}details.am-exb[open]>summary::after{content:"▴"}details.am-exb>summary::-webkit-details-marker{display:none}
details.am-exb[open]{width:auto;align-self:stretch;padding:6px 12px 10px}details.am-exb[open]>summary{margin-bottom:6px;white-space:normal}details.am-exb ul,details.am-exb ol{margin:4px 0;padding-inline-start:18px}details.am-exb p{margin:4px 0}details.am-exb h4{margin:6px 0 2px;font-size:.9rem}
.am-pghelp{display:flex;flex-wrap:wrap;gap:6px}.am-pghelp details.am-exb[open]{flex-basis:100%}
.am-card2+details.am-exb,.am-gates+details.am-exb{margin-top:-8px}
.am-meth{border:1.5px solid var(--line);border-radius:16px;padding:12px 14px;background:var(--bg);display:flex;flex-direction:column;gap:6px}.am-meth h4{margin:0;color:var(--accent)}.am-meth ol{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:5px;line-height:1.5;font-size:.93rem}
/* ---- clean look (Nov 4): like the dictionary – grey panels, no borders or shadows, no emoji tiles, quiet explanations ---- */
.am-scr .am-box,.am-card2,.am-gate,.am-resume,.am-topic,.am-wl button,.am-wordhead,.am-meth,.am-scr .am-step-box{background:var(--surface);border:0!important;box-shadow:none!important;border-radius:16px}
.am-scr .am-box.good,.am-scr .am-box.bad,.am-scr .am-box.why{border:0!important}
.am-title .gi,.am-card2 .gi,.am-gate .gi{display:none}
.am-title h2{font-size:1.3rem}.am-card2{padding:16px}
.am-hero2{border-radius:18px}
.am-plan2 li{padding:8px 6px}.am-plan2 .pi{background:var(--bg)}
details.am-exb{border:0;background:transparent;padding:2px 0;font-size:.82rem}details.am-exb>summary{color:var(--muted);font-weight:600}details.am-exb>summary::before{background:var(--muted)}
details.am-exb[open]{background:var(--surface);padding:8px 12px 10px;border-radius:12px}
.am-pghelp{gap:2px 14px}
.am-chip.t{background:transparent;padding:0;color:var(--muted);font-weight:700}
.st-screen .st-app,.st-dict,.st-am{background:var(--surface)!important;border:0!important;min-height:0!important;padding:18px!important}.st-screen .st-x{display:none}.st-screen .st-i{font-size:1.6rem}
/* exam look for the questions (like the real AMIRNET screen) */
.ax{--axb:#2f6fb3;--axo:#f0a020}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ax{--axb:#8fb3e6}}:root[data-theme="dark"] .ax{--axb:#8fb3e6}
.ax .ax-tabs{display:flex;overflow-x:auto;scrollbar-width:none;background:var(--surface);border-radius:10px;margin:0 -2px}.ax .ax-tabs::-webkit-scrollbar{display:none}
.ax .ax-tab{flex:none;display:flex;align-items:center;gap:8px;border:0!important;background:none;padding:10px 16px 10px 12px;font:inherit;font-size:.95rem;color:var(--ink);cursor:pointer;white-space:nowrap;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%,10px 50%)}
.ax .ax-tab:first-child{clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%)}
.ax .ax-tab.on{background:linear-gradient(180deg,#f6b13a,var(--axo));color:#1d1d1d;font-weight:600}.ax .ax-tab .n{width:30px;height:30px;border-radius:50%;background:#fff;color:#111;display:grid;place-items:center;font-weight:800;font-size:1.05rem}
.ax .ax-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0 10px;border-bottom:1px solid var(--line)}
.ax .ax-ins{border:1.5px solid var(--axb)!important;color:var(--axb);background:none;border-radius:999px;padding:6px 12px;font:inherit;font-size:.85rem;line-height:1.15;cursor:pointer}.ax .ax-ins.on{background:var(--accent-soft)}
.ax .ax-nums{display:flex;gap:8px;flex-wrap:wrap;order:5;flex-basis:100%;justify-content:flex-start;padding-top:4px}.ax .ax-flag{margin-inline-start:auto}
.ax .ax-num{width:34px;height:34px;border-radius:50%;border:1.5px solid #9aa3ad!important;background:none;color:var(--axb);font:inherit;font-size:.9rem;cursor:pointer;position:relative}
.ax .ax-num.on{border-color:var(--ink)!important;color:var(--ink);box-shadow:0 4px 0 -1px var(--ink)}.ax .ax-num.ans{background:var(--accent-soft)}.ax .ax-num.fl::after{content:"⚑";position:absolute;top:-8px;right:-6px;font-size:.7rem;color:var(--axb)}
.ax .ax-flag{border:0!important;background:none;color:var(--axb);font:inherit;font-weight:700;font-size:.9rem;cursor:pointer;padding:4px}.ax .ax-flag.on{color:var(--axo)}
.ax .ax-next{border:0!important;background:var(--axb);color:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-size:.9rem;cursor:pointer}
.ax .ax-tm{font-weight:800}
.ax .ax-insbox{background:var(--surface);border-radius:12px;padding:10px 12px}.ax .ax-insbox p{margin:0 0 4px}.ax .ax-insbox p[dir=ltr]{text-align:left;font-family:var(--en)}
.ax .ax-qn{margin:4px 0 0;color:var(--axb);font-size:1.3rem;text-align:left;font-family:Arial,Helvetica,sans-serif;font-weight:700}
.ax .ax-qw{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.ax .ax-q{font-family:Arial,Helvetica,sans-serif;font-size:1rem;line-height:1.7;text-align:left;color:var(--ink)}.ax .ax-q .blank{display:inline-block;min-width:5.5em;border-bottom:2px solid var(--ink);margin:0 4px}
.ax .ax-base{font-weight:800}
.ax .ax-in{font-size:1.15rem;direction:ltr;text-align:left}
.ax .ax-opts{display:flex;flex-direction:column;gap:10px}
.ax .ax-orow{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px}.ax .ax-orow .am-elim{flex-basis:100%}
.ax .ax-q.am-q,.ax .ax-qw .am-q{background:none!important;padding:0!important;border:0!important}
.ax .ax-opt{flex:1;display:grid!important;align-items:stretch!important;grid-template-columns:48px 1fr;gap:5px;padding:0!important;background:none!important;border:0!important;text-align:left;font:inherit;cursor:pointer;min-height:56px;box-shadow:none!important}
.ax .ax-opt .ax-rad{align-self:stretch;height:auto;min-height:100%;background:var(--surface);border-radius:6px;display:grid;place-items:center}.ax .ax-opt .ax-rad i{width:24px;height:24px;border-radius:50%;border:2px solid #8a929b;background:var(--bg)}
.ax .ax-opt .ax-ot{background:var(--surface);border-radius:6px;padding:10px 14px;font-family:Arial,Helvetica,sans-serif;font-size:.98rem;line-height:1.45;color:var(--ink);display:flex;flex-direction:column;justify-content:center;gap:4px}
.ax .ax-opt .ax-ot .he{font-family:var(--he);font-size:.9rem;color:var(--muted);direction:rtl;text-align:right}
.ax .ax-opt.sel .ax-rad i{border-color:var(--axb);background:radial-gradient(circle,var(--axb) 45%,var(--bg) 50%)}.ax .ax-opt.sel .ax-ot,.ax .ax-opt.sel .ax-rad{background:var(--accent-soft)}
.ax .ax-opt.right .ax-ot,.ax .ax-opt.right .ax-rad{background:var(--ok-soft,#dff3e4)}.ax .ax-opt.right .ax-rad i{border-color:var(--ok);background:radial-gradient(circle,var(--ok) 45%,var(--bg) 50%)}
.ax .ax-opt.wrong .ax-ot,.ax .ax-opt.wrong .ax-rad{background:var(--bad-soft,#f8dede)}.ax .ax-opt.wrong .ax-rad i{border-color:var(--bad)}
.ax .ax-opt.elim{opacity:.45}.ax .ax-opt.elim .ax-ot{text-decoration:line-through}
.ax .ax-orow>.spk{align-self:center}
.ax .ax-listen{display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--surface);border-radius:14px;padding:14px}.ax .ax-ctx{margin:0;font-family:var(--en);font-weight:600;text-align:center}
.ax .ax-play{border:0!important;background:var(--axb);color:#fff;border-radius:999px;padding:12px 28px;font:inherit;font-size:1.1rem;font-weight:700;cursor:pointer}
.ax .ax-write{min-height:220px;font-family:var(--en);font-size:1.05rem;line-height:1.6;direction:ltr;text-align:left}
.am-mclosed{padding:0!important}.am-mclosed>summary{cursor:pointer;padding:12px 14px;list-style:none;display:flex;align-items:center;gap:6px}.am-mclosed>summary::-webkit-details-marker{display:none}.am-mclosed>summary::after{content:"▾";margin-inline-start:auto;color:var(--muted)}.am-mclosed[open]>summary::after{content:"▴"}
.am-mclosed>summary b{color:var(--accent)}.am-mclosed>summary small{color:var(--muted)}.am-mclosed[open]{padding:0 14px 12px!important}.am-mclosed[open]>summary{padding-inline:0}
.am-mclosed h5{margin:10px 0 4px;color:var(--accent);font-size:.95rem}
.am-hintq>summary{gap:10px!important}.am-hintq .hq-i{width:34px;height:34px;border-radius:10px;background:var(--accent-soft);display:grid;place-items:center;font-size:1.05rem;flex:none}
.am-hintq .hq-t{display:flex;flex-direction:column;line-height:1.25}.am-hintq .hq-t b{color:var(--ink)!important;font-size:.98rem}.am-hintq .hq-t small{font-size:.78rem;color:var(--muted)}
.am-hintq .hq-steps{list-style:none;counter-reset:hq;padding:0;margin:4px 0 0;display:flex;flex-direction:column;gap:8px}
.am-hintq .hq-steps>li{counter-increment:hq;position:relative;background:var(--fill);border-radius:var(--r-md,14px);padding:10px 12px;padding-inline-start:44px;font-size:.9rem;line-height:1.65}
.am-hintq .hq-steps>li::before{content:counter(hq);position:absolute;inset-inline-start:12px;top:10px;width:22px;height:22px;border-radius:50%;background:var(--accent);color:var(--accent-ink);font-size:.75rem;font-weight:700;display:grid;place-items:center}
.am-unkbox .am-xopts li.mk>b{color:var(--bad)}
.am-wnav{display:flex;justify-content:space-between;align-items:center;gap:12px}
.am-altn,.am-fbnote{background:var(--fill);border-radius:var(--r-md,14px);padding:8px 12px;font-size:.84rem;color:var(--muted)}.am-altn{color:var(--ink,inherit);font-size:.9rem;line-height:1.5}.am-altn.ok{background:var(--ok-soft,#e8f3ec)}
.am-badsent{color:var(--muted)!important;font-size:.82rem}
.am-unkalt{margin-top:6px;padding:6px 10px;background:var(--fill);border-radius:10px}.am-unkalt small{color:var(--muted);font-weight:600}
.am-unkre{background:none;border:0;padding:4px 0 0;color:var(--accent);font:inherit;font-size:.8rem;cursor:pointer}
.am-elimd{flex-basis:100%;font-size:.78rem;color:var(--muted);direction:rtl;padding:0 6px}.am-elimd.bad{color:var(--bad);font-weight:600}.am-xopts .am-elimd{padding:2px 0 0}
/* one style for every method text (lists, paragraphs, tables) */
.am-mfull,.am-m .am-mfull{font-size:.93rem;line-height:1.6}.am-mfull p{margin:0 0 8px}.am-mfull ol,.am-mfull ul{margin:0 0 8px;padding-inline-start:20px;display:flex;flex-direction:column;gap:4px}
/* question text a bit smaller, word marks quiet (her request) */
.ax .ax-qn{font-size:1.12rem!important}.ax .ax-q{font-size:.92rem!important;line-height:1.65!important}.ax .ax-opt .ax-ot{font-size:.9rem!important;padding:9px 12px!important}.ax .ax-opt{min-height:46px!important;grid-template-columns:42px 1fr!important}.ax .ax-opt .ax-rad i{width:20px!important;height:20px!important}
/* dictionary words in a question: underline in the accent colour like the "→ למילה הקודמת" link; words she already knows (✓) highlighted like the word in the learning step */
.ax .tw.db,.tw.db{text-decoration:underline!important;-webkit-text-decoration-line:underline!important;text-decoration-color:var(--accent)!important;-webkit-text-decoration-color:var(--accent)!important;text-decoration-thickness:auto!important;text-underline-offset:3px!important}
/* no other marks inside the question (her request): connectors, known words and tapped words look like plain text */
.ax .ax-q .cn,.ax .ax-q .cn *{color:inherit!important;background:none!important;text-decoration:none!important;border:0!important;font-weight:inherit!important}.ax .ax-q .tw.on{background:none!important}.ax .ax-q .tw:not(.db){text-decoration:none!important}
.ax .tw.unk{background:none!important;color:var(--bad)!important;text-decoration-color:var(--bad)!important;font-weight:600}.ax .tw.on{background:none!important}
.autob.mute{color:var(--muted)}
.ax .cn{background:none!important;filter:none!important;font-weight:inherit!important;padding:0!important;color:inherit!important;border-bottom:1.5px solid color-mix(in srgb,var(--accent) 35%,transparent)}
/* option speaker sits inside the option row, at its end */
.ax .ax-orow{position:relative}.ax .ax-osp{position:absolute;right:6px;top:6px;z-index:1}.ax .ax-osp .spk{width:30px;height:30px;min-width:30px}.ax .ax-opt .ax-ot{padding-right:42px!important}
/* a light outline on every button, so buttons that sit together are clearly separate (her request, whole site) */
.item,.today,.resume-card,.home-btn,.x,.arr,.autob,.btn.secondary,.seg button,.qz .mic,.vstop,.rm,.am-card2,.am-pill,.am-gate,.am-fpg button,.am-tabs button,.am-unit,.am-elim button,.am-idea,.am-resume,.am-wl button,.am-plan2 li.tap,.am-topic,.am-opt,.opt,.am-ml,.spk{border:1px solid var(--line)!important}
.seg{gap:4px}
/* ===== design layer (Nov 4, her request – calmer, more modern, one look for the dictionary and Amirnet; styles only) ===== */
:root{--sh1:0 1px 2px rgba(17,24,39,.04),0 6px 16px -8px rgba(17,24,39,.12);--sh2:0 14px 32px -14px rgba(17,24,39,.28);--card:var(--surface)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--sh1:0 1px 0 rgba(255,255,255,.03),0 8px 20px -10px rgba(0,0,0,.7);--sh2:0 16px 34px -14px rgba(0,0,0,.8)}}
:root[data-theme="dark"]{--sh1:0 1px 0 rgba(255,255,255,.03),0 8px 20px -10px rgba(0,0,0,.7);--sh2:0 16px 34px -14px rgba(0,0,0,.8)}
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1,h2,h3{letter-spacing:-.012em}h1{font-weight:800}
/* cards and panels: white, soft shadow, hairline */
.panel,.item,.today,.resume-card,.card,.am-box,.am-card,.am-card2,.am-gate,.am-meth,.am-step-box,.am-topic,.am-resume,.st-app,.am-wl button,.am-unit{box-shadow:var(--sh1)!important;border-radius:18px}
.am-scr .am-box,.am-card,.am-meth,.am-step-box,.panel,.card{background:var(--surface)!important;border:1px solid var(--line)!important}
.am-unit{border-radius:14px!important}
/* hero areas: a soft accent wash */
.am-hero2,.today{background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:var(--sh1)!important}
/* main buttons */
.btn:not(.secondary):not(.knowyes):not(.knowno):not([class*="cat-"]):not(.carbtn){background:var(--btn);color:var(--btn-ink);box-shadow:0 8px 18px -12px rgba(0,0,0,.5)}
.btn{border-radius:14px;font-weight:700;letter-spacing:.01em;transition:transform .12s ease,box-shadow .2s ease}.btn:active{transform:scale(.985)}
.btn:disabled{opacity:.45;box-shadow:none!important}
.btn.secondary{background:var(--surface);color:var(--accent);box-shadow:var(--sh1)}
.btn.knowyes,.btn.knowno{box-shadow:var(--sh1)!important}
/* pills, segments, chips */
.am-pill,.am-tabs button,.am-fpg button{background:var(--surface)!important;box-shadow:var(--sh1)}
.seg{background:var(--fill)!important;border-radius:12px;padding:4px}.seg button[aria-pressed="true"],.seg button.on{background:var(--surface)!important;color:var(--accent)!important;box-shadow:var(--sh1)}
.am-tabs button[aria-pressed="true"],.am-fpg button[aria-pressed="true"]{background:var(--btn)!important;color:var(--btn-ink)!important}
.am-chip{background:var(--accent-soft);color:var(--accent);border-radius:999px;padding:3px 10px;font-weight:700}
.am-prog,.prog{background:var(--fill)!important;border-radius:999px;overflow:hidden}.am-prog i,.prog i{background:var(--accent)!important;border-radius:999px}
/* round icon buttons in the top bar */
.home-btn,.x,.arr,.autob,.reload-top{background:var(--surface)!important;box-shadow:var(--sh1)}
/* text fields */
input.am-in,textarea.am-in,.search input,input[type=search],input[type=text],textarea{background:var(--surface);border:1px solid var(--line);border-radius:14px}
/* inner fills inside white cards */
.am-as1,.am-mean,.ax-insbox{background:var(--fill)!important}
.ax .ax-opt .ax-rad,.ax .ax-opt .ax-ot{background:var(--fill)!important}.ax .ax-opt.sel .ax-rad,.ax .ax-opt.sel .ax-ot{background:var(--accent-soft)!important}
.ax .ax-opt.right .ax-rad,.ax .ax-opt.right .ax-ot{background:var(--ok-soft)!important}.ax .ax-opt.wrong .ax-rad,.ax .ax-opt.wrong .ax-ot{background:var(--bad-soft)!important}
/* quiz options and the card in the dictionary quiz */
.opt{background:var(--surface);box-shadow:var(--sh1);border-radius:14px}
/* app chooser tiles */
.st-screen .st-app{background:var(--surface)!important;box-shadow:var(--sh1)!important;border:1px solid var(--line)!important}.st-screen .st-t{color:var(--ink)!important}
/* calmer palette: chips and number badges neutral; emoji tiles toned down */
.am-chip{background:var(--fill)!important;color:var(--ink)!important}.item .num,.gi{background:var(--fill)!important;color:var(--ink)!important}
/* the word's path inside a review */
.am-mpath{display:flex;flex-direction:column;gap:4px;align-items:center}.am-mpath p{margin:0;font-size:.8rem;color:var(--muted);text-align:center}.am-mpath .am-path{width:100%;align-items:center}.am-mpath .am-path>span:first-child{flex:0 0 auto;padding:6px 10px}.am-mpath .am-path small{font-size:.72rem;color:var(--muted);white-space:nowrap}
/* the word-path timeline */
.am-tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0}.am-tl li{position:relative;padding:0 18px 12px 0;border-inline-start:2px solid var(--line);margin-inline-start:6px;display:flex;flex-direction:column;gap:1px}.am-tl li:last-child{border-color:transparent;padding-bottom:0}
.am-tl li::before{content:'';position:absolute;inset-inline-start:-7px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--surface);border:2px solid var(--accent)}.am-tl li:last-child::before{background:var(--accent)}
.am-tl .d{font-size:.78rem;color:var(--muted);font-weight:600}.am-tl b{font-size:.95rem}.am-tl small{color:var(--muted)}
/* ===== type scale (her request: text like 11–12 pt in Word; only headings bigger) ===== */
body{font-size:16px!important}@media (max-width:420px){body{font-size:15px!important}}
h1{font-size:1.45rem!important}h2,.am-title h2{font-size:1.2rem!important}h3,.panel h3{font-size:1.02rem!important}
.item .t,.resume-card .t,.am-gate b,.words .e,.fb,.am-fb,.am-verdict,.am-go,.am-q,.am-trs,.si-e{font-size:1rem!important}
.btn{font-size:1rem!important;min-height:50px}.btn.small{font-size:.92rem!important}
.card .w,.am-card .w,.am-wordhead .w{font-size:1.7rem!important}.card .a,.am-card .m,.am-wordhead .m,.am-mean b,.tr-out{font-size:1.06rem!important}
.am-card .ctx,.am-card .m[style]{font-size:1rem!important}.today .td-num b,.sh-count b{font-size:1.2rem!important}
.am-pop .e{font-size:1.1rem!important}.ax .ax-in{font-size:1rem!important}.ax .ax-play{font-size:1rem!important;padding:10px 24px!important}
.am-meth ol,.am-mfull,.am-m p,.am-m li,.am-meth p{font-size:.86rem!important;line-height:1.55!important}.am-mclosed>summary{font-size:.92rem;white-space:nowrap}.home-head .sub,.sync-state{font-size:.85rem!important}
.st-screen .st-t{font-size:1.5rem!important}.st-screen .st-i{font-size:2.4rem!important}
/* no ugly line breaks: balanced headings and labels, no single orphan word at the end of a paragraph */
h1,h2,h3,h4,h5,.t,.am-card2 b,.am-gate b,.btn,.am-title p,.st-t,.st-d{text-wrap:balance}
#app,#app *{text-wrap:pretty}
.am-pill{white-space:nowrap}
#app small,#app b,.am-card2 small,.am-fpg small,.st-d,.d,.sub,.lbl,button{text-wrap:balance}
.am-m table,.am-m table td,.am-m table th{font-size:.78rem!important;line-height:1.35}
/* the two apps fill the screen (Amirnet first) */
.app:has(.st-screen){padding-block:12px!important;min-height:0}.st-screen{height:calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));min-height:0!important;overflow:hidden;gap:12px!important}.st-screen .st-app{flex:1 1 0;min-height:0!important;justify-content:center;align-items:center;text-align:center;border:1.5px solid var(--line)!important}.st-screen .st-i{font-size:3rem!important}.st-screen .st-t{font-size:1.9rem!important}.st-screen .st-d{font-size:1rem}
.am-meth ol{font-size:.9rem;gap:4px}.am-meth h4{font-size:.95rem}
.am-ml .mk{color:var(--accent);font-weight:800;font-size:.78rem}.am-ml .go{margin-inline-start:auto;color:var(--accent);font-size:1.5rem;font-weight:800;align-self:center;padding-inline-start:8px}
.am-fpg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.am-fpg button{border:0;border-radius:12px;background:var(--bg);padding:10px;text-align:start;font:inherit;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:2px}.am-fpg button small{color:var(--muted);font-size:.8rem}.am-fpg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}.am-fpg button[aria-pressed="true"] small{color:inherit;opacity:.85}.am-fpnav{display:flex;gap:8px}.am-fpnav .btn{flex:1;min-height:42px}
.am-nw{font:inherit;font-weight:800;color:var(--accent);background:var(--accent-soft);border:0;border-radius:8px;padding:0 6px;cursor:pointer}.am-nwm{display:block;margin-top:8px;font-family:var(--he);direction:rtl;text-align:center;font-size:1rem;color:var(--ink)}.am-trs{font-size:1.2rem;color:var(--ink);line-height:1.7}
.am-learn-k{margin:0;text-align:center;font-size:.8rem;font-weight:700;color:var(--muted)}.am-allm{display:flex;flex-direction:column;gap:4px;text-align:right}.am-allm small{color:var(--muted);font-size:.8rem}.am-allm ol{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:3px}.am-allm li{color:var(--muted)}.am-allm li.on{color:var(--ink,inherit);font-weight:700}.am-allm li span{font-weight:400;font-size:.78rem;color:var(--accent)}
.am-mean{background:var(--accent-soft);border-radius:12px;padding:8px 12px;text-align:center}.am-mean small{display:block;font-size:.8rem;color:var(--muted);font-weight:700}.am-mean b{font-size:1.3rem}.am-oth{margin:0;text-align:center;font-size:.82rem;color:var(--muted);line-height:1.5}
.am-dayb{width:100%;display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;padding:8px 2px;border:0;border-top:1px solid var(--line);background:none;font:inherit;color:var(--ink);text-align:right}.am-dayb[data-jday]{cursor:pointer}.am-dayb small{grid-column:1/-1;color:var(--muted)}.am-dayb.ok b{color:var(--ok)}.am-dayb.bad b{color:var(--bad)}
.am-card2.gapc{background:var(--bad-soft)!important}
.am-gap{display:inline-block;min-width:3.5em;border-bottom:3px solid var(--cw);color:var(--cw);font-weight:800;text-align:center}
.am-trk{display:flex;gap:8px;width:100%;align-items:flex-end}.am-trk .g{display:flex;flex-direction:column;gap:3px;min-width:0}.am-trk .g1{flex:4}.am-trk .g2{flex:7}.am-trk .g>b{font-size:.68rem;font-weight:600;color:var(--muted);text-align:center;white-space:nowrap}.am-path button{flex:1;display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 2px;border-radius:12px;background:var(--surface);font-size:.78rem;font-weight:700;color:var(--muted);border:1px solid var(--line);font-family:inherit}.am-path button small{font-size:.66rem;font-weight:600;opacity:.85}.am-path button.on{background:var(--cw);color:var(--accent-ink)}.am-path button.done{background:color-mix(in srgb,var(--cs) 18%,transparent);color:var(--ok)}.am-path{display:flex;gap:4px}.am-path span{flex:1;text-align:center;padding:6px 2px;border-radius:999px;background:var(--surface);font-size:.78rem;font-weight:700;color:var(--muted)}.am-path .on{background:var(--cw);color:var(--accent-ink)}.am-path .done{background:color-mix(in srgb,var(--cs) 18%,transparent);color:var(--ok)}
.am-next{display:flex;flex-wrap:wrap;gap:4px}.am-next span{padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--cw) 14%,var(--card));font-size:.8rem;font-weight:700}
.am-topic{background:var(--card);box-shadow:var(--sh);border-radius:20px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.am-topic .tt{display:flex;align-items:center;gap:10px}.am-topic .tt b{font-size:1.08rem}.am-topic .tt small{margin-inline-start:auto;color:var(--ok);font-weight:700}
.am-topic .tb{display:flex;gap:8px}.am-topic .am-pill{background:var(--surface);box-shadow:none;font-size:.92rem}
.st-x{font-size:.84rem;opacity:.92;line-height:1.45;margin-top:4px;max-width:92%}
.am-card2[aria-disabled="true"]{opacity:.6}
.st-screen .home-head .home-btn{flex:none}.home-head .home-btn.priv-ic,.home-head .reload-top{margin-top:4px!important;width:40px;height:40px;font-size:1.1rem}


@media (max-width:420px){.am-units{grid-template-columns:repeat(4,1fr);gap:6px}.am-q{font-size:1.08rem;padding:12px}.am-opt{font-size:1rem;padding:10px 12px}.am-grid{gap:8px}.am-tile{padding:12px}}
/* ===== harmony layer (Nov 11, her request "more harmonious" – ui-ux-pro-max: one temperature of greys tuned to the accent, one radius scale, one card, one inner fill, one type scale; styles only) ===== */
:root{--r-lg:18px;--r-md:14px;--r-sm:10px;--gap:16px;--pad:16px;
  --sh1:0 1px 2px rgba(26,29,38,.04),0 4px 14px -6px rgba(26,29,38,.10);--sh2:0 10px 28px -12px rgba(26,29,38,.24);--ease:cubic-bezier(.2,.7,.2,1)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--sh1:0 1px 0 rgba(255,255,255,.03),0 6px 18px -10px rgba(0,0,0,.7)}}
:root[data-theme="dark"]{--sh1:0 1px 0 rgba(255,255,255,.03),0 6px 18px -10px rgba(0,0,0,.7)}
html{background:var(--bg)}
/* spacing: one rhythm – 16 between blocks, 16 inside cards */
.screen{gap:var(--gap)!important}
/* type scale 13 · 14 · 15/16 · 18 · 23 (rem), headings tight, meta muted */
h1{font-size:1.45rem!important;line-height:1.2;letter-spacing:-.018em;font-weight:750!important}
h2,.am-title h2{font-size:1.2rem!important;line-height:1.25;letter-spacing:-.012em;font-weight:700}
h3,h4,.panel h3,.am-box h4{font-size:1rem!important;line-height:1.3;font-weight:700;letter-spacing:-.005em}
.sub,.am-title p,.hint,.am-card2 small,.item .d,.am-plan2 small{color:var(--muted)}
.am-title p,.sub{font-size:.875rem!important;line-height:1.5}
/* one card: white, hairline, soft shadow, 18 radius, 16 padding */
.panel,.item,.today,.card,.am-box,.am-scr .am-box,.am-card,.am-card2,.am-gate,.am-meth,.am-step-box,.am-topic,.am-resume,.resume-card,.st-app,.am-hero2,.fav-btn,.fav-card{
  background:var(--surface)!important;border:1px solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--sh1)!important}
.panel,.am-box,.am-scr .am-box,.am-hero2,.am-topic{padding:var(--pad)!important}
.am-card2,.item,.today,.fav-btn{padding:14px var(--pad)!important}
.fav-btn{border-style:solid!important}
/* inside a card: flat grey fills, no second border or shadow (no card inside a card) */
.panel .cartog,.am-box .am-plan2 li,.am-hero2 .am-box,.panel .am-box,.am-box .am-box,.am-intro,.am-unit,.am-as1,.am-mean,.am-exbox{
  background:var(--fill)!important;border:1px solid transparent!important;box-shadow:none!important;border-radius:var(--r-md)!important}
.am-box .am-plan2 li.on{background:var(--accent-soft)!important;border-color:color-mix(in srgb,var(--accent) 35%,transparent)!important}
.am-plan2 li.on .pi{background:var(--accent)!important;color:var(--accent-ink)!important}
.am-plan2 li.done,.am-plan2 li.skip{background:transparent!important}
.am-intro{color:var(--ink)!important;padding:10px 14px!important}
/* icon chips: one size, one shape */
.am-plan2 .pi,.item .num,.gi{width:34px!important;height:34px!important;border-radius:var(--r-sm)!important;background:var(--fill)!important;color:var(--ink)!important;font-size:1rem!important;box-shadow:none!important}
.am-plan2 li .pi{background:var(--surface)!important}
/* buttons: one radius, one height, press feedback on touch-down */
.btn,.am-pill,.seg,.am-tabs button,.am-fpg button{border-radius:var(--r-md)!important}
.btn{min-height:48px;transition:transform .12s var(--ease),background-color .15s,box-shadow .15s}
.btn.small{min-height:40px}
.btn.secondary{background:var(--surface)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important}
.am-pill{background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:none!important}
.seg{background:var(--fill)!important;padding:4px!important;border:0!important}.seg button{border-radius:var(--r-sm)!important;border:0!important}
.seg button[aria-pressed="true"],.seg button.on{background:var(--surface)!important;color:var(--ink)!important;box-shadow:0 1px 3px rgba(26,29,38,.12)!important}
.item,.am-card2,.am-pill,.am-plan2 li.tap,.am-unit,.st-app,.today,.fav-btn,.opt,.spk,.home-btn,.back{transition:transform .12s var(--ease),background-color .15s,border-color .15s}
.item:active,.am-card2:active,.am-pill:active,.am-plan2 li.tap:active,.am-unit:active,.st-app:active,.today:active,.fav-btn:active,.home-btn:active{transform:scale(.98)}
@media (hover:hover){.item:hover,.am-card2:hover,.st-app:hover,.today:hover,.fav-btn:hover{border-color:color-mix(in srgb,var(--accent) 30%,var(--line))!important}.btn.secondary:hover,.am-pill:hover{background:var(--fill)!important}.am-plan2 li.tap:hover,.am-unit:hover{background:var(--accent-soft)!important}}
/* top bar: round icon buttons all alike */
.home-btn,.reload-top,.x,.arr{width:40px!important;height:40px!important;border-radius:50%!important;background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink)!important}
.back{color:var(--ink)!important;font-weight:600!important;font-size:.94rem}.back::before{color:var(--accent)}
/* speakers: one soft circle everywhere */
.spk,.am-say{background:var(--fill)!important;border:1px solid transparent!important;color:var(--ink)}
/* fields */
.inp,input.am-in,textarea.am-in,select.am-in,.search,input[type=text],input[type=search],textarea{border-radius:var(--r-md)!important;border:1px solid var(--line)!important;background:var(--surface)!important}
input:focus,textarea:focus,select:focus{border-color:var(--accent)!important}
/* chips and badges: neutral pills */
.am-chip,.gb{border-radius:999px!important}
.gb{background:var(--accent)!important;color:var(--accent-ink)!important}
/* explanations: one quiet line, no dashed frame */
.am-exb{border:0!important;background:transparent!important;padding:2px 0!important;box-shadow:none!important}
.am-exb>summary{color:var(--muted)!important;font-weight:600!important;font-size:.8rem!important}
.am-exb>summary::before{background:var(--fill)!important;color:var(--muted)!important}
.am-exb[open]{background:var(--fill)!important;padding:8px 12px 10px!important;border-radius:var(--r-md)!important}
.am-exb,.am-gates+details.am-exb{margin-top:-6px!important}
/* progress: thin, rounded, accent */
.prog,.am-prog{height:6px;background:var(--fill)!important;border-radius:999px!important}.prog i,.am-prog i{background:var(--accent)!important}
/* the "known" numbers use the green only as text */
.ok-t,.known{color:var(--ok)}
.autob{height:40px!important;border-radius:999px!important;background:var(--surface)!important;border:1px solid var(--line)!important;box-shadow:none!important;white-space:nowrap;padding-inline:10px!important;width:auto!important}.autob.on{background:var(--accent)!important;color:var(--accent-ink)!important;border-color:var(--accent)!important}
.xbox{border:1px solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:none!important}
/* the car-mode switch */
.cartog .sw{background:color-mix(in srgb,var(--muted) 45%,var(--fill))!important}.cartog.on .sw{background:var(--ok)!important}
/* exam question keeps the test look, only rounded like the rest */
.ax .ax-opt .ax-rad,.ax .ax-opt .ax-ot{border-radius:var(--r-sm)!important}
/* popups and toasts float above: bigger shadow */
.am-pop{background:var(--surface)!important;border:1px solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--sh2)!important}
@media (prefers-reduced-motion:reduce){.item,.am-card2,.btn,.am-pill,.st-app,.today{transition:none!important}.item:active,.am-card2:active,.btn:active,.st-app:active{transform:none!important}}
@media (max-width:420px){:root{--gap:14px;--pad:14px}}
/* ===== one-screen journey pages (Nov 11, her request: minimal, inviting, no scrolling) ===== */
.jh{min-height:calc(100dvh - 68px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));gap:14px!important}
.jh .nav{min-height:44px}
.jh-q{font-weight:800;font-size:1rem!important;color:var(--muted)!important}
.jh-hero{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:22px 18px 18px;background:var(--surface);border:1px solid var(--line);border-radius:22px;box-shadow:var(--sh1)}
.jh-ring{width:104px!important;height:104px!important;margin-bottom:4px}
.jh-hero h2{margin:0;font-size:1.35rem!important;line-height:1.25}
.jh-k{margin:0;font-size:.8rem;font-weight:700;color:var(--muted);letter-spacing:.01em}
.jh-d{margin:0;font-size:.9rem;color:var(--muted)}
.jh-go{width:100%;margin-top:10px;min-height:54px!important;font-size:1.05rem!important;border-radius:16px!important}
.jh-l{border:0;background:none;color:var(--muted);font:inherit;font-size:.85rem;padding:6px;cursor:pointer;text-decoration:none}
.jh-track{width:100%;margin-top:6px}.jh-track .am-mpath p,.jh-track>div>p{display:none}
.jh-bo{grid-column:1/-1;margin:4px 0 0;font-size:.78rem;font-weight:700;color:var(--muted)}
.jh-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.jh-st{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px 8px;border-radius:16px;border:1px solid var(--line);background:var(--surface);font:inherit;color:var(--ink);cursor:pointer;min-width:0}
.jh-st .i{font-size:1.25rem;line-height:1.2}.jh-st .n{font-size:.78rem;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.jh-st .s{font-size:.7rem;color:var(--muted);white-space:nowrap}
.jh-st .m{font-size:.68rem;color:var(--muted);white-space:nowrap}
.jh-st.on{border-color:var(--accent);background:var(--accent-soft);box-shadow:inset 0 0 0 1px var(--accent)}
.jh-st.done{opacity:.8}.jh-st.done .i{color:var(--ok);font-weight:800}
.jh-st.skip{opacity:.5}.jh-st.skip .n{text-decoration:line-through}
.jh-st:active:not(:disabled){transform:scale(.97)}
.jh-foot{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.screen.jh>.jh-foot{margin-top:auto!important}
.jh-foot button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 4px;border-radius:16px;border:1px solid var(--line);background:var(--surface);font:inherit;font-size:.82rem;font-weight:700;color:var(--ink);cursor:pointer}
.jh-foot .i{font-size:1.3rem;line-height:1.1}
.jh-foot button.warn{border-color:color-mix(in srgb,var(--bad) 40%,var(--line));color:var(--bad)}
.jh-foot button.on{border-color:var(--accent);background:var(--accent-soft)}
.jh-foot button:active{transform:scale(.97)}
.am-sheet{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center}
.am-sheet-bg{position:absolute;inset:0;background:rgba(15,18,28,.38)}
.am-sheet-in{position:relative;width:100%;max-width:560px;max-height:82dvh;display:flex;flex-direction:column;background:var(--surface);border-radius:22px 22px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 30px rgba(0,0,0,.18);animation:shIn .22s ease-out}
@keyframes shIn{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.am-sheet-in{animation:none}}
.am-sheet-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}.am-sheet-h b{font-size:1.1rem}
.am-sheet-b{overflow:auto;font-size:.92rem;line-height:1.6}.am-sheet-b h4{margin:12px 0 2px;font-size:.98rem}.am-sheet-b p{margin:0 0 6px}
.jh-sheetb{display:flex;flex-direction:column;gap:8px;margin-top:8px}
/* review overflow */.jh-st .ov{display:block;font-size:.7rem;color:var(--bad);font-weight:600;margin-top:2px}
@media (max-height:700px){.jh-ring{width:80px!important;height:80px!important}.jh-hero{padding:14px 14px 12px}.jh-st{padding:7px 3px 6px}.jh-foot button{padding:8px 4px}}
/* one-screen dictionary pages */
.dpage .jh-hero{align-items:stretch;text-align:right;gap:8px;padding:18px 16px 16px}
.dpage .jh-hero>h2,.dpage .jh-hero>.jh-k,.dpage .jh-hero>.jh-d{text-align:center}
.kbar{display:flex;height:6px;border-radius:999px;background:var(--fill);overflow:hidden;width:100%}.kbar i{display:block;height:100%}.kbar .y{background:var(--ok)}.kbar .n{background:var(--bad);opacity:.75}
.dpage .panel.dq{border:0!important;background:none!important;box-shadow:none!important;padding:0!important;gap:10px;margin:0}
.dpage .panel.dq>h3,.dpage .cat-panel>h3,.dpage .cartog,.dpage .qtype .lbl,.dpage .qtype .hint{display:none!important}
.dpage .set-box{display:contents}.dpage .qtype{margin:0}
.dpage .panel.dq .btn{min-height:52px;border-radius:16px!important;font-size:1.02rem!important}
.dpage .resume-info{margin:0;text-align:center;font-size:.85rem;color:var(--muted)}
.dpage .panel.dq .link{align-self:center;font-size:.85rem;color:var(--muted)}
.dpage .cat-panel{border:0!important;background:none!important;box-shadow:none!important;padding:0!important;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0}
.dpage .cat-row{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0}
.dpage .cat-row .btn{min-height:36px!important;width:auto!important;padding:4px 12px!important;font-size:.82rem!important;border-radius:999px!important}
.dpage .cat-links{display:flex;gap:8px}.dpage .cat-links .link{font-size:.72rem;color:var(--muted)}
.dpage .sbox{margin:0}.dpage #srchRes:empty{display:none}
.dpage .fav-ic{font-size:1.05rem!important}.dpage .fav-ic.on{border-color:#e7b008!important}
.dgrid{display:grid;gap:8px}.dgrid.g2{grid-template-columns:1fr 1fr}.dgrid.g3{grid-template-columns:repeat(3,1fr)}
.dtile{display:flex;flex-direction:column;align-items:stretch;gap:6px;padding:10px 12px;border-radius:16px;border:1px solid var(--line);background:var(--surface);font:inherit;color:var(--ink);text-align:right;cursor:pointer;min-width:0}
.dtile .dt-t{display:flex;flex-direction:column;min-width:0}.dtile b{font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dtile small{font-size:.74rem;color:var(--muted);white-space:nowrap}
.dhome .dtile{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:8px}.dhome .dtile .dt-t{flex:1}.dhome .dtile .kbar{flex-basis:100%}
.dt-n{width:28px;height:28px;border-radius:9px;background:var(--fill);display:inline-grid;place-items:center;font-weight:800;font-size:.85rem;flex:none}
.dtile.done{border-color:color-mix(in srgb,var(--ok) 40%,var(--line))}
.dtile:active{transform:scale(.97)}
.dh-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.dh-chip{border:1px solid var(--line);background:var(--fill);border-radius:999px;padding:6px 12px;font:inherit;font-size:.82rem;color:var(--ink);cursor:pointer;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dhome .sync-state{text-align:center;margin:0;font-size:.75rem!important}
.dh-all{align-self:center;border:0;background:none;color:var(--muted);font:inherit;font-size:.85rem;cursor:pointer}
.dpage .sentgo{min-height:44px}
.am-mlink{display:flex;align-items:center;gap:8px;width:100%;padding:10px 14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);font:inherit;font-size:.88rem;color:var(--ink);cursor:pointer;text-align:right}.am-mlink b{color:var(--accent)}.am-mlink span:last-child{color:var(--muted);font-size:1.1rem}
.am-pills{display:flex;flex-wrap:wrap;gap:6px}.am-pills .am-pill{min-height:38px;font-size:.84rem}
.jh .lbl{margin:2px 0 -6px!important;font-size:.78rem;font-weight:700;color:var(--muted)}
.am-scr.jh .am-title h2{font-size:1.3rem}
.am-sheet-b .am-m table{font-size:.75rem}
.am-qnav{display:flex;flex-direction:column;gap:6px;align-items:stretch}
.am-qnav #aqUnit{align-self:center;width:auto;min-height:34px;padding:4px 10px;font-size:.82rem;border-radius:999px!important;background:var(--fill)!important;border:0!important}
.aq-row{display:flex;align-items:center;gap:6px;direction:ltr}.am-wls{display:flex;flex-direction:column}.am-xow{margin:4px 0 2px;padding-inline-start:16px;font-size:.84rem}.am-xow li{margin:2px 0}div.am-wl{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}div.am-wl:first-child{border-top:0}div.am-wl.am-wlk{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}div.am-wl.am-wlk>.am-wm{flex:1 1 100%;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--fill);border-radius:10px;padding:6px 10px}.am-wm .mh{font-size:.88rem;min-width:0}.am-wm .mb{display:flex;gap:6px;flex:none}div.am-wl .e{font-family:var(--en);font-weight:700;font-size:.9rem}div.am-wl .h{color:var(--muted);font-size:.82rem;min-width:0}div.am-wl .a{display:flex;gap:4px;align-items:center;justify-content:flex-end;flex-wrap:wrap}div.am-wl small{color:var(--muted);font-size:.72rem}div.am-wl{grid-template-columns:auto 1fr auto!important}div.am-wl>*{grid-column:auto!important;grid-row:1!important}.am-sb{display:inline-flex!important;width:auto!important;min-height:0!important;height:auto!important;margin:0!important;font:inherit;font-size:.72rem!important;font-weight:600!important;padding:3px 9px!important;border-radius:999px!important;border:1px solid var(--line)!important;background:var(--surface)!important;color:var(--accent)!important;cursor:pointer;white-space:nowrap;box-shadow:none!important}.am-sb:disabled{opacity:.45}.am-uhints{list-style:none;margin:4px 0 2px;padding:0}.am-uhints li{margin:4px 0}.am-usteps{margin:4px 0 2px;padding-inline-start:18px}.am-usteps li{margin:3px 0}.am-umean{margin:2px 0 4px}.am-sb.ok.on{background:var(--ok)!important;color:var(--accent-ink)!important;border-color:var(--ok)!important}.am-sb.bad.on{background:var(--bad)!important;color:var(--accent-ink)!important;border-color:var(--bad)!important}.am-wlh{margin:10px 0 2px;font-size:.78rem;color:var(--muted);font-weight:600}.am-xpl>summary{cursor:pointer;font-weight:700;list-style:none}.am-xpl>summary::-webkit-details-marker{display:none}.am-xpl>summary::after{content:' ▾';color:var(--muted)}.am-xpl[open]>summary::after{content:' ▴'}.am-xpl h5{margin:12px 0 4px;font-size:.88rem}.am-xpl p{margin:2px 0}.am-xpl .en{font-family:var(--en)}.am-xw{color:var(--bad);font-size:.85rem}.am-xwords{display:flex;flex-wrap:wrap;gap:6px;direction:ltr;justify-content:flex-start}.am-xwords span{display:flex;flex-direction:column;align-items:center;background:var(--fill);border-radius:10px;padding:4px 8px}.am-xwords small{direction:rtl;color:var(--muted);font-size:.78rem}.am-xopts{padding-inline-start:18px;margin:4px 0}.am-xopts li{margin:4px 0}.am-xopts li.ok b{color:var(--ok)}.am-xopts li span{color:var(--muted);font-size:.86rem}.am-qlv{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin:2px 0 0;font-size:.78rem}.am-lvc{padding:2px 10px;border-radius:999px;background:var(--fill);color:var(--muted);font-weight:600}.am-lvc.l1,.am-lvc.l2{color:var(--ok)}.am-lvc.l4,.am-lvc.l5{color:var(--bad)}.am-qsrc{color:var(--muted)}
.aq-row .am-qnums{flex:1;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:4px;scrollbar-width:none;justify-content:flex-start;padding:2px}.aq-row .am-qnums::-webkit-scrollbar{display:none}
.aq-row .am-qnums button{flex:none}.aq-row .am-qnums button:first-child{margin-left:auto}.aq-row .am-qnums button:last-child{margin-right:auto}
.aq-a{flex:none;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--surface);font:inherit;font-size:1rem;color:var(--ink);cursor:pointer}.aq-a:disabled{opacity:.35}
.dh-chip.on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent);font-weight:700}
/* the dictionary home never scrolls (Nov 12, her request – everything fits) */
/* noscroll = the page fits the screen; since Dec 30 it never locks scrolling (her report: couldn't scroll) */
html.noscroll .dhome,html.noscroll .dpage{min-height:0!important}
.dlv.fit{grid-template-rows:repeat(5,minmax(0,1fr))}.dlv .dtile{padding:6px 10px;gap:3px;min-height:0;overflow:hidden}.dlv .dt-n{width:24px;height:24px;font-size:.8rem}.dlv .dtile b{font-size:.86rem}.dlv .dtile small{font-size:.7rem}.dlv .dtile .dt-t small{overflow:hidden;text-overflow:ellipsis;line-height:1.2}.dlv .dtile b{line-height:1.25}.dlv .dtile .kbar{margin:0}.dlv .dtile b{flex:none;white-space:nowrap!important}.dlv.tight .dtile{padding:4px 10px}.dlv.tight .dt-t{flex-direction:row;align-items:baseline;gap:6px}.dlv.tight .kk{display:none}.dlv.tight .dt-n{width:22px;height:22px;font-size:.75rem}.dpage .cat-panel{gap:4px;flex-direction:row!important;flex-wrap:nowrap!important}.dpage .jh-hero{gap:8px!important;padding-top:12px!important;padding-bottom:12px!important}.dpage .jh-hero h2{margin:0;font-size:1.3rem}.dpage .cat-row{width:auto!important;flex:0 1 auto!important}.dpage .cat-row .btn{min-height:30px!important;padding:3px 8px!important;font-size:.72rem!important;white-space:nowrap}
/* history: the answered page as she saw it – read only, speakers still play */
.am-histsnap{display:flex;flex-direction:column;gap:12px}.am-histsnap .am-badsent{display:none!important}
.am-histsnap .am-opt{cursor:pointer}
/* even spacing inside a question card (Nov 30, her request): one gap between every line – no margins, no padding around text links (a bigger tap area without moving anything) */
.am-card{gap:14px}
.am-card>*{margin-top:0!important;margin-bottom:0!important}
.am-card>div.center{display:flex;flex-direction:column;align-items:center;gap:14px}
.am-card>div.center>*{margin:0!important}
.am-card>div.center>[hidden],.am-card [hidden]{display:none!important}
.am-card .trbtn,.am-card .small-link,.am-card .am-badsent,.am-card .am-srcl{padding:0!important;line-height:1.35;min-height:0;position:relative}
.am-card .trbtn::after,.am-card button.small-link::after{content:'';position:absolute;inset:-10px -6px}
.am-card>div.center>.trans{width:100%;box-sizing:border-box}
/* translation confirm window (Nov 30) */
.am-cf{position:fixed;inset:0;z-index:2000;background:rgba(15,18,28,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.am-cf-box{background:var(--surface);border-radius:var(--r-lg,18px);padding:18px;width:100%;max-width:440px;display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 40px rgba(0,0,0,.25)}
.am-cf-box h3{margin:0;font-size:1.05rem}.am-cf-en{margin:0;color:var(--muted);font-size:.92rem;text-align:left}
.am-cf-box textarea{width:100%;box-sizing:border-box;resize:vertical;font-size:1rem}
.am-cf-row{display:flex;gap:10px}.am-cf-row .btn{flex:1}
/* the grey line under the path chips (Nov 30, her request – it sat too close) */
.am-mpath{gap:12px}.am-mpath p{line-height:1.5}
.am-card .am-trfix,.am-card .am-badsent{font-size:.84rem}
.screen>button.link,.screen>button.small-link{padding:0!important;line-height:1.35;min-height:0;position:relative}
.screen>button.link::after,.screen>button.small-link::after{content:'';position:absolute;inset:-10px -6px}
.screen>.am-fb{margin-top:0!important;margin-bottom:0!important}

/* Dec 23 (site check): readable chips and notes, even tiles */
@media (min-width:386px) and (max-width:420px){#toStart{white-space:nowrap;font-size:.9rem}}@media (max-width:420px){.sent-head{margin-inline:-14px;padding-inline:14px}.nav:has(#privGo) .nav-ic{gap:5px}.nav:has(#privGo) .nav-ic>*{width:36px;height:36px;min-width:36px;min-height:36px}}
.am-path .done,.am-path button.done{color:color-mix(in srgb,var(--ok) 72%,var(--ink))}.am-path .on small,.am-path button.on small{color:inherit!important;opacity:1}
.am-path button small,.am-trk .g>b,.am-track span,.am-bars small{font-size:.74rem}
.am-verdict.bad,.am-verdict.bad b{color:color-mix(in srgb,var(--bad) 78%,var(--ink))}.am-mo.fut{opacity:1}
.am-pills:has([data-ml]){display:grid!important;grid-template-columns:1fr 1fr;gap:8px}.am-pills:has([data-ml])>*{width:100%;min-width:0;grid-column:auto}.am-pills:has([data-ml])>:last-child:nth-child(odd),.am-box>.dgrid.g2>:last-child:nth-child(odd){grid-column:1/-1}
`;document.head.appendChild(st)})();

/* ---------- shared UI pieces ---------- */
const AMHK={start:'overview',home:'dict',am:'daily',amqh:'questions',amu:'questions',amq:'flow',amx:'mistakes',amls:'lessons',amw:'words',amwl:'learn',amwm:'mywords',amwd:'mywords',amh:'context',amrd:'reader',aml:'basics',amm:'methods',ammt:'methods',amp:'progress'};
const INFOB=k=>'';
let AMEX=true;
/* what a button does, where it leads, and what is inside */
/* inside a button: a hidden note that amInjectHelp moves out, right under the button, as a folded explanation */
/* no explanation boxes inside question practice (her request) */
const EXOFF=()=>S.screen==='amq';
const EX=(does,to,fx)=>does&&!EXOFF()?`<span class="am-ex" hidden>${does}${fx&&fx.length?'<br>'+fx.map(f=>'• '+f).join('<br>'):''}</span>`:'';
const EXB=(t,ttl)=>EXOFF()?'':`<details class="am-exb"><summary>הסבר${ttl?' · '+ttl:''}</summary><div>${t}</div></details>`;
const EXTOG=()=>'';const EXTOG_OLD=()=>`<button class="home-btn am-extog${AMEX?' on':''}" data-extog="1" aria-label="${AMEX?'הסתרת ההסברים':'הצגת הסברים ליד כל כפתור'}">💬</button>`;
const amNav=(back,label)=>`<div class="nav"><button class="back" id="bk" data-go="${back}">${label}</button><span class="nav-ic">${HOME}${INFOB()}</span></div>`;
document.addEventListener('click',e=>{const t=e.target.closest('[data-extog]');if(!t)return;e.preventDefault();AMEX=!AMEX;LS.set('dictAmEx',AMEX?'1':'0');
  const y=window.scrollY;draw();window.scrollTo(0,y);const d=document.createElement('div');d.className='toast';d.textContent=AMEX?'💬 ההסברים מוצגים ליד כל כפתור':'ההסברים הוסתרו · 💬 כדי להחזיר';document.body.appendChild(d);setTimeout(()=>d.remove(),2200)});
document.addEventListener('click',e=>{const h=e.target.closest('[data-help]');if(!h)return;e.preventDefault();
  if(S.screen==='amq'&&AQ)amSaveQ();if(S.screen==='amwl')wSave();go({screen:'amhelp',hk:h.dataset.help,hfrom:S.screen==='amhelp'?S.hfrom:S.screen})});
function amBindNav(){const b=$('bk');if(b)b.onclick=()=>go({screen:b.dataset.go});amBindML()}
/* one look for every link to a method page (📘 השיטה · topic) – the same button on every screen */
const MLINK=(k,sub)=>AMM[k]?`<button class="am-mlink" data-ml="${k}"><span>📘</span><span class="grow">השיטה המלאה · <b>${AMM[k][0]}</b></span><span aria-hidden="true">‹</span></button>`:'';
function amBindML(){app.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>{const f=S.screen,k=b.dataset.ml;if(f==='amq')amSaveQ();if(k==='pre'){WP=null;go({screen:'amwp',mfrom:f})}else go({screen:'ammt',amTab:k,mfrom:f})})}
/* the house inside the אמירנט section: back to its own main screen (from there, to the app chooser) */
function amGoHome(){if(S.screen==='amq'&&AQ){if(AQ.mode==='exam'&&AQ.i<AQ.ids.length)AQ.paused=amNow();amSaveQ();clearInterval(AMTICK)}if(S.screen==='amwl')wSave();go({screen:'am'})}
function amLoading(){app.innerHTML=`<div class="screen">${amNav('am','המסע')}<p class="am-load">⏳ טוען את שאלות האמירנט…</p></div>`;amBindNav();
  amLoad().then(()=>draw()).catch(()=>{app.innerHTML=`<div class="screen">${amNav('am','המסע')}<p class="am-load">לא הצלחתי לטעון את השאלות – בדקי את החיבור ונסי שוב.</p><button class="btn" id="amRe">לנסות שוב</button></div>`;amBindNav();$('amRe').onclick=()=>draw()})}
/* tap any English word → its meaning + add to the workshop */
let AMPOP=null;
/* the word being tested right now – its meaning stays hidden in the popup until the answer is shown */
function popSecret(e){e=String(e||'').toLowerCase();const is=x=>x&&e===String(x).toLowerCase();try{
  if(S.screen==='quiz'&&Q){const w=Q.list[Q.i];return is(w.e)&&!(Q.checked||(Q.marks||{})[w.id])}
  if(S.screen==='car'&&CAR){const w=CAR.deck[CAR.i];return is(w.e)&&!(CAR.rev||(CAR.cur!=null&&CAR.i!==CAR.cur))}
  if(S.screen==='cards'&&C){const w=C.deck[C.i];return is(w.e)&&!C.open}
  if(S.screen==='amwl'&&WS&&WS.list){const w=AMS.w[WS.list[WS.i]];return w&&is(w.e)&&!WS.res}
  if(S.screen==='amfpl'&&FP){const c=W[FP.ids[FP.i]],st=FP.st[FP.i]||{};return c&&is(c.e)&&!st.done}
  }catch(err){}return false}
/* tap any English word anywhere (outside buttons and fields) → the same popup: 🔊 the word, 🔊 its sentence, its meaning */
function wordAt(x,y){let n,o;if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);if(!p)return null;n=p.offsetNode;o=p.offset}
  else if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);if(!r)return null;n=r.startContainer;o=r.startOffset}
  if(!n||n.nodeType!==3)return null;const t=n.data,L=/[A-Za-z'’\-]/;let a=o,b=o;while(a>0&&L.test(t[a-1]))a--;while(b<t.length&&L.test(t[b]))b++;
  let w=t.slice(a,b).replace(/^['’\-]+|['’\-]+$/g,'');if(!/[A-Za-z]{2}/.test(w))return null;
  const r=document.createRange();r.setStart(n,a);r.setEnd(n,b);if(![...r.getClientRects()].some(q=>x>=q.left-3&&x<=q.right+3&&y>=q.top-3&&y<=q.bottom+3))return null;
  return {w,n}}
function enSentOf(node,w){const el=node.parentElement&&node.parentElement.closest('p,li,div,td,blockquote')||node.parentElement;if(!el)return '';
  const segs=String(el.innerText||el.textContent||'').split(/[\u0590-\u05FF\n•·|]+/).map(x=>x.replace(/^[^A-Za-z]+|[^A-Za-z.!?'’"_)]+$/g,'').trim());
  const re=new RegExp('(^|[^A-Za-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Za-z]|$)'),seg=segs.find(x=>re.test(x))||'';
  const s=(seg.split(/(?<=[.!?])\s+(?=[A-Z"'(])/).find(x=>re.test(x))||seg).trim();return s.split(/\s+/).length>=3?s:''}
/* on the #app element (iPhone sends taps on plain text only to an element that listens) */
app.addEventListener('click',e=>{if(e.defaultPrevented||!(e.target instanceof Element))return;
  if(e.target.closest('button,a,input,textarea,select,summary,label,[data-tw],[data-amsay],[data-say],.am-pop,[contenteditable],#cTap'))return;
  if(window.getSelection&&String(getSelection()).length>1)return;
  const hit=wordAt(e.clientX,e.clientY);if(!hit)return;
  const sn=enSentOf(hit.n,hit.w);amPop(hit.w,sn,'',sn)});
/* a hint for a word – never its meaning: her own association, the dictionary's tip with the meaning cut out, the word's parts; else Gemini makes one */
const HINTC={};
/* a hint never shows the real translation (Nov 23, her request): the "= meaning" / "→ meaning" tail is cut and every meaning word of the word (all its cards) becomes "…" */
function hintNoMean(t,e,extra){const d=dictFind(e),means=[...(d?d.h:[]),...(extra||[])];t=String(t||'').replace(/\s*(=|→|⇒|➡|←|⇐|⬅)\s*[^=→⇒➡←⇐⬅]*$/,'').trim();
  means.forEach(m=>String(m).split(/[,/;()]|\s+או\s+/).map(x=>x.trim().replace(/^ל(?=[א-ת]{3})/,'')).filter(x=>x.length>=2).flatMap(x=>{const F={'ן':'נ','ם':'מ','ך':'כ','ף':'פ','ץ':'צ'},y=x.replace(/[ןםךףץ]$/,c=>F[c]);/* also the form inside a longer word: הוגן → הוגנת */return y!==x?[x,y]:[x]}).sort((a,b)=>b.length-a.length).forEach(x=>{t=t.split(x).join('…')}));return t.replace(/(…\s*){2,}/g,'… ')}
function wordHints(e){const lo=String(e).toLowerCase(),d=dictFind(e),out=[],seen=new Set();
  const cut=t=>hintNoMean(t,e);
  const add=(t,src)=>{t=cut(t);if(t&&t.length>4&&!seen.has(t)){seen.add(t);out.push({t,src})}};
  Object.values(AMS.w).filter(w=>String(w.e).toLowerCase()===lo&&w.as).forEach(w=>add(w.as,'האסוציאציה שלך'));
  (d?d.cards:[]).forEach(c=>add((EXTRA[c.xid||c.id]||{}).tip,'רמז מהמילון'));
  const br=typeof amBreak==='function'?amBreak(e):'';if(br)out.push({t:br,src:'פירוק המילה',html:1});
  return out}
function amHintAI(e,sent){const k=String(e).toLowerCase()+'|'+(sent||'');if(HINTC[k]||!GKEY())return;HINTC[k]={pend:1};
  aiRun('','',null,{prompt:`A Hebrew-speaking student meets the English word "${e}"${sent?` in the sentence: «${sent}»`:''}. Give ONE short memory hint in Hebrew (an association, a Hebrew sound-alike, a familiar loanword or a situation) that helps her GUESS what the word means – but do NOT write its Hebrew meaning, a translation or a synonym. Plain Hebrew letters. JSON: {"hint":"..."}`,temp:.7}).then(r=>{const h=r&&r.j&&String(r.j.hint||'').trim();HINTC[k]=h?{t:h}:{err:1};if(AMPOP&&AMPOP.mode==='hint'&&AMPOP.e===e)amPopDraw()})}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-popre]');if(!b||!AMPOP)return;ev.preventDefault();ev.stopPropagation();const P=AMPOP;amPop(P.e,P.ctx,P.src,P.sent,P.mode)},true);
function amPop(e,ctx,src,sent,mode){sent=sent||ctx||'';/* before answering a practice question: no meaning and no hint – only the word and "לא ידעתי את המילה" (Nov 20, her request) */if(amPopRsLock())mode='lock';if(mode==='lock'){AMPOP={e,ctx,src,sent,h:null,mode};amPopDraw();try{amSay(e)}catch(x){}return}AMPOP={e,ctx,src,sent,h:null,mode:mode||''};if(mode==='hint'){if(!wordHints(e).length)amHintAI(e,sent);amPopDraw();try{amSay(e)}catch(x){}return}amPopDraw();/* the word is played at once (her request) – the tap is a user gesture, so iPhone lets it sound */try{amSay(e)}catch(x){}amTrans(e,sent).then(r=>{if(AMPOP&&AMPOP.e===e){AMPOP.h=r;if(r&&r.hs&&String(sent).trim().split(/\s+/).length>=3&&!/\s/.test(String(e).trim())){AMPOP.cx={pend:1};amCtxTrans(e,sent,r.hs).then(c=>{if(AMPOP&&AMPOP.e===e){AMPOP.cx=c&&c.h?c:{none:1};amPopDraw()}})}amPopDraw()}})}
/* tapping an answer option after answering: its Hebrew translation in the word popup (Nov 30, her request – instead of translations under every option) */
function amOptPop(q,id,j){const t=String(q.o[j]||'');AMPOP={e:t,mode:'opt',h:q.oh&&q.oh[j]?{h:q.oh[j],src:'מהספר'}:null};amPopDraw();if(typeof meanSay==='function')meanSay(t);
  if(AMPOP.h)return;amOtrGet(q,id).then(r=>{if(!AMPOP||AMPOP.mode!=='opt'||AMPOP.e!==t)return;const v=r&&r.o&&r.o[j];AMPOP.h=v?{h:String(v),src:''}:{};amPopDraw()})}
function amHintHtml(){const H=wordHints(AMPOP.e),k=String(AMPOP.e).toLowerCase()+'|'+(AMPOP.sent||''),g=HINTC[k];
  return `<p class="hint" style="margin:0 0 4px">💡 רמז – בלי הפירוש</p>`+(H.length?H.map(x=>`<p style="margin:2px 0">${x.html?x.t:bdiEsc(x.t)} <small style="color:var(--muted)">· ${x.src}</small></p>`).join(''):g&&g.t?`<p style="margin:2px 0">${bdiEsc(g.t)} <small style="color:var(--muted)">· רמז שנכתב עכשיו</small></p>`:g&&g.pend?'<p class="hint" style="margin:0">⏳ ממציאה רמז…</p>':'<p class="hint" style="margin:0">אין רמז למילה הזו.</p>')}
/* restatement: before answering, a tapped word shows only a hint, never its meaning (her request) */
function amPopRsLock(){if(S.screen!=='amq'||!AQ||AQ.mode==='exam'||!AMD)return false;const q=AMD.q[AQ.cur],st=AQ.st&&AQ.st[AQ.i];/* no meanings in any practice question before answering (Nov 20, her request – was restatement only); after answering the popup shows the meaning */return !!(q&&!(st&&st.done))}
/* 🔖 words she marks as unknown in a question (her request) – explained with a hint after answering */
function amUnk(){if(S.screen!=='amq'||!AQ||AQ.mode==='exam')return null;const st=AQ.st[AQ.i]=AQ.st[AQ.i]||{};return st.unk=st.unk||[]}
/* words she marked "לא ידעתי" are red – in the question and in the options (Nov 20, her request) */function amUnkMark(){const U=amUnk()||[];app.querySelectorAll('.ax-q .tw,.ax-ot .tw').forEach(t=>t.classList.toggle('unk',U.includes(String(t.dataset.tw||t.dataset.ow||'').toLowerCase())))}
function amPopDraw(){let el=$('amPop');if(!AMPOP){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='amPop';el.className='am-pop';document.body.appendChild(el)}
  if(AMPOP.mode==='opt'){const H=AMPOP.h;el.innerHTML=`<div class="e" dir="ltr" style="font-size:1rem;line-height:1.5"><button class="spk" data-amsay="${esc(AMPOP.e)}" aria-label="השמעה">${SPK}</button>${esc(AMPOP.e)}</div>
    <div>${H?(H.h?esc(H.h)+(H.src?` <small style="color:var(--muted)">· ${esc(H.src)}</small>`:''):'לא הצלחתי לתרגם את התשובה'):'⏳ מתרגמת…'}</div><div class="row"><button class="btn secondary" id="popX">סגירה</button></div>`;
    $('popX').onclick=()=>{AMPOP=null;amPopDraw()};return}
  const k=wKey(AMPOP.e),inW=AMS.w[k],d=dictFind(AMPOP.e),dq=d&&d.cards.some(c=>!isY(c)&&(AMS.w['c:'+c.id]||AMS.w[wKey(c.e)]));
  el.innerHTML=`<div class="e"><button class="spk" data-amsay="${esc(d?d.e:AMPOP.e)}" aria-label="השמעה">${SPK}</button>${esc(AMPOP.e)}${d&&d.e.toLowerCase()!==AMPOP.e.toLowerCase()?` <small style="font-size:.8rem;color:var(--muted)">(${esc(d.e)})</small>`:''}</div>
        <div>${AMPOP.mode==='lock'?'<span class="hint">את הפירוש תראי אחרי שתעני על השאלה</span>':AMPOP.mode==='hint'?amHintHtml():popSecret(AMPOP.e)?'🔒 זו המילה שאת נבחנת עליה – הפירוש יופיע אחרי הבדיקה.':AMPOP.h?(AMPOP.h.h?amPopCx()+(AMPOP.h.hs&&AMPOP.h.hs.length>1?`<ol class="am-pophs">${AMPOP.h.hs.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:esc(AMPOP.h.h))+` <small style="color:var(--muted)">· ${esc(AMPOP.h.src)}</small>`+(AMPOP.h.nocx?`<p class="hint" style="margin:6px 0 0">ההקשר במשפט לא נבדק – ${esc(aiWhyText(AMPOP.h.why||'timeout'))} <button class="link small-link" data-popre="1">🔄 לנסות שוב לפי ההקשר</button></p>`:''):'לא הצלחתי להביא תרגום עכשיו – שירותי התרגום לא ענו. <button class="link small-link" data-popre="1">🔄 לנסות שוב</button>'):'⏳ מחפשת פירוש…'}${d&&d.cards.every(isY)?` · <b style="color:var(--ok)">${esc(amDbLabel(d))}</b>`:''}</div>
    ${amUnk()?`<button class="btn${amUnk().includes(AMPOP.e.toLowerCase())?' secondary':''}" id="popUnk" style="width:100%;margin-top:10px;min-height:52px;font-size:1rem;display:flex;flex-direction:column;align-items:center;gap:2px">${amUnk().includes(AMPOP.e.toLowerCase())?'✓ סומנה כמילה שלא ידעתי – ביטול':'🔖 לא ידעתי את המילה<br><small style="font-weight:400">אסביר אותה אחרי שתעני</small>'}</button>`:''}
    <div class="row">${AMPOP.mode==='lock'?'':d?(d.cards.every(isY)?'':`<button class="btn${dq?' secondary':''}" id="popSoon">${dq?(amDbLabel(d)||'⏳ ממתינה ללמידה'):'⏩ למידה בקרוב'}</button>`):AMPOP.mode==='hint'?'':`<button class="btn secondary" id="popUw" ${AMPOP.h&&AMPOP.h.h?'':'disabled'}>➕ למילון</button>`}<button class="btn secondary" id="popX">סגירה</button></div>`;
    $('popX').onclick=()=>{AMPOP=null;amPopDraw()};
  const popCtx=()=>{const cq=AQ&&AQ.cur&&AMD&&AMD.q[AQ.cur];return AMPOP.ctx||AMPOP.sent||(cq?amQCtx(cq,AMPOP.e):'')};
  const queue=dd=>{const ctx=popCtx();dd.cards.filter(c=>!isY(c)&&!AMS.w['c:'+c.id]).forEach(c=>wAdd(c.e,c.h[0],ctx,'dict:'+c.id,'c:'+c.id))};
  const after=()=>{amPopDraw();const r=document.querySelector('.am-wordsbox');if(r&&AQ&&AQ.cur)r.outerHTML=amWordsBox(AQ.cur)};
  const pk=$('popUnk');if(pk)pk.onclick=()=>{const U=amUnk(),w=AMPOP.e.toLowerCase(),i=U.indexOf(w);if(i<0)U.push(w);else U.splice(i,1);if(i<0&&AQ&&AQ.cur&&!amWordsPre(AQ.cur,w)&&!(AIP['xh1|'+AQ.cur]&&amWordsCand(AMD.q[AQ.cur]).includes(w)))try{amUnkReq(AQ.cur,w)}catch(e){}amSaveQ();amUnkMark();amPopDraw()};
  const ps=$('popSoon');if(ps)ps.onclick=()=>{if(dq)return;queue(d);amToast('✓ נוספה ללמידה – תגיע בשלב המילים החדשות הבא');after()};
  const pu=(soon)=>{if(!AMPOP.h||!AMPOP.h.h)return;const c=uwAdd(AMPOP.e.toLowerCase(),AMPOP.h.h,popCtx(),'');if(!c)return;if(soon)queue(dictFind(AMPOP.e));amToast('✓ נוספה למילון – תיכנס ללמידה לפי הסדר הרגיל של בחירת המילים');after()};
  const pa=$('popUw');if(pa)pa.onclick=()=>pu(false);const pb=$('popUwS');if(pb)pb.onclick=()=>pu(true)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tw]');if(t){e.preventDefault();document.querySelectorAll('.tw.on').forEach(x=>x.classList.remove('on'));t.classList.add('on');
  const box=t.closest('[data-ctx]');amPop(t.dataset.tw,box?box.dataset.ctx:'',box?box.dataset.src:'',t.firstChild?enSentOf(t.firstChild,t.dataset.tw):'');return}
  const s=e.target.closest('[data-amsay]');if(s){e.preventDefault();amSay(s.dataset.amsay)}});


/* ================= 🗺 the daily journey: a fixed plan for the day, block after block, with study time =================
   Monday + Wednesday: 3 hours, other days: 1.5 hours (study time = time on these screens while active; breaks do not count).
   AMS.jp[day] = {b:[{id,k,m (minutes), done, used (ms)}], t}; AMS.tm[day] = ms studied. */
let JRGO=null;
const JLONG=[1,3];
/* the day = 30 required minutes (rev · new words · a few questions · the day's review), everything else is bonus (Nov 23, her request) */
const jrLong=(k=dayKey())=>JLONG.includes(new Date(k+'T12:00:00').getDay());
/* Nov 30 (her request): an hour of words a day from today on; earlier days keep their half hour */
const J60='2026-11-30',jrGoal=(k=dayKey())=>k>=J60?60:30;
const JCORE={sc:[4,8],rs:[3,8],rc:[5,8]},JNEW=12;
const JBx=x=>x&&x.k==='q'&&x.qt&&JB['q_'+x.qt]?JB['q_'+x.qt]:JB[x&&x.k];
const JB={
  rev:['🔁','חזרה על מילים','כל המילים שהגיע זמנן, ובסוף המילים שלמדת היום',
    'אחרי המילים החדשות חוזרים על המילים שהזיכרון שלהן מתחיל לדעוך עכשיו – שליפה בדיוק ברגע הזה היא מה שמקבע אותן לטווח ארוך. המילים שלמדת היום מחכות בסוף, אחרי כל השאר, כדי שיעבור קצת זמן מאז שלמדת אותן. למדת עוד מילים אחר כך? השלב נדלק שוב מעצמו.',
    ['כל מילה מקבלת את התרגיל של החזרה שלה (חזרה 1–'+WNR+'): משפט בעברית, משפט חדש באנגלית או הפירוש בעברית','אין חזרה שבה כותבים את המילה באנגלית – בוחרים אותה מתוך 4'+(WTROFF?'':', או מתרגמים משפט שהיא בתוכו')+'','טעות = המילה נשארת באותה חזרה ותחזור מחר, עם שאלה אחרת (בחזרה '+WNR+' – אותו משפט, תשובות אחרות)']],
  new:['🌱','מילים חדשות',WLRN.map(r=>r[0]).join(' ← '),
    'היום מתחיל במילים חדשות, כשהראש רענן – רק מילים שסימנת ✗ או שעוד לא סימנת. לומדים בקבוצות קצרות של 4: ארבעת הסבבים על 4 מילים, ורק אז 4 הבאות. אפשר לעצור בסוף כל קבוצה.',
    [...WLRN.map((r,i)=>`סבב ${i+1} · ${r[0]} – ${r[1]}`),'אחרי 4 הסבבים המילים נכנסות ל־'+WNR+' חזרות: '+RVI.map(i=>`חזרה ${i} (אחרי ${WREV[i][0]}) ${WREV[i][1]}`).join(' · ')]],
  q:['✏️','תרגול שאלות לפי השיטה','שאלה אחרי שאלה במסלול',
    'עכשיו מיישמים: שאלות מהמבחן, כל אחת במסלול – לחשוב לפני התשובות, לחקור כל טעות מיד, להבין איך פותרים לפי השיטה, ולאסוף מילים מהמאגר.',
    ['המערכת בוחרת את היחידה הבאה בתור, מתחלפת בין השלמת משפטים, ניסוח מחדש והבנת הנקרא','טעות → חקירה + לקח, מיד','📚 מילים מהשאלה → ➕ ללמידה; בסוף אפשר ללמוד אותן מיד','הצעד נגמר אחרי מספר השאלות שלו – עד אז ממשיכים ליחידה הבאה']],
  q_wf:['🧬','חלק נוסף · יצירת מילים','כמה שאלות, מהקל לקשה','חלק אחד מהחלקים הנוספים של המבחן – כל יום חלק אחר. כאן יוצרים מילה חדשה מהמילה המודגשת (תחילית / סופית) כך שתתאים למשפט.',['שאלות שעוד לא פתרת, מהקלה לקשה','רמז לפתרון מתחת לשאלה','אחרי התשובה: חקירה (אם טעית), פתרון לפי השיטה, מילים']],
  q_gc:['🧩','חלק נוסף · דקדוק בהקשר','כמה שאלות, מהקל לקשה','חלק אחד מהחלקים הנוספים של המבחן – כל יום חלק אחר. כאן בוחרים את הצורה הדקדוקית שמתאימה למשפט (זמן, תנאי, מילת יחס, to / ing…).',['שאלות שעוד לא פתרת, מהקלה לקשה','רמז לפתרון מתחת לשאלה','אחרי התשובה: חקירה (אם טעית), פתרון לפי השיטה, מילים']],
  q_lc:['🎧','חלק נוסף · השלמת שמיעה','כמה שאלות, מהקל לקשה','חלק אחד מהחלקים הנוספים של המבחן – כל יום חלק אחר. שומעים קטע קצר ובוחרים איך הוא נגמר.',['שאלות שעוד לא פתרת, מהקלה לקשה','רמז לפתרון מתחת לשאלה','אחרי התשובה: חקירה (אם טעית), פתרון לפי השיטה, מילים']],
  q_lq:['🎙','חלק נוסף · הרצאה / שיחה','קטע אחד או שניים, מהקל לקשה','חלק אחד מהחלקים הנוספים של המבחן – כל יום חלק אחר. שומעים הרצאה או שיחה ועונים על השאלות שלה.',['קטע שלם עם השאלות שלו','רמז לפתרון מתחת לשאלה','אחרי התשובה: חקירה (אם טעית), פתרון לפי השיטה, מילים']],
  q_wr:['📝','חלק נוסף · משימת כתיבה','משימה אחת','חלק אחד מהחלקים הנוספים של המבחן – כל יום חלק אחר. כותבים 90–120 מילים על הנושא, וג׳מיני נותן ציון, טעויות וגרסה משופרת.',['משימה אחת שעוד לא כתבת','ספירת מילים תוך כדי כתיבה','משוב מלא אחרי השליחה']],
  q_sc:['✏️','השלמת משפטים','שאלות שעוד לא פתרת, מהקל לקשה',
    'שאלות השלמת משפטים מיחידות שונות – קודם כל השאלות הקלות שעוד לא פתרת, ורק אחר כך הרמה עולה. כל שאלה במסלול: תשובה, חקירת טעות, מילים מהשאלה.',
    ['רק שאלות שעוד לא ענית עליהן','מיחידות שונות, מהקלה לקשה','רמת הקושי כתובה ליד כל שאלה']],
  q_rs:['🔁','ניסוח מחדש','שאלות שעוד לא פתרת, מהקל לקשה',
    'שאלות ניסוח מחדש מיחידות שונות – קודם הקלות שעוד לא פתרת. מחפשים את המבנה ואת מילות הקישור ופוסלים תשובות לפי השיטה.',
    ['רק שאלות שעוד לא ענית עליהן','מיחידות שונות, מהקלה לקשה','רמת הקושי כתובה ליד כל שאלה']],
  q_rc:['📖','הבנת הנקרא','קטעים שלמים, מהקל לקשה',
    'קטעי קריאה שעוד לא פתרת – קודם הקלים. כל קטע עם השאלות שלו לפי הסדר.',
    ['קטע שלם עם השאלות שלו','רק שאלות שעוד לא ענית עליהן','רמת הקושי כתובה ליד כל שאלה']],
  rev2:['⏱','בדיקה של המילים שלמדת היום','בסוף היום · אחרי שכל המילים סיימו את הסבבים',
    'כל מילה חדשה שלמדת היום חוזרת אלייך ברגע שכל המילים של היום סיימו את 4 הסבבים (אם לא סיימת – למחרת בבוקר). לכן החזרה הזו נמצאת בסוף היום: עד אז כל המילים של היום כבר מחכות. חזרה אחרי זמן קצר היא מה שמעביר אותן מזיכרון קצר לזיכרון של מחר.',
    ['בדרך כלל משפט בעברית עם מקום ריק – בוחרים את המילה באנגלית','כשאין מילים שמחכות (עשית את החזרה ועוד לא למדת מילים חדשות) – הצעד כבוי','למדת עוד מילים אחר כך? הצעד נדלק שוב מעצמו']],
  sim:['⏱','סימולציה','22 שאלות ב־20 דקות',
    'פעם בשבוע (ביום הארוך) בודקים קצב ושליטה בתנאי מבחן. אחרי הסימולציה אפשר לפתוח כל שאלה שטעית בה ולעבור עליה את המסלול.',
    ['שעון של 20 דקות, בלי רמזים','בסוף: ציון וזמן לכל סוג, מול היעד']],
  meth:['🧭','שיטה ולקחים','סיכום קצר',
    'מסיימים את היום בחיזוק השיטה: נושא אחד מהשיטות + הלקחים ששמרת. כך הכללים נשארים בראש לקראת השאלות של מחר.',
    ['נושא שיטה אחד (מתחלף כל יום)','הלקחים שלך מחקירת טעויות']],
  brk:['☕','הפסקה','10 דקות',
    'ביום ארוך הפסקה קצרה באמצע משפרת ריכוז וזיכרון. זמן ההפסקה לא נספר בשעות הלימוד.',
    ['קומי, שתי מים, תנוחי מהמסך','לחצי "חזרתי" כשאת מוכנה להמשיך']]};
/* the plans follow each other: a day that was not finished stays the current plan (the next day goes on from the same step).
   AMS.js = the first day of the journey. Each block has a count target n and done count d (words / questions). */
const kAdd=(k,n)=>dayKey(dayDate(k).getTime()+n*DAY+6*36e5);
const kDiff=(a,b)=>Math.round((dayDate(b)-dayDate(a))/DAY);
/* plans made by an older version: ids without the day, no counts – bring them up to date */
function jrNorm(k,P){let ch=false;if(!Array.isArray(P.b)){P.b=[];ch=true}
  /* Dec 30 (her request: the journey exactly as it was): the steps 'reva' / 'typ' of that afternoon go back into the review and new-words steps, with their minutes and answers */
  if(P.b.some(x=>x&&(x.k==='reva'||x.k==='typ'))){const f=t=>P.b.find(x=>x&&x.k===t&&!x.bo),into={reva:f('rev'),typ:f('new')};P.b.forEach(x=>{const y=x&&into[x.k];if(!y)return;y.used=(y.used||0)+(x.used||0);if(WS&&WS.jr===x.id)WS.jr=y.id;
      for(const J of [AMS.jv||{},typeof JV==='object'?JV:{}]){const a=J[x.id];if(!a)continue;const z=J[y.id]=J[y.id]||{t:0,L:[]};z.L=a.L.concat(z.L).sort((p,q)=>p.t-q.t);z.t=Math.max(z.t,a.t);delete J[x.id]}});
    P.b=P.b.filter(x=>x&&x.k!=='reva'&&x.k!=='typ');if(into.typ&&!into.typ.done)into.typ.m=32;if(into.reva){into.reva.m=28;if(into.reva.done&&into.reva.skip){into.reva.done=0;into.reva.skip=0}}if(WS&&WS.perWord&&WS.nv){WS=null}wSave();amSave()}
  {let seen=0;const nb=P.b.filter(x=>{if(!x||!x.k||!JBx(x)){ch=true;return false}if(x.x&&!x.done&&!x.d){if(seen++){ch=true;return false}}return true});P.b=nb}P.b.forEach((x,i)=>{if(!String(x.id).includes('|')){x.id=k+'|'+x.k+i;ch=true}
  if(x.n==null){x.n=x.k==='new'?wNPer(k):x.k==='q'?(x.m>=45?22:20):x.k==='sim'?22:x.k==='meth'?1:0;ch=true}if(x.d==null){x.d=0;ch=true}});
  {const nb=P.b.filter(x=>!(x.k==='brk'&&!x.done));if(nb.length!==P.b.length){P.b=nb;ch=true}
  }
  {const qs=P.b.filter(x=>x.k==='q'&&!x.qt&&!x.x),simU=P.b.filter(x=>x.k==='sim'&&!x.done&&!x.d&&!x.used);
   if(simU.length){P.b=P.b.filter(x=>!simU.includes(x));ch=true}
   /* generic question steps → one step per type (her request); answers already given that day count for their type's step */
   if(qs.length&&!qs.every(x=>x.done)){const i=P.b.indexOf(qs[0]);let n=0;const nb=jrQB(k,jrLong(k),()=>n++);
     if(qs.some(x=>x.d||x.used)){const per={sc:0,rs:0,rc:0};Object.keys(AMS.a||{}).forEach(id=>{const h=(AMS.a[id]||{}).h||[],t=/^[cb](sc|rs|rc)\d/.exec(id);if(t&&h.some(r=>r&&r[3]&&dayKey(r[3])===k))per[t[1]]++});
       nb.forEach(y=>{y.d=Math.min(y.n,per[y.qt]||0);y.used=0;if(y.d>=y.n)y.done=amNow()})}
     if(AQ&&qs.some(x=>AQ.jr===x.id)){AQ=null;try{LS.set('dictAmQ','null')}catch(e){}}
     P.b=P.b.filter(x=>!qs.includes(x));P.b.splice(i,0,...nb);ch=true}}
  {const q=P.b.filter(x=>x.k==='q'&&/^(sc|rs|rc)$/.test(x.qt||'')&&!x.x);if(q.length>1&&q.every(x=>!x.done&&!x.d&&!x.used&&!x.go&&!(AQ&&AQ.jr===x.id))){const o=jrQOrd(k),sq=[...q].sort((a,b)=>o.indexOf(a.qt)-o.indexOf(b.qt));
    if(sq.some((x,i)=>x!==q[i])){const pos=q.map(x=>P.b.indexOf(x));pos.forEach((p,i)=>P.b[p]=sq[i]);amSave()}}}
  P.b.forEach(x=>{if(x.k==='q'&&isNT(x.qt||'')&&!x.d&&!x.go&&!x.done&&!(x.qs&&x.qs.length)){const z=jrNxNM(x.qt,jrLong(k));if(x.n!==z.n||x.m!==z.m){x.n=z.n;x.m=z.m}}});
  if(k>=dayKey()&&!P.b.some(x=>x.k==='q'&&isNT(x.qt||''))){const q=P.b.filter(x=>x.k==='q'&&/^(sc|rs|rc)$/.test(x.qt||''));if(q.length){P.b.splice(P.b.indexOf(q[q.length-1])+1,0,Object.assign(jrNxB(k,jrLong(k)),{bo:1}));amSave()}}
  if(!P.c30){P.c30=1;const q=P.b.filter(x=>x.k==='q'&&/^(sc|rs|rc)$/.test(x.qt||'')&&!x.x),cq=q.find(x=>x.d||x.go||x.used||(AQ&&AQ.jr===x.id))||q[0];
    P.b.forEach(x=>{if(x.x)return;if(x.k==='q'){if(x!==cq)x.bo=1;else delete x.bo}if(x.k==='meth'||x.k==='sim'||x.more)x.bo=1;
      const fresh=!x.d&&!x.go&&!x.used&&!x.done;
      if(x===cq&&!x.done&&JCORE[x.qt]){x.n=Math.max(JCORE[x.qt][0],Math.min(x.n,x.d||0));x.m=JCORE[x.qt][1];if(x.d>=x.n)x.done=amNow()}
      if(x.k==='rev'&&!x.done)x.m=7;if(x.k==='rev2'&&!x.done)x.m=3;
      if(x.k==='new'&&!x.done){x.m=12;if(fresh&&!(Array.isArray(x.ws)&&x.ws.length)&&AMS.na!==0)x.n=JNEW}});amSave()}
  /* Nov 29 (her request): the whole half hour = new words + reviews; every question step is bonus */
  if(!P.w30){P.w30=1;P.b.forEach(x=>{if(x.k==='q'&&!x.x){x.bo=1;const z=jrQB(k,jrLong(k),()=>0).find(y=>y.qt===x.qt);if(z&&!x.done&&!x.d&&!x.go&&!x.used&&!(x.qs&&x.qs.length)){x.n=z.n;x.m=z.m}}
      if(x.bo||x.done)return;if(x.k==='rev')x.m=10;if(x.k==='new'&&!x.more)x.m=16;if(x.k==='rev2')x.m=4});amSave()}
  /* Nov 30 (her request): an hour of words – rev 20 · new 32 (12 words) · rev2 8, from J60 on */
  if(!P.w60&&k>=J60){P.w60=1;P.b.forEach(x=>{if(x.bo||x.done||x.x)return;const fresh=!x.d&&!x.go&&!x.used;if(x.k==='rev')x.m=20;if(x.k==='rev2')x.m=8;if(x.k==='new'&&!x.more){x.m=32;if(fresh&&!(Array.isArray(x.ws)&&x.ws.length)&&AMS.na!==0)x.n=JNEW}});amSave()}
  if(!P.m1&&k>=JM1){P.m1=1;const r2=P.b.find(x=>x.k==='rev2'&&!x.bo),rv=P.b.find(x=>x.k==='rev'&&!x.bo);
    if(rv&&!rv.done)rv.m=28;if(r2&&rv&&!(r2.done&&!r2.skip)&&!(WS&&WS.jr===r2.id)){rv.used=(rv.used||0)+(r2.used||0);P.b=P.b.filter(x=>x!==r2)}amSave()}
  {/* extra groups of new words sit with the day's words, before the day's check (rev2) – the journey never goes back (Nov 30, her request) */const rk=x=>x.bo?2:x.x&&x.k!=='new'?1:0,ls=x=>x.bo?0:x.k==='rev2'?2:x.k==='rev'&&k>=JM1?1:0,o=P.b.map((x,i)=>[x,i]).sort((a,b)=>rk(a[0])-rk(b[0])||ls(a[0])-ls(b[0])||a[1]-b[1]).map(a=>a[0]);
   if(o.some((x,i)=>x!==P.b[i])){P.b=o;amSave()}}
  if(ch){P.t=amNow();amSave()}return P}
/* a review step with no words due is skipped (shown greyed, not "done"), so the day starts with what there is */
function jrSkip(P){let ch=false;for(const x of P.b){if(x.done||x.bo)continue;if((x.k==='rev'||x.k==='rev2')&&!x.go&&!wDueR(x.k,x.k==='rev2'?18e5:0).length&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length)){x.done=amNow();x.skip=1;ch=true;continue}break}if(ch){P.t=amNow();amSave()}return P}
/* the day's questions as one step per type (her request), no simulation: long day sc 15 · rs 10 · rc 25 (5 passages), short day sc 6 · rs 4 · rc 10 */
/* the order of the three question steps changes every day (her request): the six orders in turn, so the first type changes from day to day */
/* Dec 29 (her request): the day starts with the new words, then ONE review step – everything due, today's words last; no separate check (rev2) */
const JM1='2026-12-29';
const JQORD=[['sc','rs','rc'],['rs','rc','sc'],['rc','sc','rs'],['sc','rc','rs'],['rs','sc','rc'],['rc','rs','sc']];
function jrQOrd(k){const d=Math.round(Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10))/864e5);return JQORD[((d%6)+6)%6]}
/* the extra parts of the exam (her request): one of them every day, in turn, a few questions, easy → hard */
const JNT=['wf','gc','lc','lq','wr'],isNT=t=>JNT.includes(t);
const jrNtOf=k=>JNT[(((Math.round(Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10))/864e5))%5)+5)%5];
const jrDayOf=x=>String(x.id||'').slice(0,10)||dayKey();
const jrNxNM=(t,long)=>({n:t==='wr'?1:t==='lq'?2:(long?3:2),m:t==='wr'?20:(long?8:6)});
function jrNxB(k,long){const t=jrNtOf(k),z=jrNxNM(t,long);return {id:k+'|q_x',k:'q',qt:t,m:z.m,n:z.n,d:0,done:0,used:0}}
function jrQB(k,long,nx){const o=jrQOrd(k);return (long?[['sc',30,15],['rs',30,10],['rc',55,25]]:[['sc',12,6],['rs',10,4],['rc',18,10]]).sort((a,b)=>o.indexOf(a[0])-o.indexOf(b[0])).map(([t,m,c])=>({id:k+'|q_'+t+nx(),k:'q',qt:t,m,n:c,d:0,done:0,used:0,bo:1})).concat([Object.assign(jrNxB(k,long),{bo:1})])}
/* the extra part's questions: never answered, unit 1 first (the items get harder unit by unit); a lecture passage stays whole */
function amNxIds(n,t){if(!AMD)return [];const SQ=amSeenQ(),un=id=>AMD.q[id]&&(amLast(id)?amQBack(id):!SQ.has(id));
  const L=(AMD.s||[]).filter(x=>x.nt&&x.t===t).sort((a,b)=>(a.u||0)-(b.u||0)).flatMap(x=>x.ids).filter(un),out=[];
  for(const id of L){if(out.length>=n)break;if(out.includes(id))continue;const x=AMD.q[id].x;if(t==='lq'&&x){out.push(...L.filter(j=>AMD.q[j].x===x&&!out.includes(j)))}else out.push(id)}
  return out}
function jrPlan(k=dayKey()){AMS.jp=AMS.jp||{};let P=AMS.jp[k];if(P)return jrNorm(k,P);const long=jrLong(k);let n=0;
  const B=(kk,m,c)=>({id:k+'|'+kk+(n++),k:kk,m,n:c,d:0,done:0,used:0});const nw=wNPer(k);
  const H=k>=J60,M=k>=JM1,b=[...(M?[]:[B('rev',H?20:10)]),B('new',H?32:16,nw),...(M?[B('rev',28)]:[]),...jrQB(k,long,()=>n++),Object.assign(B('meth',long?10:5,1),{bo:1}),...(M?[]:[B('rev2',H?8:4)])];
  if(!AMS.js||k<AMS.js)AMS.js=k;P=AMS.jp[k]={b,t:amNow(),c30:1,w30:1,w60:1,...(M?{m1:1}:{})};jrNorm(k,P);amSave();return P}
const jrDone=P=>P.b.every(x=>x.done||x.bo||x.vx);/* vx = more words she chose to add – never a gap */
function jrBlock(id){if(!id)return null;const P=(AMS.jp||{})[String(id).split('|')[0]];return P?P.b.find(x=>x.id===id):null}
/* the plan she works on now: the first unfinished one from the start of the journey up to today, or one she opened ahead */
function jrCurKey(){try{wR1Release()}catch(e){}const T=dayKey();if(!AMS.js){const ks=Object.keys(AMS.jp||{}).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort();AMS.js=ks[0]&&ks[0]<=T?ks[0]:T;amSave()}
  for(let k=AMS.js,g=0;k<=T&&g<800;k=kAdd(k,1),g++)jrPlan(k);
  /* S.jday = a past day she opened to complete, or a future day she works on ahead */
  let k=S.jday&&AMS.jp&&AMS.jp[S.jday]&&S.jday>=AMS.js?S.jday:T;const P=jrPlan(k);jrNorm(k,P);
  /* Jan 1 (her request): when every word of the words step is through its rounds the step is finished by itself (also when she left without "סיום"), so the reviews light up */
  if(k===T)P.b.forEach(x=>{if(x.k==='new'&&!x.done&&x.d>0&&Array.isArray(x.ws)&&x.ws.length&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length)&&!jnPend(x).length){x.done=amNow();P.t=amNow();amSave()}});
  if(k===T&&wDueR('rev2',18e5).length)P.b.forEach(x=>{if(x.k==='rev2'&&x.done&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length)){x.done=0;x.skip=0;x.go=0;P.t=amNow();amSave()}});
  /* the review step lights up again when more words are due after it was finished (words learned later today) */
  if(k===T&&!P.b.some(x=>x.k==='rev2')&&wDue().length)P.b.forEach(x=>{if(x.k==='rev'&&!x.bo&&x.done&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length)){x.done=0;x.skip=0;x.go=0;x.rl=amNow();P.t=amNow();amSave()}});
  /* learning that didn't finish lights today's new-words step up again, so those words are finished first */
  /* only words that no open new-words step holds (left from an earlier day) – an extra group's own words never relight the first tile (Nov 30, her request) */
  if(k===T){const open=P.b.filter(x=>x.k==='new'&&!x.done),loose=wCarry().filter(c=>!open.some(x=>(x.ws||[]).includes(c)));
    if(loose.length&&!open.length){const x=P.b.filter(x=>x.k==='new'&&x.done).pop();if(x){x.done=0;x.skip=0;P.t=amNow();amSave()}}}
  jrSkip(P);return k}
const jrCur=P=>P.b.find(x=>!x.done&&!x.bo),jrBonus=P=>P.b.find(x=>!x.done&&x.bo);
/* what is left behind: plans of days before today that are not finished */
function jrGap(){const T=dayKey(),o={days:0,words:0,q:0};if(!AMS.js)return o;for(let k=AMS.js;k<T;k=kAdd(k,1)){const P=(AMS.jp||{})[k];if(!P||jrDone(P))continue;o.days++;
  P.b.forEach(x=>{if(x.done||x.bo||x.vx)return;if(x.k==='new')o.words+=Math.max(0,x.n-x.d);if(x.k==='q'||x.k==='sim')o.q+=Math.max(0,x.n-x.d)})}
  let ahead=0;for(let k=kAdd(T,1);(AMS.jp||{})[k];k=kAdd(k,1))if(jrDone(AMS.jp[k]))ahead++;o.ahead=jrDone(jrPlan(T))?ahead:0;return o}
function jrFinish(id,force){const x=jrBlock(id);if(!x||x.done)return;const P=AMS.jp[id.split('|')[0]];
  if((x.k==='q')&&!force&&x.d<x.n){P.t=amNow();amSave();return}
  if((x.k==='rev'||x.k==='rev2')&&!force&&wDueR(x.k).length){P.t=amNow();amSave();return}
  if(x.k==='new'&&!force&&x.d<x.n&&wQueueCount()>0){P.t=amNow();amSave();return}
  x.done=amNow();P.t=amNow();amSave();amToast('✓ '+JBx(x)[1]+' – הושלם')}
const jrCount=id=>{const x=jrBlock(id);if(x){x.d=(x.d||0)+1;AMS.jp[id.split('|')[0]].t=amNow()}};
/* what a block holds right now, in words / questions */
/* time on top of the half hour for a day (Nov 25, her request): words carried from an earlier day (AMS.tx, not in the half hour) and reviews that took longer than planned (inside it) */
function jrExtra(k){const P=(AMS.jp||{})[k],c=Math.round(((AMS.tx||{})[k]||0)/6e4);let r=0;if(P)P.b.forEach(x=>{if((x.k==='rev'||x.k==='rev2')&&!x.bo)r+=Math.max(0,Math.round((x.used||0)/6e4)-(x.m||0))});return {c,r}}
const jrExtraTxt=k=>{const e=jrExtra(k),p=[];if(e.c)p.push(`+${e.c} דק׳ מילים מיום קודם`);if(e.r)p.push(`חזרות: ${e.r} דק׳ מעבר לתוכנית`);return p.join(' · ')};
const jrCarryNow=()=>{try{if(S.screen!=='amwl'||!WS||!WS.perWord||!WS.jr||WS.view!=null)return false;const x=jrBlock(WS.jr),k=WS.list&&WS.list[WS.i];return !!(x&&k&&(x.carry||[]).includes(k))}catch(e){return false}};
/* how long the due reviews take (her question "do 42 reviews fit in half an hour? if not, say what the overflow is"): seconds per review task – a choice ~20 s, writing the meaning ~30 s, translating a sentence ~60 s */
const WTSEC={hecl:20,mc:20,en2he:30,tr:60};
function revEst(ws){return Math.ceil(ws.reduce((a,w)=>a+(WTSEC[WPATH[Math.min(WNR,Math.max(1,w.st||1))]]||30),0)/60)}
function revOver(x){if(!x||(x.k!=='rev'&&x.k!=='rev2')||x.done)return null;if(x.k==='rev2'){const P=AMS.jp&&AMS.jp[String(x.id||'').split('|')[0]];if(P&&P.b.some(y=>y.k==='rev'&&!y.done&&!y.skip))return null}const ws=wDueR(x.k,x.k==='rev2'&&!x.go?18e5:0);if(!ws.length)return null;const e=revEst(ws),left=Math.max(0,(x.m||0)-Math.round((x.used||0)/6e4));return {n:ws.length,e,over:Math.max(0,e-left),m:x.m||0}}
function jrWhat(x){if(x.k==='rev2'&&!x.done){const n=wDueR('rev2',x.go?0:18e5).length;if(n){const R=revOver(x);return n+' מילים לחזרה'}const nx=Object.values(AMS.w).filter(w=>w.st>=1&&w.st<WMAST&&lrOf(w)>=5).map(w=>w.due).sort((a,b)=>a-b)[0],m=nx?Math.ceil((nx-amNow())/6e4):0;return m>0&&m<=60?'תידלק בעוד '+m+' דק׳':'כבוי עכשיו – יידלק כשתסיימי את הסבבים של המילים החדשות'}
  if(x.k==='rev'||x.k==='rev2'){const n=wDueR(x.k,x.k==='rev2'&&!x.go?18e5:0).length;if(x.done)return '';if(!n)return 'אין מילים לחזרה כרגע';const R=revOver(x);return n+' מילים לחזרה'+(R.over?` · היום +${R.over} דק׳ מעבר ל־${jrGoal(jrDayOf(x))}`:'')}
  if(x.k==='new')return `${x.d}/${x.n} מילים חדשות`+(Array.isArray(x.ws)&&!x.done?` · ${jnPend(x).length} עוד בסבבים`:'');if(x.k==='q')return `${Math.min(x.d,x.n)}/${x.n} שאלות`;if(x.k==='sim')return '22 שאלות ב־20 דקות';if(x.k==='meth')return 'נושא אחד מהשיטה';return '10 דקות'}
/* study time: counted every 15 s while the page is visible, on an אמירנט screen, and she did something in the last 5 minutes (Nov 18, her request – reading and thinking count) */
let JACT=Date.now(),JTICK=0;['pointerdown','keydown','scroll','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{JACT=Date.now()},{passive:true,capture:true}));
setInterval(()=>{const jnS=['quiz','cards','car'].includes(S.screen)&&/^[FC]?J/.test(String(S.active||''));if(document.visibilityState!=='visible'||!(/^am/.test(S.screen)||jnS)||S.screen==='amhelp'||Date.now()-JACT>300e3)return;
  /* words carried over from an earlier day are finished on top of the half hour (Nov 25, her request): time on them isn't counted */
  if(jrCarryNow()){const k=dayKey();AMS.tx=AMS.tx||{};AMS.tx[k]=(AMS.tx[k]||0)+15e3;ptTick(15e3);LS.set('dictAm',JSON.stringify(AMS));if(++JTICK%8===0){AMS.t=amNow();amSave()}return}
  const k=dayKey();AMS.tm=AMS.tm||{};AMS.tm[k]=(AMS.tm[k]||0)+15e3;ptTick(15e3);const ck=jrCurKey(),P=ck&&AMS.jp[ck],cur=P&&jrCur(P);
  /* the minutes go to the step she is actually working on (any step of the plan, not only the next one) – shown on its tile as "done / planned" */
  if(P){const on=P.b.find(x=>(S.screen==='amq'&&AQ&&AQ.jr===x.id)||(S.screen==='amwl'&&WS&&WS.jr===x.id))||(cur&&cur.k!=='brk'&&(S.screen==='amjb'||(cur.k==='new'&&(S.screen==='amnw'||jnS)))?cur:null)||((S.screen==='amnw'||jnS)?P.b.find(x=>x.k==='new'&&!x.done):null);if(on)on.used=(on.used||0)+15e3}
  LS.set('dictAm',JSON.stringify(AMS));if(++JTICK%8===0){AMS.t=amNow();amSave()}},15e3);
const jrMin=k=>Math.floor(((AMS.tm||{})[k]||0)/6e4);
/* start (or go on with) a block */
function jrRun(x){
  if(x.k==='rev'||x.k==='rev2'){if(WS&&WS.jr===x.id&&WS.i<WS.list.length)return go({screen:'amwl'});const ah=x.k==='rev2'&&!x.go?18e5:0;if(!wDueR(x.k,ah).length){x.done=amNow();x.skip=1;amSave();go({screen:'am'});return}JRGO=x.id;x.go=1;wStart('rev',null,ah,x.k==='rev2')}
  else if(x.k==='new'){
    if(x.d>=x.n&&!jnPend(x).length){jrFinish(x.id,1);go({screen:'am'});return}
    if(!jnBatch(x).length){const y=DW.filter(isY).length,nn=DW.filter(isN).length;amToast(`לא נמצאו מילים חדשות: במילון ${DW.length} פירושים – ${y} סימנת ✓, ${nn} ✗, ${DW.length-y-nn} לא סומנו`);go({screen:'am'});return}
    go({screen:'amnw',jb:x.id})}
  else if(x.k==='q'||x.k==='sim'){if(x.k==='q'&&x.qs&&x.qv!==2){x.qs=null;if(AQ&&AQ.jr===x.id){AQ=null;amSaveQ()}}/* sets made before 'easy first' are rebuilt */
    if(!(AQ&&AQ.jr===x.id))jvUnkeep(x);
    if(AQ&&AQ.jr===x.id&&AQ.i<AQ.ids.length&&!AQ.fin)return amResume();
    if(x.k==='q'){const t0=x.qt0||0,todo=id=>{const l=amLast(id);return !l||(l[3]||0)<=t0};let ids=(Array.isArray(x.qs)?x.qs:[]).filter(todo);if(!ids.length){if(isNT(x.qt)){const i0=JNT.indexOf(x.qt);for(let j=0;j<JNT.length&&!ids.length;j++){const t=JNT[(i0+j)%JNT.length];ids=amNxIds(Math.max(1,(t===x.qt?x.n:jrNxNM(t,jrLong(jrDayOf(x))).n)-x.d),t);if(ids.length&&t!==x.qt){const z=jrNxNM(t,jrLong(jrDayOf(x)));x.qt=t;x.n=z.n;x.m=z.m;x.d=0;amToast('אין עוד שאלות ב'+AMTN[JNT[i0]]+' – היום '+AMTN[t])}}}else ids=amDayIds(Math.max(1,x.n-x.d),x.qt);x.qs=ids.slice();x.qv=2;x.qt0=amNow();amSave()}if(!ids.length){if(isNT(x.qt))amToast('סיימת את כל השאלות בחלקים הנוספים של המבחן ✓');jrFinish(x.id,1);go({screen:'am'});return}JRGO=x.id;amStart(ids,x.qt?AMTN[x.qt]+' · שאלות היום':'שאלות היום','learn','am',x.qt||'mix')}
    else{const done=AMS.ex||{};let u=[1,2,3,4].find(i=>!done['b'+i]);let bb=true;if(!u){u=Array.from({length:20},(_,i)=>i+1).find(i=>!done[i]);bb=false}
      if(!u){jrFinish(x.id,1);go({screen:'am'});return}JRGO=x.id;amStart(amExamIds(u,bb),(bb?'סימולציה · ניהול זמנים פרק ':'סימולציה ')+u,'exam','am','ex',u,bb)}}
  else go({screen:'amjb',jb:x.id})}
const jrOpen=x=>(x.k==='new'&&Array.isArray(x.ws))||(WS&&WS.jr===x.id&&WS.i<WS.list.length)||(AQ&&AQ.jr===x.id&&AQ.i<AQ.ids.length&&!AQ.fin);
/* the journey: today's minutes, the plan she is on, the next step */
/* Dec 21 (her request): every day 10 words she already marked ✓ in the dictionary join the reviews – the ones that appear most in the exam questions
   and, out of those, are hardest (the card's level); when none that appear in the questions are left, the hardest of the rest.
   They enter at review 1 (learning done, kn:1) and go through review 1 and review 3 only (wNextSt, Dec 23); once a day (AMS.ka[day] = [keys, t], synced). */
const KNOWN_PER_DAY=10,KNOWN_TOP=150;
/* Dec 24 (her report: slow and adult came back – they are easy): the dictionary's level is only how common a word is in English, and almost every word she had
   marked ✓ is level 1–2, so "the hardest of them" were still easy. Now a word must pass a bar chosen by hand: levels 1–2 only the words in KHARD (connectors, abstract
   words), levels 3–5 all but KEASY (everyday and international words), level 6+ all; and it must appear in at least KMINT different exam texts. No such words left → none are added. */
const KMINT=2,KHARD=new Set('according|account|available|as a result|along with|due|due to|even if|even though|except for|further|however|including|in addition|in case|in contrast to|in favor of|in light of|in spite of|instead of|likely|prior to|rather|rather than|several|so that|although|thanks to|whether... or…|within|given|given that|former|latter|concern|cause|addition|administration|approach|avoid|award|beyond|claim|consider|content|currently|defense|degree|described|despite|disease|doubt|effect|effective|effort|equipment|eventually|evidence|except|growth|impact|increase|independent|individual|judge|knowledge|lack|majority|necessary|no longer|notice|offer|otherwise|overall|particularly|perhaps|policy|population|potential|previous|property|protect|provide|purpose|range|recently|region|release|responsible|review|significant|source|statement|theory|throughout|thus|treatment|trial|truly|unless|upon|value|various|via|view|wide|author'.split('|')),
  KEASY=new Set('accident|actor|adult|afraid|angry|animal|arm|artist|beauty|began|begin|begun|birth|boat|bridge|chapter|climate|comfortable|concept|conflict|copy|correct|count|dangerous|decide|device|draw|edition|editor|enemy|engine|enter|evening|exercise|expensive|famous|farm|fashion|fix|flight|fly|forest|garden|generation|glass|golden|hall|hero|horse|hundred|impossible|joke|journey|kick|kingdom|kitchen|lake|laugh|lie|mail|marketing|medicine|memory|mistake|mix|mountain|mouth|neck|negative|nuclear|ocean|opposite|planet|powerful|prison|queen|quiet|rain|restaurant|ride|run|ran|score|screen|seat|slow|smoke|snow|stone|strange|stress|strategy|sugar|surprise|teach|taught|thousand|throw|village|violence|wind|wonderful|wood|writer|worry|actress|adventure|anger|architecture|blind|bone|boring|bright|brilliant|burn|bush|castle|celebrate|chemical|childhood|circle|clock|cloud|coal|combat|comic|compare|custom|customer|danger|depression|designer|detail|diet|differences|document|electricity|engineer|entertainment|expert|factory|familiar|fiction|finger|flower|giant|highway|horror|hunt|ideal|interior|label|license|loud|marine|mirror|monster|mood|moral|muscle|mystery|nervous|newspaper|noise|nose|package|painting|parent|personality|pet|philosophy|plate|practical|pregnant|prize|protest|repeat|revolution|roof|rough|salt|singer|skill|soldier|solve|speak|steam|stomach|temple|ticket|tiny|topic|tradition|universe|victim|warning|weapon|wing|alarm|bat|bite|breathe|brick|canal|citizen|clay|coat|collect|comfort|disaster|discover|drag|dust|exhibition|experiment|explore|friendship|genetic|genius|grandfather|gulf war|habit|hilarious|illness|imagination|inspiration|instrument|intellectual|invite|laboratory|landscape|leather|lifestyle|lifetime|magical|monitor|neutral|nurse|old-fashioned|palm|pan|parallel|peaceful|photograph|pipe|pole|portrait|radiation|rail|reader|relax|root|rubber|scientist|sheet|snake|spider|steal|sum|symbol|syndrome|theater|tongue|toxic|tube|vacation|wildlife'.split('|'));
const wKnHard=c=>{const e=String(c.e||'').toLowerCase().trim(),l=c.l||1;return (l<=2?KHARD.has(e):l<=5?!KEASY.has(e):true)&&wSpreadW({e:c.e,k:'c:'+c.id})>=KMINT};
/* easy ones that joined before leave the reviews (back to simply known); no w.t bump – every device works out the same */
function wKnownTrim(){if(!AMD||!AMS||!AMS.w)return 0;let n=0;for(const w of Object.values(AMS.w)){if(!w||!w.kn||w.st>=WMAST)continue;const c=wCard(w);if(!c||!isY(c)||wKnHard(c))continue;
    delete w.kn;delete w.rv;delete w.rvh;w.kx=1;w.st=WMAST;w.due=0;n++}if(n)amSave();return n}
function wKnownPick(n){const have=new Set();Object.values(AMS.w||{}).forEach(w=>{const c=wCard(w);if(c)have.add(c.id)});
  const C=DW.filter(c=>isY(c)&&!have.has(c.id)&&!isPrivId(c.id)&&!String(c.id).startsWith('u|')&&wKnHard(c));
  /* Dec 23 (her request): first the most common in the questions (the KNOWN_TOP words that appear in the most different texts), and out of them the hardest */
  return C.map(c=>[c,wSpreadW({e:c.e,k:'c:'+c.id}),c.l||1]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]||String(a[0].id).localeCompare(String(b[0].id))).slice(0,KNOWN_TOP)
    .sort((a,b)=>b[2]-a[2]||b[1]-a[1]).slice(0,n).map(x=>x[0])}
function wKnownDaily(){try{if(!AMS||!AMS.js||!AMD||typeof DW==='undefined')return;wKnownTrim();const day=dayKey();AMS.ka=AMS.ka||{};if(AMS.ka[day])return;
  const t=amNow(),P=AMS.jp&&AMS.jp[day],rv=P&&(P.b||[]).find(x=>x.k==='rev'&&!x.x),late=rv&&rv.done&&!rv.skip;
  /* Dec 24 (her request): no more known words until she finished (🏆) all the ones that already came back; the day is still marked, so the next ones come the day after */
  const L=Object.values(AMS.w||{}).some(w=>w&&w.kn&&w.st<WMAST)?[]:wKnownPick(KNOWN_PER_DAY),keys=[];
  for(const c of L){const k='c:'+c.id;if(AMS.w[k])continue;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,pv:2,kn:1,due:late?wNextMorning()+60e3:t,log:[],used:[],add:t,t};keys.push(k)}
  AMS.ka[day]=[keys,t];amSave()}catch(e){console.warn('known daily',e)}}
/* the emblem in the journey page's top bar */
const DSCAP='<svg viewBox="0 0 48 42" aria-hidden="true"><path d="M12 19v10c0 3.6 5.6 6.4 12 6.4S36 32.600 36 29V19l-12 5.600z" fill="var(--btn2)"/><path d="M24 4 2.500 14 24 24l21.500-10z" fill="var(--btn)"/><path d="M24 14l14.500 3.600V27" fill="none" stroke="#f0a92e" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M38.500 26.500l-2 6.500h4z" fill="#f0a92e"/><path d="M8 37.500c6-1.800 11-1.200 16 1.500 5-2.700 10-3.300 16-1.500" fill="none" stroke="var(--accent)" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/></svg>';
/* Jan 1 (her request): one words row on the hub – more words light the SAME step again (grey → blue), and when they are finished the reviews light up.
   All the day's word groups are shown as one: the open group is the one the row opens, counts and minutes are added up. */
function jrRows(P,nb){const N=P.b.filter(x=>x.k==='new'&&!x.bo),out=[];
  P.b.forEach(x=>{if(x.bo)return;if(x.k!=='new'){out.push(Object.assign({},x,{on:x===nb}));return}if(x!==N[0])return;
    const c=N.find(y=>y===nb)||N.find(y=>!y.done)||N[N.length-1],sum=f=>N.reduce((a,y)=>a+(+y[f]||0),0);
    out.push(Object.assign({},c,{d:sum('d'),n:N.reduce((a,y)=>a+(y.done?Math.min(y.n,Math.max(y.d||0,0)):y.n||0),0),m:sum('m'),used:sum('used'),on:N.includes(nb),skip:0}))});return out}
function jrMoreWords(){const T=dayKey(),P=jrPlan(T),o=P.b.find(x=>x.k==='new'&&!x.done&&!x.bo);S.jday=null;persist();if(o)return jrRun(o);let i=P.b.length,id;do{id=T+'|new'+(i++)}while(P.b.some(b=>b.id===id));
  const nx={id,k:'new',m:12,n:wNPer(),d:0,done:0,used:0,more:1,x:1,vx:1},N=P.b.filter(x=>x.k==='new'&&!x.bo);P.b.splice(N.length?P.b.indexOf(N[N.length-1])+1:0,0,nx);P.t=amNow();amSave();jrRun(nx)}
/* a tap on the finished words step: more words, or what she answered */
function jrNewSheet(P){const N=P.b.filter(x=>x.k==='new'&&!x.bo&&x.done);
  amSheet('מילים',`<div class="jh-sheetb">${wQueueCount()>0?'<button class="btn" id="nsMore">➕ ללמוד עוד מילים</button>':''}${N.map((x,i)=>`<button class="btn secondary" data-nsv="${esc(x.id)}">👀 מה שעניתי${N.length>1?' · קבוצה '+(i+1):''}</button>`).join('')}</div>`);
  const d=$('amSheet'),m=$('nsMore');if(m)m.onclick=()=>{d.remove();try{jrMoreWords()}catch(err){drawFail(err)}};d.querySelectorAll('[data-nsv]').forEach(b=>b.onclick=()=>{d.remove();try{jvOpen(jrBlock(b.dataset.nsv))}catch(err){drawFail(err)}})}
function amHub(){if(!AMD)return amLoading();amWarmUp();wKnownDaily();
  const T=dayKey(),ck=jrCurKey(),goal=jrGoal(T),mins=jrMin(T),gap=jrGap();
  const r=34,c=2*Math.PI*r,f=Math.min(1,mins/goal);
  let P=ck?AMS.jp[ck]:jrPlan(T),nb=ck?jrCur(P):null;
  /* plan finished but the day's minutes are not: add practice until the goal (questions, or reviews when none are left) */
  let bn=P?jrBonus(P):null,fill=0;
  if(!nb&&mins<goal&&ck===T&&wQueueCount()>0){const TP=jrPlan(T);const id=T+'|x'+TP.b.length;TP.b.push({id,k:'new',m:goal-mins,n:wNPer(),d:0,done:0,used:0,x:1,more:1});TP.t=amNow();amSave();P=TP;nb=jrCur(TP)}
  if(!nb&&mins<goal&&ck===T&&bn){nb=bn;fill=1}
  if(!nb&&mins<goal&&ck===T){const TP=jrPlan(T),left=goal-mins,nx=amNextSet();const id=T+'|x'+TP.b.length;
    TP.b.push(nx?{id,k:'q',m:left,n:Math.max(5,Math.min(40,Math.ceil(left/2))),d:0,done:0,used:0,x:1}:{id,k:'meth',m:left,n:1,d:0,done:0,used:0,x:1});TP.t=amNow();amSave();P=TP;nb=jrCur(TP)}
  const lbl=ck===T?'התוכנית של היום':ck&&ck<T?'התוכנית של '+fmtD(ck,{weekday:'long',day:'numeric',month:'numeric'}):ck?'התוכנית של '+(kDiff(T,ck)===1?'מחר':fmtD(ck,{weekday:'long',day:'numeric',month:'numeric'})):'התוכנית של היום';
  const {c:cc,endK}=schPlan();
  const SH={q_wf:'יצירה',q_gc:'דקדוק',q_lc:'שמיעה',q_lq:'הרצאה',q_wr:'כתיבה',q_sc:'השלמה',q_rs:'ניסוח',q_rc:'קריאה',rev:'חזרה',new:'מילים',q:'שאלות',sim:'סימולציה',meth:'שיטה',rev2:'בדיקת היום',brk:'הפסקה'};
  const stS=x=>x.skip?'כבוי':x.done?'בוצע':x.k==='new'||x.k==='q'||x.k==='sim'?`${x.d||0}/${x.n}`:x.k==='rev'||x.k==='rev2'?`${wDueR(x.k,x.k==='rev2'?30*6e4:0).length} מילים`:x.m+' דק׳';
  const G=jrGapInfo(),gp=G.days||G.miss>0;
  app.innerHTML=`<div class="screen am-scr jh jhub">
    <div class="nav"><span class="ds-brand">${DSCAP}<b>אמירנט<small dir="ltr">AmirNet</small></b></span><span class="nav-ic">${RELOADBTN}<button class="home-btn jh-q" id="jhHelp" aria-label="הסבר">?</button></span></div>
    <header class="jh-head"><h1>${ck===T||!ck?'המסע של היום':lbl.replace('התוכנית','המסע')}</h1><p>הכנה לאמירנט, צעד אחר צעד</p></header>
    <section class="jh-hero">
      <svg class="am-ring jh-ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="bg"/><circle cx="40" cy="40" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-f)}"/><text x="40" y="40" text-anchor="middle" style="font-size:17px;font-weight:800">${mins}</text><text x="40" y="54" text-anchor="middle" style="font-size:9px;font-weight:600">מתוך ${goal} דק׳</text></svg>
      ${ck&&ck<T?'<p class="jh-k">יום שפספסת</p>':''}
      <h2>${nb?JBx(nb)[0]+' '+JBx(nb)[1]:bn?(goal>=60?'השעה הושלמה 🎉':'חצי השעה הושלמה 🎉'):ck===T?'סיימת את היום 🎉':'היום הזה הושלם ✓'}</h2>
      <p class="jh-d">${nb?(nb.x&&nb.k==='new'&&mins>=goal?'המילים הנוספות שבחרת ללמוד · אחריהן – החזרות':nb.x&&nb.k==='new'?`עוד קבוצת מילים עד היעד · עוד ${Math.max(0,goal-mins)} דק׳`:nb.x||fill?`תרגול עד היעד · עוד ${Math.max(0,goal-mins)} דק׳`:jrWhat(nb)):bn?`למדת ${mins} דקות ✓ · מכאן הכול בונוס: ${JBx(bn)[0]} ${JBx(bn)[1]}`:`למדת היום ${mins} דקות${mins<goal?` · היעד ${goal}`:' ✓'}`}</p>${ck===T&&jrExtraTxt(T)?`<p class="jh-d" style="font-size:.8rem">⏱ זמן נוסף היום: ${jrExtraTxt(T)}</p>`:''}
      ${nb?`<button class="btn jh-go" id="jrGo">▶ ${jrOpen(nb)||nb.d||nb.used?'להמשיך':'להתחיל'}${ptBtn(ck)}</button>`:bn?`<button class="btn jh-go" id="jrBo">▶ בונוס</button>${ck===T||ck>T?'<button class="link jh-l" id="jrNext">לתוכנית של מחר</button>':''}`:ck===T||ck>T?`<button class="btn jh-go" id="jrNext">▶ לתוכנית של מחר</button>`:''}
      ${ck===T&&!P.b.some(x=>x.k==='new'&&!x.done&&!x.bo)&&wQueueCount()>0?'<button class="link jh-l" id="jrMoreW">➕ ללמוד עוד מילים</button>':''}
      ${nb&&nb.x?'<button class="link jh-l" id="jrNext">לעבור לתוכנית של מחר בכל זאת</button>':''}${ck!==T?`<button class="link jh-l" id="jrToday">← חזרה למסע של היום</button>`:''}
    </section>
    ${ck?ptHub(ck):''}
    <div class="jh-steps" style="--bn:${Math.min(5,Math.max(3,P.b.filter(x=>x.bo).length))}">${jrRows(P,nb).map(x=>`<button class="jh-st row${x.skip?' skip':x.done?' done':x.on?' on':''}" data-jstep="${esc(x.id)}"><span class="i" data-e="${JBx(x)[0].replace(/\uFE0F/g,'')}">${x.done?'✓':JBx(x)[0]}</span><span class="n">${x.x&&x.k!=='new'?'עד היעד':(x.qt&&SH['q_'+x.qt]||SH[x.k])||JBx(x)[1]}</span><span class="s">${stS(x)}</span>${x.m?`<span class="m">⏱ ${Math.round((x.used||0)/6e4)}/${x.m} דק׳</span>`:''}${(()=>{const R=revOver(x);return R&&R.over?`<span class="ov">+${R.over} דק׳</span>`:''})()}</button>`).join('')}${P.b.some(x=>x.bo)?`<p class="jh-bo">⭐ בונוס · לא חובה</p>`+P.b.filter(x=>x.bo).map(x=>`<button class="jh-st${x.skip?' skip':x.done?' done':x===nb?' on':''}" data-jstep="${esc(x.id)}"><span class="i" data-e="${JBx(x)[0].replace(/\uFE0F/g,'')}">${x.done?'✓':JBx(x)[0]}</span><span class="n">${x.more?'עוד מילים':x.x?'עד היעד':(x.qt&&SH['q_'+x.qt]||SH[x.k])||JBx(x)[1]}</span><span class="s">${stS(x)}</span>${x.m?`<span class="m">⏱ ${Math.round((x.used||0)/6e4)}/${x.m} דק׳</span>`:''}</button>`).join(''):''}</div>
    <div class="jh-foot">
      <button data-go="amp"><span class="i">📊</span>התקדמות</button>
      <button data-go="amgap" class="${gp?'warn':''}"><span class="i">${gp?'⏳':'✓'}</span>${gp?'פערים':'אין פערים'}</button>
      <button data-go="amrp"><span class="i">📖</span>קטע קריאה</button>
      <button id="fpOpen"><span class="i">🧰</span>תרגול חופשי</button>
    </div>
  </div>`;
  const hb=$('jhHelp');if(hb)hb.onclick=()=>amSheet('המסע של היום','<p>👀 אפשר ללחוץ גם על משבצת שכבר סיימת ✓ – רואים את כל השאלות שענית בה ועוברים ביניהן.</p>'+(AMHELP.daily?AMHELP.daily[3]:'')+[...new Set(P.b.map(x=>JBx(x)))].filter(Boolean).map(j=>`<h4>${j[0]} ${j[1]}</h4><p>${j[3]}</p>`).join(''));
  const fo=$('fpOpen');if(fo)fo.onclick=()=>amSheet('תרגול חופשי','<p class="hint">לא חלק מהמסע – לתרגל מה שבא לך.</p><div class="jh-sheetb"><button class="btn secondary" data-sgo="amqh">✏️ שאלות</button><button class="btn secondary" data-sgo="amwp">🧬 תחיליות וסופיות</button></div>');
  amBindNav();
  const g=$('jrGo');if(g)g.onclick=()=>{try{jrRun(nb)}catch(err){drawFail(err)}};const gb=$('jrBo');if(gb)gb.onclick=()=>{try{jrRun(bn)}catch(err){drawFail(err)}};
  app.querySelectorAll('[data-jstep]').forEach(li=>li.onclick=()=>{const x=jrBlock(li.dataset.jstep);if(!x)return;try{x.done?(x.k==='new'&&!x.bo&&ck===T?jrNewSheet(P):jvOpen(x)):jrRun(x)}catch(err){drawFail(err)}});
  const nx=$('jrNext');if(nx)nx.onclick=()=>{let k=kAdd(ck>T?ck:T,1);while(AMS.jp&&AMS.jp[k]&&jrDone(AMS.jp[k]))k=kAdd(k,1);jrPlan(k);S.jday=k;persist();draw()};
  const mw=$('jrMoreW');if(mw)mw.onclick=()=>{try{jrMoreWords()}catch(err){drawFail(err)}};
  const td=$('jrToday');if(td)td.onclick=()=>{S.jday=null;persist();draw()};
  app.querySelectorAll('[data-go]').forEach(b=>{if(b.id==='bk')return;b.onclick=()=>go({screen:b.dataset.go,mfrom:'am'})})}
/* ================= 📖 daily reading passage (Dec 8, her request) =================
   One growing story with every word she started learning (round 1 done, st ≥ 1); every other word easy. Each time words were added to learning
   a new paragraph is written (Gemini) with the words not in it yet – kept in AMS.rp = {p:[{en,he,ws:[keys],t}],t} (synced). Words are tappable
   (meaning / learn), the learning words are highlighted, each paragraph has 🔊 and "תרגום לעברית", and each word can go back to learning. */
/* Dec 20 (her request – one short passage, not a growing story): the passage holds the 8 words she worked on most recently that aren't learned yet;
   a new passage replaces the old one only when she asks for it (or when there is none / an old multi-paragraph story) */
const RPN=8,wLastT=w=>Math.max(+(w.t||0),...((w.log||[]).map(r=>+r[0]||0)),+(w.add||0));
const rpWords=()=>Object.entries(AMS.w||{}).filter(([k,w])=>w&&w.e&&(w.st||0)>=1&&(w.st||0)<WMAST&&!/\s/.test(String(w.e).trim())).sort((a,b)=>wLastT(b[1])-wLastT(a[1])).slice(0,RPN).map(([k,w])=>({k,e:w.e,h:w.h}));
const rpIn=()=>new Set(((AMS.rp&&AMS.rp.p)||[]).flatMap(p=>p.ws||[]));
const rpMissing=()=>{const S0=rpIn();return rpWords().filter(x=>!S0.has(x.k))};
let RPP=0,RPERR='';
const rpNeed=()=>{const P=(AMS.rp&&AMS.rp.p)||[];return P.length!==1};
async function rpUpdate(fg,force){if(RPP||!GKEY())return;if(!force&&!rpNeed())return;const all=rpWords();if(!all.length)return;RPP=1;RPERR='';if(fg&&S.screen==='amrp')amRedrawKeep();
  try{{const ch=all;
      const pr=`Write ONE short reading passage (60–100 words, one paragraph) – a simple, pleasant everyday story – for a Hebrew-speaking learner of English.
It must use EVERY one of these words, each in exactly the given meaning (a form like -s / -ed / -ing is fine): ${ch.map(x=>`"${x.e}" = ${x.h}`).join('; ')}.
Every OTHER word must be very easy (CEFR A1–A2), short sentences, natural English. Use the words in natural collocations a native speaker would really say.
Then translate the paragraph into natural, correct Israeli Hebrew.
JSON: {"en":"the paragraph","he":"its Hebrew translation"}
${AIHE}`;
      const r=await Promise.race([aiRun('','',null,{prompt:pr,temp:.7,max:1500,bg:!fg}),new Promise(z=>setTimeout(()=>z(null),45000))]);
      const en=r&&r.j&&String(r.j.en||'').trim(),he=r&&r.j&&String(r.j.he||'').trim();
      const ws=en?ch.filter(x=>wHas(en,{e:x.e})).map(x=>x.k):[];if(!en||!ws.length)RPERR='לא הצלחתי לכתוב את הקטע עכשיו – נסי שוב בעוד רגע';
      else{AMS.rp={p:[{en,he,ws,t:amNow()}],t:amNow()};RPTR[0]=false;amSave();if(S.screen==='amrp')amRedrawKeep()}}}
  catch(e){RPERR='לא הצלחתי לכתוב את הקטע עכשיו – נסי שוב בעוד רגע'}
  RPP=0;if(S.screen==='amrp')amRedrawKeep()}
const RPTR={};
function rpHtml(p){const ks=new Set();(p.ws||[]).forEach(k=>{const w=AMS.w[k];if(w)wForms(String(w.e).toLowerCase()).forEach(f=>ks.add(f))});
  return tapEn(p.en).replace(/<span class="tw( db)?" data-tw="([^"]+)">/g,(m,db,x)=>ks.has(x.toLowerCase())?`<span class="tw rpw${db||''}" data-tw="${x}">`:m)}
function amReadPass(){if(!AMD)return amLoading();const P0=(AMS.rp&&AMS.rp.p)||[],P=P0.length===1?P0:[],miss=rpMissing(),all=rpWords(),inS=rpIn();
  if(rpNeed()&&all.length&&!RPP&&!RPERR&&GKEY())setTimeout(()=>rpUpdate(1),0);
  const wl=all.filter(x=>inS.has(x.k));
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','המסע')}
    <div class="am-title"><div><h2>📖 קטע הקריאה שלך</h2><p>${wl.length} מילים מהלמידה בתוך הקטע</p></div></div>
    <p class="xhelp">קטע קצר אחד עם ${RPN} המילים שעבדת עליהן לאחרונה (מודגשות); שאר המילים קלות. "✨ קטע חדש" כותב קטע אחר במקומו, עם המילים של עכשיו. לחיצה על מילה – הפירוש שלה (ואפשר להוסיף אותה ללמידה). 🔊 משמיע את הפסקה, ו"תרגום לעברית" מראה את התרגום שלה.</p>
    ${!P.length&&!RPP&&!all.length?'<div class="am-box"><p class="center" style="margin:0">עוד אין מילים שהתחלת ללמוד. אחרי הסבב הראשון של המילים החדשות – הקטע ייכתב כאן.</p></div>':''}
    ${P.map((p,i)=>`<div class="am-card"><div class="ctx am-trs am-rp" dir="ltr">${SAYB(p.en,'sm inl')}${rpHtml(p)}</div>
      <div class="center"><button class="trbtn" data-rptr="${i}">${RPTR[i]?'הסתרת התרגום':'תרגום לעברית'}</button><span class="trans" ${RPTR[i]?'':'hidden'}>${esc(p.he||'')}</span></div></div>`).join('')}
    ${RPP?`<p class="hint center">⏳ כותבת קטע קריאה…</p>`:P.length&&GKEY()?`<button class="btn secondary" id="rpNew">✨ קטע חדש${miss.length?` – עם ${miss.length} מילים חדשות`:''}</button>${RPERR?`<p class="hint center">${esc(RPERR)}</p>`:''}`:RPERR?`<p class="hint center">${esc(RPERR)}</p><button class="btn secondary" id="rpRetry">🔄 לנסות שוב</button>`:miss.length&&!GKEY()?'<p class="hint center">כדי להוסיף מילים לקטע צריך את הבדיקה החכמה (Gemini).</p>':''}
    ${wl.length?`<div class="am-box"><h4>המילים בקטע</h4>${wl.map(x=>{const w=AMS.w[x.k],c=(String(x.k).startsWith('c:')&&W[String(x.k).slice(2)])||(w&&wCard(w));/* Dec 20 (her question – why only some words had the button): words saved by an older version have no card key – their card is found by wCard; a word still in its learning rounds says so instead of a button */
      const lrn=w&&lrOf(w)<5;return `<div class="am-wl"><b dir="ltr">${esc(x.e)}</b> · <span>${esc(x.h||'')}</span>${lrn?'<span class="hint" style="margin:0"> · 📖 בלמידה עכשיו</span>':c?`<button class="am-sb" data-rpback="${esc(c.id)}">↩ להחזיר ללמידה</button>`:''}</div>`}).join('')}</div>`:''}
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-rptr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rptr;RPTR[i]=!RPTR[i];const sp=b.nextElementSibling;b.textContent=RPTR[i]?'הסתרת התרגום':'תרגום לעברית';if(sp)sp.hidden=!RPTR[i]});
  app.querySelectorAll('[data-rpback]').forEach(b=>b.onclick=()=>{const c=W[b.dataset.rpback];if(!c)return;amKnowMean(c,false);amToast('✓ המילה חזרה ללמידה – היא תילמד שוב בקבוצת המילים החדשות הבאה');amRedrawKeep()});
  const rr=$('rpRetry');if(rr)rr.onclick=()=>{RPERR='';rpUpdate(1,1)};const rn=$('rpNew');if(rn)rn.onclick=()=>{RPERR='';rpUpdate(1,1)}}
/* the intro page of a block: why now, what happens, then start */
function amBlock(){if(!AMD)return amLoading();const x=jrBlock(S.jb);if(!x)return go({screen:'am'});const [i,t,sub,why,fx]=JBx(x);
  let body='';
  if(x.k==='meth'){const keys=Object.keys(AMM),mk=keys[(dayDate(x.id.split('|')[0]).getDate())%keys.length],ls=Object.values(AMS.ls||{});
    body=`<div class="am-box am-m"><h4>${AMMI[mk]||'📘'} ${AMM[mk][0]}</h4>${AMM[mk][1]}${mk==='pre'?amPxTables():''}</div>${ls.length?`<div class="am-box"><h4>📝 הלקחים שלך</h4>${ls.slice(-12).map(l=>`<p>📌 ${bdiEsc(l.r)}</p>`).join('')}</div>`:''}`}
  if(x.k==='brk')body=`<div class="am-box"><p class="am-big">☕</p><p class="center">10 דקות. הזמן הזה לא נספר.</p></div>`;
  const inPlace=x.k==='meth'||x.k==='brk';
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','המסע')}
    <div class="am-title"><span class="gi">${i}</span><div><h2>${t}</h2><p>${jrWhat(x)} · כ־${x.m} דק׳</p></div></div>
    ${EXB(`<p>${why}</p><ul>${fx.map(f=>`<li>${f}</li>`).join('')}</ul>`,t)}
    ${body}
    <div class="am-cta"><button class="btn" id="jbGo">${inPlace?(x.k==='brk'?'חזרתי ✓':'סיימתי ✓'):'▶ להתחיל'}</button></div>
  </div>`;
  amBindNav();$('jbGo').onclick=()=>{try{if(inPlace){jrFinish(x.id,1);go({screen:'am'})}else jrRun(x)}catch(err){drawFail(err)}}}


/* ================= today's new words – built exactly like a dictionary group =================
   The step keeps its batch in x.ws (workshop keys 'c:<card id>'). Step 1: quiz / cards / car mode on these cards, like any dictionary group
   (✓ = already known → leaves the learning, ✗ = to learn). Step 2: write the word (he→en) and then choose it in a sentence (the r2 round) –
   after that the words are in the spaced path (20 min, 1, 3, 7, 14, 30 days). */
/* words another open new-words step of the same day already holds */
const jnOth=x=>((AMS.jp[String(x.id).split('|')[0]]||{}).b||[]).filter(b=>b&&b.id!==x.id&&b.k==='new'&&!b.done&&Array.isArray(b.ws)).flatMap(b=>b.ws);
function jnBatch(x){if(!x)return [];if(!Array.isArray(x.ws)){const n=Math.max(0,x.n-x.d);
    /* words she already sorted on an earlier day and didn't start come first (Dec 17) */const sw=wSortedWait().slice(0,n);
    jnSet(x,sw.map(k=>AMS.w[k]).concat(n-sw.length>0?jnFirst(wQueue(n*6+60).filter(w=>!sw.includes(wK(w))),n-sw.length):[]));if(sw.length)x.srt=[...new Set([...(x.srt||[]),...sw])]}
  /* Dec 31 (her question): sorted words that still wait always come before words not sorted yet – also when the batch already holds words she started or sorted
     (before, one such word was enough to leave yesterday's sorted words outside and ask her to sort others). Words of another open step of the same day stay there. */
  else if(!x.done&&!(x.sorted&&!x.srt)){const SS=wSortedSet(),un=x.ws.filter(k=>{const w=AMS.w[k],c=jnCard(k);return w&&w.st===0&&c&&!isY(c)&&!SS.has(k)&&!(x.srt||[]).includes(k)});
    if(un.length){const sw=wSortedWait(x.ws.concat(jnOth(x))).slice(0,un.length);
      if(sw.length){const out=new Set(un.slice(un.length-sw.length));x.ws=sw.concat(x.ws.filter(k=>!out.has(k)));x.srt=[...new Set([...(x.srt||[]),...sw])];const q=jsKey(x);if(SESS[q]&&!(typeof Q!=='undefined'&&Q&&Q.key===q&&S.screen==='quiz')){SDEL[q]=Date.now();delete SESS[q];saveSess()}amSave()}}}
  /* words whose learning started but didn't finish (an earlier day, another batch) continue here – never orphaned, never in the reviews */
  if(!x.done){const add=wCarry().filter(k=>!x.ws.includes(k));if(add.length){x.ws=add.concat(x.ws);x.carry=(x.carry||[]).concat(add);amSave()}}
  return x.ws}
/* started learning (rounds 1–4, already translated in round 1) and not finished */
const wCarry=()=>Object.keys(AMS.w).filter(k=>{const w=AMS.w[k];if(!w||w.st<1||w.st>=WMAST||w.lr==null||w.lr<1||w.lr>=5)return false;return true});
function jnSet(x,q,theme){q.forEach(w=>{if(w.fresh)wAdd(w.e,w.h,w.c,w.src,w.k)});x.ws=q.map(w=>wK(w)).filter(k=>AMS.w[k]);if(theme)x.theme=theme;amSave()}
/* part of speech from the Hebrew meaning (verbs come as infinitives) and the English ending */
let WCONN=null,WPOSX=null;/* the part of speech the card's notes state ("שם עצם: …", "פועל: …") wins over the guess */
const wPosX=()=>WPOSX||(WPOSX=(()=>{const o={},M={'שם עצם':'noun','שם תואר':'adj','תואר הפועל':'adv','פועל':'verb','מילת יחס':'func','מילת קישור':'conn','ביטוי':'phrase'};
  for(const c of DW){const u=((EXTRA[c.xid||c.id]||{}).use||'').split('\n')[0],m=/^\s*(שם עצם|שם תואר|תואר הפועל|פועל|מילת יחס|מילת קישור|ביטוי)/.exec(u);if(m)o[c.e.toLowerCase()+'|'+String(c.h[0]||'').trim()]=M[m[1]]}return o})());
function wPos(e,h){e=String(e).toLowerCase();h=String(h||'').trim();if(!WCONN)WCONN=new Set(CONN.flatMap(c=>c[2]));if(WCONN.has(e))return 'conn';{const x=wPosX()[e+'|'+h];if(x)return x}if(/\s/.test(e))return 'phrase';if(STOP.has(e))return 'func';if(/^(לכל|לפי|למען|לגבי|לקראת|לצד|למשל)$/.test(h.split(/[ ,]/)[0]))return 'func';
  if(/^ל[א-ת]{2,}/.test(h)&&!/^(לא|לפי|למרות|לכן|לעומת|ליד|לפני|לאחר)\b/.test(h))return 'verb';if(/^(באופן|בצורה|ב[א-ת]+ות)\b/.test(h)||/ly$/.test(e))return 'adv';
  if(/(ous|ful|ive|able|ible|less|ic|al|ant|ent|ary|ish)$/.test(e))return 'adj';return 'noun'}
/* does a Hebrew translation use the word in THIS card's meaning? (her screenshot: system = שיטה, but the sentence "heating system" = מערכת)
   rejected when the target Hebrew (the marked word, else the whole translation) has a word of another meaning of the word and none of this one */
/* an exam sentence of a word with several meanings: its book translation must hold a word of THIS meaning (3+ letters, not a function word)
   and no word that belongs only to another meaning (Dec 7, her screenshots: last / order showed another meaning) */
const heRaw=h=>String(h||'').replace(/\(.*?\)/g,' ').split(/[^א-ת]+/).filter(t=>t.length>=2);
function pSense(w,he){if(!he)return false;const ok=t=>t.length>=3&&!HESTOP.has(t),mine=heRaw(w.h).filter(ok);if(!mine.length)return false;
  /* meaning words are compared whole (מסדר must not match סדר); the sentence's words also without a prefix letter (במסדר → מסדר) */
  const H=new Set([...heRaw(he),...heToks(he)]),oth=wOtherMeanings(w).flatMap(m=>heRaw(m)).filter(t=>ok(t)&&!mine.includes(t));return mine.some(t=>H.has(t))&&!oth.some(t=>H.has(t))}
/* Dec 16 (her question – "there IS an exam sentence with use, why isn't it shown?"): for a word whose meanings differ in part of speech (use = תועלת noun / להשתמש verb)
   an exam sentence also fits when the word's part of speech in the English sentence is this card's – the book translation says שימוש, which isn't a word of either meaning */
const NDET=new Set('the a an its his her their our my your no any some much little more most every each for of widespread wide excellent indiscriminate practical common frequent full good great main primary proper careful daily'.split(' '));
const VPRE=new Set('to will would can could may might must should shall do does did not they we i you he she it people also often usually never always still just cannot'.split(' '));
function tokPos(t,e){const tok=wTok(t,e);if(!tok)return '';const lo=tok.toLowerCase();if(/(ed|ing)$/.test(lo)&&!/(ed|ing)$/.test(String(e).toLowerCase()))return 'verb';
  const i=String(t).indexOf(tok),pre=((String(t).slice(0,i).match(/([A-Za-z']+)\W*$/)||[])[1]||'').toLowerCase(),nx=((String(t).slice(i+tok.length).match(/^\W*([A-Za-z']+)/)||[])[1]||'').toLowerCase();
  if(VPRE.has(pre))return 'verb';if(NDET.has(pre)||/(al|ive|ful|ous|ent|ant|ic|able|ible|ary)$/.test(pre)&&pre.length>4)return 'noun';if(nx==='of'&&pre&&!VPRE.has(pre))return 'noun';return ''}
/* Jan 1 (her screenshot: "four orders of french fries" for order = מסדר דתי): the part of speech alone can't tell a sense that isn't in the dictionary –
   every exam sentence that passed only by it was read by hand; the wrong ones are in src/badsense.json (AMD.bs: card id → 1 = none fits, or a list of sentences) */
function pPosOk(w,t){const bc=wCard(w),B=bc&&AMD&&AMD.bs&&AMD.bs[bc.id];if(B&&(B===1||B.includes(String(t))))return false;const me=wPos(w.e,w.h);if(me!=='noun'&&me!=='verb')return false;const oth=wOtherMeanings(w).map(h=>wPos(w.e,h));if(!oth.length||oth.includes(me))return false;return tokPos(t,w.e)===me}
function senseOk(w,he,whe){const T=String(whe||he||'');if(!T)return true;const st=t=>t.length>=4?t.slice(0,-1):t,has=t=>T.includes(st(t));
  const mine=[...heToks(w.h)];if(mine.some(has))return true;/* Dec 20: a word with several meanings – Gemini's own Hebrew word for it must be this meaning's word (לשים קונדישנר ≠ להכשיר) */if(whe&&mine.length&&wOtherMeanings(w).length)return false;const oth=wOtherMeanings(w).flatMap(m=>[...heToks(m)]).filter(t=>!mine.includes(t));return !oth.some(has)}
const heToks=h=>new Set(String(h||'').replace(/\(.*?\)/g,' ').split(/[^א-ת]+/).map(t=>t.replace(/^[והבלמש](?=[א-ת]{3})/,'')).filter(t=>t.length>=2));
/* the day's words as one group: the first word in line, then the words most like it (same part of speech, shared meaning words), earlier in line first */
const uniqE=c=>{const s=new Set();return c.filter(w=>{const e=String(w.e).toLowerCase();if(s.has(e))return false;s.add(e);return true})};
/* Dec 23 (her question – "if ethnic is #471, why not all the words before it first?"): the day's words are simply the first in line, in order of frequency.
   The old choice of a similar-meaning group out of the first ~70 (jnGroup / jnGroupAI below) jumped ahead of more common words; kept but not used. */
const jnFirst=(c,n)=>uniqE(c).slice(0,n);
function jnGroup(c,n){c=uniqE(c);if(c.length<=n)return c;const s=c[0],ps=wPos(s.e,s.h),ts=heToks(s.h);
  /* the conditions in order: place in line (frequency in the exam, words from questions, ✗, level) → similar meaning → the same part of speech last (her request) */
  const sc=(w,i)=>[...heToks(w.h)].filter(t=>ts.has(t)).length*4+(wPos(w.e,w.h)===ps?1:0)-i*.02;
  return [s,...c.slice(1).map((w,i)=>[w,sc(w,i)]).sort((a,b)=>b[1]-a[1]).slice(0,n-1).map(a=>a[0])]}
/* with Gemini: it picks the group (similar meaning / topic, same part of speech – words easy to confuse) */
/* how the day's new words are chosen – shown in the new-words "?" sheet and on the path page (her request) */
const JNCOND=`<h4>איך נבחרות המילים</h4><ol><li>רק פירושים מהמילון שסימנת ✗ או שעוד לא סימנת – אף פעם לא ✓. כל פירוש נלמד בנפרד. מילה שהוספת למילון היא כמו כל מילה אחרת.</li><li>קודם מילים שביקשת "⏩ למידה בקרוב".</li><li>אחר כך לפי כמה פעמים המילה מופיעה בשאלות האמירנט (השלמת משפטים, ניסוח מחדש, הבנת הנקרא – כולל התשובות והקטעים): הנפוצות ביותר קודם.</li><li>כשהמספר שווה: מילים שאספת מהשאלות, אחר כך ✗, אחר כך לא סומנו – מהרמות הקלות קודם.</li><li>לוקחים את המילים לפי הסדר הזה בדיוק, בלי לדלג – מילה פחות נפוצה מגיעה רק אחרי כל הנפוצות ממנה.</li></ol><p>בשאלות הבחירה (משפט בעברית / באנגלית) כל 4 האפשרויות הן תמיד מאותו חלק דיבר כמו התשובה – כמו באמירנט.</p>`;
const JNP={};
function jnGroupAI(x){const n=Math.max(0,x.n-x.d),c=uniqE(wQueue(Math.max(n*5,60)));if(c.length<=n){jnSet(x,c);return Promise.resolve()}
  JNP[x.id]=1;const list=c.map((w,i)=>`${i}|${w.e}|${w.h}|${wPos(w.e,w.h)}`).join('\n');
  const prompt=`A Hebrew-speaking student learns English words for the Amirnet exam. From this numbered list (index|English|Hebrew meaning|guessed part of speech; lower index = should be learned sooner), choose exactly ${n} items that form ONE group. Priorities in this order: (1) lower indexes first – the order of the list matters most; (2) meanings as close as possible (one topic / semantic field, near-synonyms or words that are easy to confuse), so that telling them apart is real practice; (3) only then, the same part of speech. Item 0 must be in the group.\n${list}\nJSON: {"ids":[numbers],"theme":"a short Hebrew name for the group (2-4 words)"}\n${AIHE}`;
  const done=r=>{delete JNP[x.id];if(Array.isArray(x.ws))return;const j=r&&r.j,ids=j&&Array.isArray(j.ids)?[...new Set(j.ids.map(Number).filter(i=>i>=0&&i<c.length))]:[];
    let q=ids.map(i=>c[i]);if(!q.includes(c[0]))q.unshift(c[0]);q=q.slice(0,n);if(q.length<n){const more=jnGroup(c.filter(w=>!q.includes(w)),n-q.length+1).filter(w=>!q.includes(w));q=q.concat(more).slice(0,n)}
    jnSet(x,q,j&&typeof j.theme==='string'?j.theme.trim().slice(0,40):'')};
  return Promise.race([aiRun('','',null,{prompt,temp:.3}),new Promise(r=>setTimeout(()=>r(null),20000))]).then(done,()=>done(null))}
const jnCard=k=>{const w=AMS.w[k];if(!w)return null;if(w.src&&String(w.src).startsWith('dict:'))return W[String(w.src).slice(5)]||null;const d=dictFind(w.e);return d?d.cards[0]:null};
const jnCards=x=>jnBatch(x).map(jnCard).filter(Boolean);
/* still to learn: not marked ✓ and not started yet */
const jnLeft=x=>jnBatch(x).filter(k=>{const w=AMS.w[k],c=jnCard(k);return w&&w.st===0&&!(c&&isY(c))});
/* still in the learning rounds (not started, or waiting in round 2–4) */
const jnPend=x=>jnBatch(x).filter(k=>{const w=AMS.w[k],c=jnCard(k);return w&&w.st<WMAST&&!(c&&isY(c)&&!wLearning(w))&&lrOf(w)<5});
/* a word already inside the 4 learning rounds (started, not finished): a ✓ from the round-2 dictionary quiz doesn't take it out */
/* the word finished all 4 learning rounds → its card is marked ✓ ידעתי in the dictionary (only now – not from the round-2 quiz) */
function wLrDoneMark(w){const c=wCard(w);if(c&&!isY(c))setKnow(c.id,'y')}
/* words she finished learning (all 4 rounds, or learned) show ✓ in the dictionary too – also those finished before this was in place (Nov 20, her request). A card she marked ✗ herself is left alone. */
function wLearnedSync(){if(!AMS||!AMS.w)return;let n=0;for(const w of Object.values(AMS.w)){if(!w||!(w.st>=1)||lrOf(w)<5||!String(wK(w)).startsWith('c:'))continue;const c=wCard(w);if(c&&!isY(c)&&!isN(c)){KNOW[c.id]=['y',Date.now()];n++}}if(n){saveKnow()}return n}
/* one-time: cards marked ✓ by the round-2 quiz while their word is still in learning go back to unmarked (they get ✓ when the rounds end) */
function wLrUnmark(){try{if(localStorage.getItem('dictLrFix1'))return;localStorage.setItem('dictLrFix1','1')}catch(e){return}
  Object.values(AMS.w||{}).forEach(w=>{if(!wLearning(w)||w.lr<3)return;const c=wCard(w);if(!c||!isY(c))return;const t=(KNOW[c.id]||[])[1]||0,t0=Math.min(...(w.log||[]).map(l=>l[0]).filter(Boolean),Infinity);if(t>=t0)setKnow(c.id,null)})}
/* one-time (Nov 18, her request – misses no longer go back to round 1): words sent back to round 1 by the old rule return to the round they missed in,
   read from the log: after the last right round-1 answer – a right r2 then a wrong one = round 4, a wrong r2 = round 3, a round-2 quiz miss (dqm) = round 2 */
function wLrBack(){try{if(localStorage.getItem('dictLrFix2'))return;localStorage.setItem('dictLrFix2','1')}catch(e){return}let ch=0;
  Object.values(AMS.w||{}).forEach(w=>{if(!w||w.lr!==1||!(w.st>=1))return;const L=w.log||[];let i=-1;L.forEach((l,j)=>{if(l&&l[1]==='first'&&l[2]>0)i=j});if(i<0)return;
    const r2=L.slice(i+1).filter(l=>l&&l[1]==='r2');let to=0;if(r2.length){const okI=r2.findIndex(l=>l[2]>0);to=okI>=0&&r2.slice(okI+1).some(l=>!(l[2]>0))?4:3}else if(w.dqm)to=2;
    if(to){w.lr=to;w.t=amNow();ch=1}});if(ch)amSave()}
/* review 1 waits until every word of the day's learning finished its 4 rounds (then due at once); unfinished day → tomorrow 05:00 */
function wNextMorning(){const t=amNow(),d=new Date(t-5*3600e3);d.setHours(0,0,0,0);d.setDate(d.getDate()+1);return d.getTime()+5*3600e3}
function wR1Wait(w){w.r1w=1;w.due=wNextMorning();w.t=amNow();wR1Release()}
function wR1Release(){if(!AMS||!AMS.w||wCarry().length)return;let ch=0;const t=amNow();/* no w.t bump: a device with an old copy (still waiting) must not win the sync over reviews done elsewhere */Object.values(AMS.w).forEach(w=>{if(w&&w.r1w){delete w.r1w;if(w.st>=1&&w.st<WMAST&&w.due>t)w.due=t;ch=1}});if(ch)amSave()}
const wLearning=w=>!!w&&w.lr!=null&&w.lr>=1&&w.lr<5&&(w.lr>1||w.st>=1);
const jnKey=x=>'J'+String(x.id).replace(/[^0-9a-z]/gi,'');
/* step 0 before learning (her request): the day's group goes through the dictionary's own quiz first; ✓ ידעתי leaves the learning, only the words she didn't know are learned */
const jsKey=x=>'JS'+String(x.id).replace(/[^0-9a-z]/gi,'')+(x.srn?'_'+x.srn:'');
const jsFresh=x=>jnBatch(x).filter(k=>{const w=AMS.w[k],c=jnCard(k);return w&&w.st===0&&c&&!isY(c)});
/* words still to sort: fresh words not sorted yet (x.srt); a plan sorted by the older version (x.sorted, no x.srt) counts as all sorted */
/* Dec 17 (her report: she sorted 12 words yesterday, didn't start learning, and today was asked to sort them again): sorting is remembered per word –
   a word sorted in any new-words step (its x.srt, or every word of an older step marked x.sorted, or w.srt) is never sorted again */
function wSortedSet(){const S=new Set();for(const P of Object.values(AMS.jp||{}))for(const b of (P&&P.b)||[])if(b&&b.k==='new'&&Array.isArray(b.ws)){(b.srt||(b.sorted?b.ws:[])).forEach(k=>S.add(k))}
  /* Dec 31 (her report – sorted yesterday and it was lost): every mark in the sorting is kept by itself (AMS.so, joined from all devices, never replaced); and a word marked ✗ after it was put in a batch was sorted, also when the step's own list was lost */for(const k in AMS.so||{})S.add(k);
  for(const [k,w] of Object.entries(AMS.w||{})){if(!w)continue;if(w.srt){S.add(k);continue}if(w.st===0&&w.add&&!S.has(k)){const c=jnCard(k),m=c&&KNOW[c.id];if(m&&m[0]==='n'&&m[1]>w.add&&m[1]>Date.now()-30*DAY)S.add(k)}}return S}
function jsMarked(id){if(!AMS)return;AMS.so=AMS.so||{};AMS.so['c:'+id]=amNow();amSave()}
/* sorted words still waiting for learning (not started, not ✓) – they come first in a new batch */
function wSortedWait(ex){const S=wSortedSet();return [...S].filter(k=>{const w=AMS.w[k],c=jnCard(k);return w&&w.st===0&&c&&!isY(c)&&!(ex||[]).includes(k)})}
const jsToSort=x=>{if(x.sorted&&!x.srt)return [];const S=wSortedSet();return jsFresh(x).filter(k=>!(x.srt||[]).includes(k)&&!S.has(k))};
const jsNeed=x=>jsToSort(x).length>0;
/* what can be learned right now: everything still in learning except words that wait for sorting (Dec 31, her question – sorted words don't wait for the others to be sorted) */
const jnReady=x=>{const so=new Set(jsToSort(x));return jnPend(x).filter(k=>!so.has(k))};
function jsStart(x){const key=jsKey(x),m=S.mode;S.mode='read';try{if(SESS[key]&&SESS[key].kind==='quiz')resumeQuiz(key);else{const L=jsToSort(x).map(jnCard).filter(Boolean);if(!L.length){x.sorted=amNow();x.srt=jsFresh(x);amSave();return draw()}startQuiz(shuffle(L),'מיון המילים של היום','amnw',key)}}finally{S.mode=m}}
function jsSorted(x){const ts=jsFresh(x).filter(k=>!(x.srt||[]).includes(k));x.sorted=amNow();x.srt=[...new Set([...(x.srt||[]),...ts])];ts.forEach(k=>{const w=AMS.w[k];if(w)w.srt=amNow()});jnBatch(x).forEach(k=>{const w=AMS.w[k],c=jnCard(k);if(w&&w.st===0&&c&&isY(c)){wLog(w,'known',1,0);wMaster(w);jrCount(x.id)}});
  /* words she knew leave the batch – fill it up with more words to sort until there are enough to learn (Nov 25, her request) */
  let add=0;const need=Math.max(0,(x.n||JNEW)-jsFresh(x).length);
  if(need>0){const oth=jnOth(x),q=wQueue(need*6+20).filter(w=>!x.ws.includes(wK(w))&&!oth.includes(wK(w))),pick=[],es=new Set(x.ws.map(k=>String((AMS.w[k]||{}).e||'').toLowerCase()));
    for(const w of q){if(pick.length>=need)break;const e=String(w.e).toLowerCase();if(es.has(e))continue;es.add(e);pick.push(w)}
    pick.forEach(w=>{if(w.fresh)wAdd(w.e,w.h,w.c,w.src,w.k)});const ks=pick.map(w=>wK(w)).filter(k=>AMS.w[k]&&!x.ws.includes(k));x.ws=x.ws.concat(ks);add=ks.length;if(add)x.srn=(x.srn||0)+1}
  x.added=add;const P=AMS.jp[String(x.id).split('|')[0]];if(P)P.t=amNow();amSave();return add}
/* called by the dictionary quiz when it ends: back to the new-words page, ready to learn the words she didn't know */
function jsQuizDone(){if(!Q||!/^JS/.test(String(Q.key||'')))return false;let x=null;Object.values(AMS.jp||{}).forEach(P=>(P.b||[]).forEach(b=>{if(b.k==='new'&&(jsKey(b)===Q.key||String(Q.key).startsWith(jsKey(Object.assign({},b,{srn:0}))+'_')))x=b}));
  if(!x)return false;jsSorted(x);S.jb=x.id;const n=jsFresh(x).length,add=jsToSort(x).length;go({screen:'amnw'});amToast(add?`✓ ידעת חלק מהמילים – נוספו ${add} מילים חדשות למיון`:n?`✓ המיון הסתיים – ${n} מילים ללמידה`:'✓ ידעת את כל המילים בקבוצה');return true}
/* called by the dictionary quiz after each word of a 'J' session: a word that isn't ✓ gets its step 2 at once (write it, then choose it in a sentence), then back to the quiz */
function jnAfterWord(card,back){try{if(!Q||!/^J/.test(String(Q.key||'').replace(/^[NUY](?=J)/,''))||!card)return false;
  const x=jrBlock(S.jb);if(!x||x.k!=='new'||jnKey(x)!==String(Q.key).replace(/^[NUY](?=J)/,''))return false;
  const k=jnBatch(x).find(k=>{const c=jnCard(k);return c&&c.id===card.id});const w=k&&AMS.w[k];if(!w||w.st!==0)return false;
  if(isY(card)){wLog(w,'known',1,0);wMaster(w);jrCount(x.id);amSave();return false}
  const t=(EXTRA[card.xid||card.id]||{}).tip;if(!w.as&&t)w.as=t;
  WS={mode:'new',one:1,list:[k],i:0,step:'first',skipMeet:1,hint:0,from:back,ok:0,bad:0,jr:x.id};amSave();wSave();go({screen:'amwl'});return true}catch(e){return false}}
function amNewWords(){if(!AMD)return amLoading();wDayJoin();const x=jrBlock(S.jb);if(!x||x.k!=='new'){go({screen:'am'});return}
  const ws=jnCards(x),key=jnKey(x),name='מילים חדשות להיום',left=jnPend(x),cnt=wRoundCounts(jnReady(x).length?jnReady(x):jnBatch(x)),lrnd=jnBatch(x).filter(k=>{const w=AMS.w[k];return w&&w.st>=1&&w.st<WMAST&&lrOf(w)>=5}).length,known=Math.max(0,ws.filter(isY).length-lrnd),open=WS&&WS.jr===x.id&&WS.perWord&&WS.i<WS.list.length;
  const cur=open?AMS.w[WS.list[WS.i]]:null,toS=jsToSort(x).length,rdy=jnReady(x),begun=rdy.some(k=>wLearning(AMS.w[k])),sortNow=toS>0&&!begun,/* the fixed order: sorting first; once words are in the middle of the rounds they are finished first. Either way both buttons are there */sq=SESS[jsKey(x)];
  app.innerHTML=`<div class="screen jh">
    <div class="nav"><button class="back" id="bk">המסע</button><span class="nav-ic">${HOME}<button class="home-btn jh-q" id="jhHelp" aria-label="הסבר">?</button></span></div>
    <section class="jh-hero">
      <p class="jh-k">${x.theme?'קבוצת היום · '+esc(x.theme):'מהמילון שלך'}</p>
      <h2>🌱 ${sortNow?jsToSort(x).length+' מילים למיון':(n=>n===1?'מילה אחת ללמידה':n+' מילים ללמידה')((toS?rdy:left).length)}</h2>
      <p class="jh-d">${(()=>{const L0=toS?rdy:left,cy=L0.filter(k=>(x.carry||[]).includes(k)).length,nw=L0.length-cy,p=[];if(sortNow){const ok=jsFresh(x).length-jsToSort(x).length;if(ok)p.push(ok+' כבר מוכנות ללמידה')}else{if(nw)p.push(nw+' חדשות');if(cy)p.push(cy+' ממשיכות מיום קודם')}if(lrnd)p.push('✓ '+lrnd+' כבר למדת');if(known)p.push(known+' ידעת במיון');if(toS&&!sortNow)p.push('עוד '+toS+' מחכות למיון');return p.join(' · ')||'מילים שסימנת ✗ או שעוד לא סימנת'})()}</p>
      <div class="jh-track">${wTrack(null,{counts:cnt,cur:open?WS.round:(cnt.findIndex(n=>n)+1||1)})}</div>
      ${sortNow?`<p class="jh-d">${(x.srt||[]).length?(known?`<b>מיון של המילים שנוספו:</b> ידעת ${known} מילים במיון, ולכן נוספו ${toS===1?'מילה חדשה אחת':toS+' מילים חדשות'} במקומן – ממיינים רק אותן.`:`נשאר למיין רק את המילים שעוד לא מיינת. אחר כך לומדים את כולן יחד.`):'<b>שלב ראשון · מיון במילון:</b> סמני ✓ ידעתי / ✗ לא ידעתי לכל מילה. ללמידה ייכנסו רק המילים שלא ידעת.'}</p><button class="btn jh-go" id="jsGo">${sq&&sq.kind==='quiz'?`▶ להמשיך במיון · מילה ${Math.min((sq.i||0)+1,(sq.ids||[]).length||1)}/${(sq.ids||[]).length||jsFresh(x).length}`:`▶ למיין ${jsToSort(x).length} מילים במילון`}</button>${rdy.length?`<button class="btn secondary" id="nwGo">${rdy.length===1?'ללמוד עכשיו את המילה שכבר מיינת':`ללמוד עכשיו את ה־${rdy.length} שכבר מיינת`}</button>`:'<button class="link" id="jsSkip" style="align-self:center">לדלג על המיון וללמוד את כולן</button>'}`:left.length?`<button class="btn jh-go" id="nwGo">${open?`▶ להמשיך · סבב ${WS.round||1} · מילה ${WS.i+1} מתוך ${WS.list.length}`:`▶ ללמוד ${jnGrp(x).length===1?'מילה אחת':jnGrp(x).length+' מילים'}`}</button>${toS?`<button class="btn secondary" id="jsGo">${sq&&sq.kind==='quiz'?'להמשיך במיון של המילים הנוספות':'למיין עוד '+toS+' מילים'}</button>`:''}`:`<p class="jh-d">✓ סיימת את כל הסבבים של המילים</p><button class="btn jh-go" id="nwMore">➕ ללמוד קבוצת מילים נוספת</button><button class="link" id="nwDone" style="align-self:center">סיום ← חזרה למסע</button>`}
    </section>
    <div class="jh-foot">
      <button id="carTog" class="${CARON?'on':''}"><span class="i">🚗</span>${CARON?'מצב רכב פועל':'מצב רכב'}</button>
      <button id="list"><span class="i">📋</span>רשימה ✓/✗</button>
      <button id="fc"><span class="i">🃏</span>${cardSess(key)[1]?'המשך כרטיסיות':'כרטיסיות'}</button>
    </div>
    ${cardSess(key)[1]?'<button class="link dh-all" id="fcNew">כרטיסיות מההתחלה</button>':''}
  </div>`;
  $('jhHelp').onclick=()=>amSheet('מילים חדשות להיום',`<p>${ws.length} מילים מהמילון – מילים שסימנת ✗ או שעוד לא סימנת${x.theme?`, בקבוצה אחת: <b>${esc(x.theme)}</b>`:''}.</p><p><b>ממשיכות מיום קודם</b> – מילים שהתחלת ללמוד ביום אחר ולא סיימת את ארבעת הסבבים שלהן. הן ממשיכות מהסבב שבו עצרת (למשל סבב 2), ולכן המספרים מופיעים גם בסבבים האחרים.</p><p>מילים שידעת במיון יוצאות מהלמידה, ובמקומן נוספות מילים חדשות למיון – עד שיש ${x.n||JNEW} מילים חדשות ללמידה.</p>`+JNCOND+'<h4>מיון במילון (לפני הסבבים)</h4><p>מילים שמיינת ולא הספקת ללמוד נשמרות – גם ליום אחר – ואפשר ללמוד אותן מיד, בלי למיין קודם את השאר.</p><p>קודם עוברים על המילים בבוחן של המילון ומסמנים ✓ / ✗. ✓ = כבר יודעת – המילה יוצאת מהלמידה ומסומנת ✓ במילון. ללמידה נכנסות רק המילים שלא ידעת.</p>'+WLRN.map((r,i)=>`<h4>סבב ${i+1} · ${r[0]}</h4><p>${r[1]}</p>`).join('')+'<p><b>הסדר קבוע:</b> מיון ← סבב 1 לכל המילים ← סבב 2 לכל המילים ← סבב 3 ← סבב 4. עוברים לסבב הבא רק כשכל המילים סיימו את הסבב הקודם.</p><p>המספר מתחת לכל סבב = כמה מילים מחכות בו. לחיצה על סבב = ללמוד עכשיו את המילים שמחכות בו.</p><h4>🚗 מצב רכב</h4><p>מקריא את המילים של היום ברצף – להאזנה בנסיעה.</p>');
  $('bk').onclick=()=>go({screen:'am'});
  $('list').onclick=()=>go({screen:'words',filter:'all',wl:'jn'});
  bindSettings();bindQuizPanel(key,ws,name,'amnw');bindCards(key,ws);
  const jg=$('jsGo');if(jg)jg.onclick=()=>jsStart(x);
  const jk=$('jsSkip');if(jk)jk.onclick=()=>{jsSorted(x);draw()};
  const g=$('nwGo');if(g)g.onclick=()=>{if(open)return go({screen:'amwl'});if(!jnReady(x).length)return draw();
    /* words she marked ✓ in the dictionary leave the learning (counted for the step) */
    jnBatch(x).forEach(k=>{const w=AMS.w[k],c=jnCard(k);if(w&&w.st===0&&c&&isY(c)){wLog(w,'known',1,0);wMaster(w);jrCount(x.id)}});
    amSave();const all=jnGrp(x),base={jr:x.id,from:'amnw',t0:amNow(),all,pool:jnBatch(x).slice()};for(let r=1;r<=4;r++)if(wRound(r,all,base))return;draw()};
  app.querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>{const r=+b.dataset.round;if(open&&WS.round===r)return go({screen:'amwl'});const so=new Set(jsToSort(x)),rk=jnBatch(x).filter(k=>wInRound(k,r)&&!so.has(k)),ra=rk;if(!wRound(r,ra,Object.assign({jr:x.id,from:'amnw',t0:amNow(),all:ra,pool:jnBatch(x).slice()},open?{hist:WS.hist,hn:WS.hn,counted:WS.counted}:{}),1))amToast('אין מילים שמחכות בסבב הזה')});
  /* another group of new words, as many times as she likes (her request): a new 'new' step is added to the day's plan right after this one (synced with the plan) */
  const mo=$('nwMore');if(mo)mo.onclick=()=>{jnBatch(x).forEach(k=>{const w=AMS.w[k],c=jnCard(k);if(w&&w.st===0&&c&&isY(c)){wMaster(w);jrCount(x.id)}});jrFinish(x.id,1);
    const day=String(x.id).split('|')[0],P=AMS.jp[day];if(!P)return go({screen:'am'});let i=P.b.length,id;do{id=day+'|new'+(i++)}while(P.b.some(b=>b.id===id));
    const nx={id,k:'new',m:12,n:wNPer(),d:0,done:0,used:0,more:1,x:1,vx:1};P.b.splice(P.b.indexOf(x)+1,0,nx);P.t=amNow();amSave();jrRun(nx)};
  const dn=$('nwDone');if(dn)dn.onclick=()=>{jnBatch(x).forEach(k=>{const w=AMS.w[k],c=jnCard(k);if(w&&w.st===0&&c&&isY(c)){wMaster(w);jrCount(x.id)}});jrFinish(x.id,1);go({screen:'am'})}}


/* ================= ⏳ completing the journey: gaps in time and in steps, every day since the start ================= */
const fmtMin=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?`${h} ש׳${r?' ו־'+r+' דק׳':''}`:`${r} דק׳`};
function jrGapInfo(){const T=dayKey();jrCurKey();let need=0,done=0;const days=[];
  for(let k=AMS.js||T,g=0;k<=T&&g<800;k=kAdd(k,1),g++){const P=jrPlan(k),goal=jrGoal(k),m=jrMin(k),fin=jrDone(P),steps=P.b.filter(x=>x.done&&!x.bo).length;
    if(k<T){need+=goal;done+=Math.min(m,goal)}days.push({k,goal,m,fin,steps,tot:P.b.filter(x=>!x.bo).length,P})}
  const today=days[days.length-1],past=days.filter(d=>d.k<T),miss=need-done;
  return {days:past.filter(d=>!d.fin).length,need,done,miss,list:days.reverse(),today,timeDays:past.filter(d=>d.m<d.goal).length}}
function amGaps(){if(!AMD)return amLoading();const T=dayKey(),G=jrGapInfo(),g=jrGap();
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','המסע של היום')}
    <div class="am-title"><div><h2>⏳ השלמת המסע היומי</h2><p>מתחילת המסע ב־${fmtD(AMS.js||T,{day:'numeric',month:'numeric'})} · ${G.list.length} ימים</p></div></div>
    <section class="am-hero2"><p class="hr-k">איפה את עומדת בזמן</p>
      <h2>${G.miss>0?`חסרות ${fmtMin(G.miss)}`:'את בזמן ✓'}</h2>
      <p class="hr-d">${G.need?`עד אתמול היית צריכה ללמוד ${fmtMin(G.need)} · למדת ${fmtMin(G.done)}`:'זה היום הראשון של המסע'}${G.today?` · היום: ${G.today.m} מתוך ${G.today.goal} דק׳`:''}</p>
      <span class="am-mini big"><i style="width:${Math.min(100,Math.round(G.done/Math.max(1,G.need)*100))}%"></i></span></section>
    <div class="am-box"><h4>מה חסר בשלבים</h4>
      ${G.days?`<p>${G.days} ${G.days===1?'יום':'ימים'} שלא הושלמו${g.words||g.q?': '+[g.words?g.words+' מילים חדשות':'',g.q?g.q+' שאלות':''].filter(Boolean).join(' · '):''}.</p><p class="hint" style="margin:0">ימים שפספסת לא נכנסים למסע של היום. לוחצים על יום ברשימה, משלימים אותו, וחוזרים למסע של היום – הפער קטן.</p>`:'<p style="margin:0">✓ כל הימים עד היום הושלמו.</p>'}
      ${G.timeDays?`<p class="hint" style="margin:0">ב־${G.timeDays} ${G.timeDays===1?'יום':'ימים'} לא הגעת ליעד הזמן. דקות שלא נלמדו ביום שלהן נשארות בפער הזמן – הוא נסגר כשלומדים יותר מהיעד בימים הבאים.</p>`:''}
    </div>
    <div class="am-box"><h4>יום אחרי יום</h4><p class="hint" style="margin:0">יעד של שעה כל יום (עד 30.11 – חצי שעה; כל השאר בונוס). לחיצה על יום שלא הושלם פותחת את התוכנית שלו.</p>
      ${G.list.map(d=>`<button class="am-dayb ${d.fin&&d.m>=d.goal?'ok':d.k<T?'bad':''}" ${!d.fin?`data-jday="${d.k}"`:''}><span class="dn">${d.k===T?'היום':fmtD(d.k,{weekday:'short',day:'numeric',month:'numeric'})}</span>
        <span class="am-mini"><i style="width:${Math.min(100,d.m/d.goal*100)}%"></i></span><b>${d.m}/${d.goal}</b>
        <small>${d.fin?'✓ כל השלבים':`שלבים ${d.steps}/${d.tot}`} · ${d.m>=d.goal?'✓ הזמן הושלם':d.k<T?'✗ הזמן לא הושלם':'בתהליך'}${!d.fin&&d.k<T?' · להשלמה ←':''}${jrExtraTxt(d.k)?'<br>⏱ זמן נוסף: '+jrExtraTxt(d.k):''}</small></button>`).join('')}
    </div>
  </div>`;
  amBindNav();app.querySelectorAll('[data-jday]').forEach(b=>b.onclick=()=>{const k=b.dataset.jday;S.jday=k===T?null:k;persist();go({screen:'am'})})}

/* ================= 📅 schedule: when will all the dictionary meanings be learned =================
   left = meanings still to start (her added words + ✗ cards + unmarked cards; ✓ cards – also ones she marks in the dictionary – count as known).
   Plan days give wNPer(day) new meanings (13 / 16); behind = the plan days she still owes are added on. A meaning is "learned" ~WLEARN days after it starts. */
const WLEARN=Math.round(WINT.slice(2).reduce((a,x)=>a+x,0)/DAY);/* from the reviews' own intervals: 18 days with the 4 reviews (55 with the archived 6) */
function schCounts(){const all=DW.length,y=DW.filter(isY).length,n=DW.filter(isN).length,W=Object.values(AMS.w);
  const inW=W.filter(w=>w.st>=1&&w.st<WMAST).length,done=W.filter(w=>w.st>=WMAST).length;return {all,y,n,u:all-y-n,left:wQueueCount(),inW,done}}
function schSim(left){/* plan days from today (missed days simply leave more words for the days ahead) */
  const T=dayKey(),ck=T,days=[];let r=left,k=ck,i=0;const cur=AMS.jp&&AMS.jp[ck],nb=cur&&cur.b.find(x=>x.k==='new');
  const shift=ck<T?kDiff(ck,T):0;
  while(r>0&&i<2000){const cap=i===0&&nb?Math.max(0,nb.n-nb.d):wNPer(k);const x=Math.min(r,cap);r-=x;days.push({k:kAdd(k,shift),pk:k,x,r});k=kAdd(k,1);i++}
  return days}
function schPlan(){const c=schCounts(),d=schSim(c.left),endK=d.length?d[d.length-1].k:dayKey();
  if(!AMS.sch&&c.left){AMS.sch={t:amNow(),k:dayKey(),left:c.left,end:endK};amSave()}return {c,d,endK}}
const fmtD=(k,o)=>dayDate(k).toLocaleDateString('he-IL',o||{day:'numeric',month:'long',year:'numeric'});
/* the schedule part of the progress page */
function schHtml(){const {c,d,endK}=schPlan(),learnK=kAdd(endK,WLEARN),gap=jrGap(),wk=Math.ceil(d.length/7);
  const M={};let acc=0;d.forEach(x=>{const m=x.k.slice(0,7);acc+=x.x;M[m]={m,n:(M[m]?M[m].n:0)+x.x,acc}});
  const base=AMS.sch,known=c.y,pc=Math.round(known/c.all*100);
  let markY=0;if(base)DW.forEach(w=>{const k=KNOW[w.id];if(k&&k[0]==='y'&&k[1]>=base.t&&!AMS.w['c:'+w.id])markY++});
  return `<section class="am-hero2"><p class="hr-k">${c.left?'המילה האחרונה תתחיל ב־':'כל המילים התחילו 🎉'}</p><h2>${c.left?fmtD(endK):'סיימת!'}</h2>
      <p class="hr-d">${c.left?`עוד ${c.left} פירושים · כ־${wk} שבועות · הכל נלמד עד הסוף (אחרי החזרה האחרונה) בערך ב־${fmtD(learnK)}`:''}</p>
      <div><span class="am-mini big"><i style="width:${pc}%"></i></span><p class="hr-d">יודעת ${known.toLocaleString()} מתוך ${c.all.toLocaleString()} פירושים (${pc}%)</p></div></section>
    ${progWordsHtml()}${progQHtml()}
    
    <details class="am-box"><summary style="font-weight:800;cursor:pointer">מאיפה המספר הזה</summary>
      <div class="am-stat3"><div><b>${c.all}</b><small>פירושים במילון</small></div><div><b>${c.y}</b><small>✓ יודעת</small></div><div><b>${c.left}</b><small>לפנייך</small></div></div>
      <p>${c.n} סימנת ✗ · ${c.u} עוד לא סימנת · ${c.inW} בלמידה עכשיו · ${c.done} נלמדו כאן.</p>
      ${markY?`<p>✓ מאז תחילת התוכנית סימנת במילון ${markY} מילים שאת יודעת – זה קירב את הסיום בכ־${Math.round(markY/97*7)} ימים.</p>`:''}
      ${base?`<p class="hint" style="margin:0">התוכנית המקורית (${fmtD(base.k,{day:'numeric',month:'numeric'})}): סיום ב־${fmtD(base.end)}</p>`:''}</details>
    ${c.u?`<div class="xhelp"><h4>💡 איך לסיים מהר יותר</h4><p><b>${c.u} מילים עוד לא סומנו.</b> חלק מהן את בטח כבר יודעת. מבחן מהיר במילון על "לא סומנו" – כל ✓ מוריד מילה מהרשימה ומקרב את התאריך.</p></div>`:''}
    <details class="am-box" open><summary style="font-weight:800;cursor:pointer">📆 חודש אחרי חודש – היעד ומה שעשית</summary><p class="hint" style="margin:0">בכל חודש: מה היה היעד (לפי המסע היומי) ומה עשית בפועל. חודשים שעוד לא הגיעו מופיעים כתכנון.</p><div class="am-mon2">${progMonths()}</div></details>
    ${AMS.na===0?`<div class="am-box bad"><p>בחרת ידנית ${AMS.n||8} מילים ביום, ולכן התאריך מחושב לפי זה. <button class="am-pill" id="schAuto">לחזור לאוטומטי</button></p></div>`:''}`}
function amSchedule(){return go({screen:'amp'})}
/* ================= hub ================= */
function amPlan(){const due=wDue().length,newLeft=Math.max(0,wNPer()-wNewToday()),mist=Object.keys(AMD.q).filter(amMistDue).length;
  const next=amNextSet();return {due,newLeft,mist,next}}
function amExamIds(u,b){return ['sc','rs','rc'].flatMap(t=>{const x=AMD.s.find(s=>s.t===t&&s.u===u&&(b?!!s.b:amCourse(s)));return x?x.ids:[]})}
function amNextSet(){/* the first unit (alternating types in book order) that is not finished */
  const order=[];for(let u=1;u<=20;u++)['sc','rs','rc'].forEach(t=>order.push(AMD.s.find(s=>amCourse(s)&&s.t===t&&s.u===u)));
  return order.find(s=>s&&amSetStat(s).done<s.ids.length)||null}
function amSteps(){const P=amPlan();return [
  {k:'rev',i:'🔁',t:'חזרה פעילה',on:P.due>0,d:P.due?P.due+' מילים מחכות':'אין עכשיו'},
  {k:'new',i:'🌱',t:'מילים חדשות',on:P.newLeft>0,d:P.newLeft?'עוד '+P.newLeft+' היום':'סיימת להיום'},
  {k:'next',i:'✏️',t:'תרגול שאלות',on:!!P.next&&!amDidQToday(),d:P.next?AMTN[P.next.t]+' · יח׳ '+P.next.u:'הכול נפתר'}]}
/* practised questions today (the questions step counts as done after 8 questions today) */
function amDidQToday(){const k=dayKey();let n=0;for(const id in AMS.a){const h=AMS.a[id].h||[];for(const r of h)if(dayKey(r[3])===k)n++}return n>=8}
function amRunStep(k){const P=amPlan();if(k==='rev')wStart('rev');else if(k==='new')wStart('new');else if(k==='mist')amStartMist();else if(k==='next'&&P.next)amStart(P.next.ids,AMTN[P.next.t]+' · יחידה '+P.next.u,'learn','am',P.next.t)}
function amRing(done,n){const r=30,c=2*Math.PI*r,f=n?done/n:0;return `<svg class="am-ring" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" class="bg"/><circle cx="38" cy="38" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-f)}"/><text x="38" y="44" text-anchor="middle">${done}/${n}</text></svg>`}
function amHubOld(){if(!AMD)return amLoading();
  const st=amSteps(),done=st.filter(x=>!x.on).length,next=st.find(x=>x.on);
  const allW=Object.values(AMS.w),mistAll=Object.keys(AMD.q).filter(amIsMist).length,due=wDue().length;
  const gate=(cls,i,t,d,go,badge,ex)=>`<button class="am-gate ${cls}" data-go="${go}"><span class="gi">${i}</span><b>${t}</b><small>${d}</small>${ex||''}${badge?`<span class="gb">${badge}</span>`:''}</button>`;
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','המסע')}
    ${AQ&&AQ.ids&&AQ.i<AQ.ids.length&&!AQ.fin?`<button class="am-resume" id="amRes"><span>⏸</span><span class="grow"><b>להמשיך מאיפה שעצרת</b><small>${esc(AQ.name)} · שאלה ${AQ.i+1}/${AQ.ids.length}</small></span></button>`:''}
    <section class="am-hero2">
      <div class="hr-top">${amRing(done,st.length)}<div><p class="hr-k">הסבב של היום</p><h2>${next?'הצעד הבא: '+next.t:'סיימת את הסבב 🎉'}</h2><p class="hr-d">${next?next.d:'אפשר לתרגל עוד – או לנוח'}</p></div></div>
      ${next?`<button class="am-go" id="amNextStep">▶ להמשיך${AMEX?` <small style="font-weight:600;font-size:.82rem">(${next.t})</small>`:''}</button>`:''}
      <div class="hr-steps">${st.map((x,j)=>`<button class="hr-s${x.on?'':' done'}" data-step="${x.k}"><span>${x.on?x.i:'✓'}</span>${x.t}</button>`).join('')}</div>
    </section>

    <div class="am-gates">
      ${gate('g-q','✏️','שאלות','תרגול לפי השיטה','amqh','',EX('כל שאלות המבחן מהספרים, שאלה אחרי שאלה לפי השיטה.','בחירת סוג: השלמת משפטים, ניסוח מחדש, הבנת הנקרא, סימולציה, יסודות'))}
      ${gate('g-w','🧠','מילים','ללמוד ולזכור',  'amw',due?due+' לחזרה':'',EX('כל הלמידה של המילים: חזרות, מילים חדשות וניהול המילים שלך.','חזרה פעילה, מילים חדשות, המילים שלי, ניחוש מהקשר, מקראה'))}
      ${gate('g-p','📊','ההתקדמות שלי','מה כבר עשית','amp','',EX('אחוזי הצלחה, זמנים, מילים לפי חזרה וחזרות לשבוע הקרוב.'))}
      ${gate('g-s','🧭','שיטות','איך פותרים','amm','',EX('השיטות מהספרים – איך פותרים כל סוג שאלה.','רשימת נושאים, כל נושא בעמוד משלו'))}
    </div>
    
    ${EXB('📖 <b>כל ההסברים</b> – כל הפונקציות ותהליך הלמידה בעמוד אחד. · למעלה: <b>i</b> = הסבר על המסך הזה, <b>💬</b> = הצגה / הסתרה של ההסברים האלה.')}
  </div>`;
  amBindNav();const rs=$('amRes');if(rs)rs.onclick=amResume;
  const ns=$('amNextStep');if(ns)ns.onclick=()=>amRunStep(next.k);
  app.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>amRunStep(b.dataset.step));
  app.querySelectorAll('[data-go]').forEach(b=>{if(b.id==='bk')return;b.onclick=()=>go({screen:b.dataset.go,mfrom:'am'})})}
/* the practice hub: the question types, simulation and basics */
function amQHub(){if(!AMD)return amLoading();
  const XQ={};const _XQ={sc:EX('משפט באנגלית עם מילה חסרה ו־4 מילים לבחירה. קודם מנחשים לבד בעברית, ורק אז רואים תשובות.','רשת של יחידות – בוחרים יחידה ומתחילים'),
    rs:EX('משפט אחד ו־4 משפטים שמנסים לומר אותו דבר. פוסלים תשובות עם סיבה (מידע נוסף, הקצנה…).','רשת של יחידות'),
    rc:EX('קטע קריאה ו־5 שאלות עליו. לכל שאלה מופיע סוג השאלה והטכניקה לפתור אותה.','רשת של יחידות'),
    yb:EX('תרגילים קצרים מהספר "יסודות אנגלית" ורשימות מילים לכל נושא.','רשימת נושאים: תרגיל + רשימת מילים לכל נושא')};
  const row=(t,cls,i,title,d)=>{const ss=AMD.s.filter(s=>s.t===t);let dn=0,n=0,ok=0;ss.forEach(x=>{const y=amSetStat(x);dn+=y.done;n+=y.n;ok+=y.ok});
    return `<button class="dtile" data-t="${t}"><span class="dt-t"><b>${i} ${title}</b><small>${dn}/${n}${dn?' · '+Math.round(ok/dn*100)+'% נכון':''}</small></span><span class="kbar"><i class="y" style="width:${n?dn/n*100:0}%;background:var(--accent)"></i></span></button>`};
  app.innerHTML=`<div class="screen am-scr jh">
    ${amNav('am','אמירנט')}
    <div class="am-title"><div><h2>תרגול שאלות</h2></div></div>
    <p class="xhelp">בחרי סוג – כל שאלה עוברת לפי השיטה, צעד אחר צעד. ${['sc','rs','rc','wf','gc','lc','lq','wr'].map(t=>`<br><b>${AMTN[t]||t}</b>${AMHOW[t]?' – '+AMHOW[t]:''}`).join('')}</p>
    <p class="lbl">שאלות המבחן</p>
    <div class="dgrid g2">${row('sc','','✏️','השלמת משפטים')}${row('rs','','🔁','ניסוח מחדש')}${row('rc','','📖','הבנת הנקרא')}<button class="dtile" data-t="ex"><span class="dt-t"><b>⏱ סימולציה</b><small>22 שאלות · 20 דק׳</small></span></button></div>
    <p class="lbl">חלקים נוספים</p>
    <div class="dgrid g2">${row('wf','','🧬','יצירת מילים')}${row('gc','','🧩','דקדוק בהקשר')}${row('lc','','🎧','השלמת שמיעה')}${row('lq','','🎙','הרצאה / שיחה')}${row('wr','','📝','משימת כתיבה')}<button class="dtile" data-go2="amls"><span class="dt-t"><b>📝 הלקחים שלי</b><small>${Object.keys(AMS.ls||{}).length||'עוד אין'} כללים</small></span></button></div>
    <p class="lbl">השיטה</p>
    <div class="am-pills">${['pre','gen','score','conn','mem'].filter(k=>AMM[k]).map(k=>`<button class="am-pill" data-ml="${k}">📘 ${AMM[k][0]}</button>`).join('')}</div>
  </div>`;
  amBindNav();app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>go({screen:'amu',amt:b.dataset.t}));app.querySelectorAll('[data-go2]').forEach(b=>b.onclick=()=>go({screen:b.dataset.go2}));}
function amTypeLine(t){const ss=AMD.s.filter(s=>s.t===t);let d=0,n=0,ok=0;ss.forEach(s=>{const x=amSetStat(s);d+=x.done;n+=x.n;ok+=x.ok});return d?`${d}/${n} · ${Math.round(ok/d*100)}% נכון`:`${n} שאלות`}

/* ================= units of one type ================= */
const AMHOW={sc:'משפט באנגלית עם מילה חסרה, ו־4 מילים לבחירה. השיטה: קודם מבינים את המשפט ומנחשים בעברית – ורק אז מסתכלים על התשובות.',
  rs:'משפט אחד, ו־4 משפטים שמנסים לומר אותו דבר במילים אחרות. השיטה: מבינים את המבנה ומילות הקישור, ופוסלים תשובות (מידע נוסף, קשר אחר, הקצנה).',
  rc:'קטע קריאה ו־5 שאלות עליו. השיטה: מזהים את סוג השאלה, מאתרים את המשפט הרלוונטי בקטע וקוראים רק אותו לעומק.',
  wf:'משפט עם מקום ריק ומילה מודגשת. יוצרים ממנה מילה חדשה שמתאימה למשפט (שם עצם, תואר, פועל בזמן הנכון, תחילית שלילה…) ומקלידים אותה.',
  gc:'משפט עם מקום ריק ו־4 תשובות – כל אחת אפשרות דקדוקית אחרת (זמן, התאמה, מילת יחס, מילת קישור, סדר מילים).',
  lc:'שומעים קטע קצר שנעצר באמצע המשפט האחרון, ובוחרים את ההשלמה המתאימה. אפשר להשמיע שוב.',
  lq:'שומעים הרצאה קצרה או שיחה, ועונים על שאלה או שתיים. התמליל והתרגום נפתחים אחרי שעונים.',
  wr:'כותבים 90–120 מילים על נושא נתון. ג׳מיני בודק לפי הקריטריונים של המבחן: תוכן וארגון, ועושר ודיוק של דקדוק ואוצר מילים.',
  yb:'תרגילים קצרים מהספר "יסודות אנגלית", עם התשובות מהספר. ליד כל נושא יש גם רשימת מילים להוספה לסדנה.'};
function amUnits(){if(!AMD)return amLoading();const t=S.amt||'sc';
  if(t==='ex')return amExams();
  if(t==='yb')return amBasics();
  const ss=AMD.s.filter(s=>s.t===t&&!s.b),bs=AMD.s.filter(s=>s.t===t&&s.b);
  const ub=s=>{const x=amSetStat(s),m=x.done-x.ok;return `<button class="am-unit${x.done===x.n?' full':x.done?' part':''}${m?' mist':''}" data-s="${s.id}"><b>${s.u}</b><small>${x.done?x.ok+'/'+x.done+' נכון'+(x.done<x.n?' · עוד '+(x.n-x.done):''):x.n+' שאלות'}</small></button>`};
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amqh','תרגול שאלות')}
    <div class="am-title"><span class="gi g-q">${AMTI[t]}</span><div><h2>${AMTN[t]}</h2><p>${amTypeLine(t)} · במבחן: ${t==='sc'?'חצי דקה לשאלה':t==='rs'?'דקה לשאלה':'6 דקות לקטע'}</p></div></div>
    <p class="am-intro"><b>מה זה?</b> ${AMHOW[t]}</p>
    ${MLINK(t,'ההסבר המלא מהספר – לקרוא לפני שמתחילים')}
    <div class="am-box"><h4>${AMNEW.includes(t)?ss.length+' יחידות תרגול':'הקורס – 20 יחידות'}</h4>${EXB('כל ריבוע = יחידה. כל שאלה שפתרת – כאן או במסע היומי – נשמרת ונספרת ביחידה שלה. לחיצה על יחידה ממשיכה מהשאלה הראשונה שעוד לא פתרת (השאלות שכבר פתרת מופיעות עם התשובה שלך). יחידה שסיימת פותחת את הסיכום שלה: אפשר לפתור שוב רק את מה שטעית, או את כל היחידה מחדש. <b>כחול</b> = התחלת, <b>ירוק</b> = סיימת, <b>אדום</b> = יש טעויות; המספר = כמה נכון מתוך מה שפתרת.')}<div class="am-units">${ss.map(ub).join('')}</div></div>
    ${bs.length?`<div class="am-box"><h4>ספר "חזרות וניהול זמנים" – 4 פרקים</h4>${EXB('שאלות מפרקים אמיתיים של המבחן, מאותו סוג.')}<div class="am-units">${bs.map(ub).join('')}</div></div>`:''}
    ${EXB('בתוך שאלה: לחיצה על מילה באנגלית = פירוש והוספה ללמידה · 🔊 = השמעה · מילים צבועות = מילות קישור.')}
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=AMD.s.find(x=>x.id===b.dataset.s);amStartUnit(s,AMTN[t]+(s.b?' · ניהול זמנים פרק ':' · יחידה ')+s.u,'amu',t)})}
function amExams(){const cell=(u,b)=>{const r=AMS.ex&&AMS.ex[(b?'b':'')+u];return `<button class="am-unit${r?' full':''}" data-u="${u}" data-b="${b?1:''}"><b>${u}</b><small>${r?r.ok+'/22':'22 שאלות'}</small></button>`};
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amqh','תרגול שאלות')}
    <div class="am-title"><span class="gi g-p">⏱</span><div><h2>סימולציה</h2><p>22 שאלות ב־20 דקות, כמו במבחן</p></div></div>
    <p class="am-intro"><b>מה קורה בסימולציה?</b> שעון של 20 דקות רץ למעלה. אין שלב "חושבים לפני", אין רמזים ואין הסברים בזמן הפתרון – בוחרים ועוברים (אפשר לדלג ולחזור). בסוף: ציון, זמן ממוצע לכל סוג שאלה מול היעד, ולחיצה על כל שאלה פותחת את ההסבר וחקירת הטעות.</p>
    <div class="am-box"><h4>פרקים אמיתיים מהספר "חזרות וניהול זמנים"</h4>${EXB('הכי קרוב למבחן האמיתי. ירוק = עשית (המספר = הציון).')}<div class="am-units">${[1,2,3,4].map(u=>cell(u,1)).join('')}</div></div>
    <div class="am-box"><h4>מהקורס</h4>${EXB('סימולציה n = יחידה n של השלמת משפטים + ניסוח מחדש + הבנת הנקרא.')}<div class="am-units">${Array.from({length:20},(_,i)=>cell(i+1,0)).join('')}</div></div>
    ${EXB('מתי? אחרי שתרגלת יחידות לפי השיטה. כדאי לשמור כמה סימולציות לשבועות האחרונים לפני המבחן.')}
  </div>`;
  amBindNav();app.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=+b.dataset.u,bb=!!b.dataset.b;amStart(amExamIds(u,bb),(bb?'סימולציה · ניהול זמנים פרק ':'סימולציה ')+u,'exam','amu','ex',u,bb)})}
const LNAME={wh:'מילות שאלה',pro:'כינויי גוף',conf:'מילים מבלבלות',pv:'פעלים מורכבים',id:'ביטויים',conj:'מילות קישור'};
function amBasics(){const ss=AMD.s.filter(s=>s.t==='yb');
  const TI={wh:'❓',pro:'👤',conf:'🔀',pv:'🧩',id:'💬',conj:'🔗'};
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amqh','תרגול שאלות')}
    <div class="am-title"><span class="gi g-s">🧱</span><div><h2>יסודות</h2><p>מהספר "יסודות אנגלית" – 6 נושאים</p></div></div>
    <p class="am-intro"><b>מה יש כאן?</b> לכל נושא שני כפתורים: <b>✏️ תרגיל</b> – שאלות מהספר עם התשובות של הספר (בחירה או כתיבה). <b>📋 רשימה</b> – כל המילים של הנושא עם תרגום והשמעה, ואפשר להוסיף אותן ללמידה.</p>
    ${ss.map(s=>{const x=amSetStat(s),k=s.id.slice(1),L=(AMD.lists||{})[k]||[];
      return `<div class="am-topic"><div class="tt"><span class="gi g-s">${TI[k]||'🧱'}</span><b>${esc(s.u)}</b>${x.done?`<small>${x.ok}/${x.n} נכון</small>`:''}</div>
        <div class="tb"><button class="am-pill" data-s="${s.id}">✏️ תרגיל · ${x.n} שאלות</button>${L.length>3?`<button class="am-pill" data-l="${k}">📋 רשימה · ${L.length}</button>`:''}</div></div>`}).join('')}
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=AMD.s.find(x=>x.id===b.dataset.s);amStart(s.ids,'יסודות · '+s.u,'learn','amu','yb')});
  app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>go({screen:'aml',aml:b.dataset.l}))}
function amList(){if(!AMD)return amLoading();const k=S.aml,L=(AMD.lists||{})[k]||[];
  const notIn=L.filter(x=>!AMS.w[wKey(x.e)]&&!wKnownDict(x.e)).length;let g=null;
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amu','יסודות')}
    <div class="am-title"><span class="gi g-s">📋</span><div><h2>${esc(LNAME[k]||'')}</h2><p>${L.length} פריטים מהספר</p></div></div>
    ${EXB('🔊 = לשמוע את המילה · <b>➕ ללמוד</b> = המילה נכנסת ל"מילים חדשות" ותילמד שם לעומק (אסוציאציה, משפט, שליפה) · <b>✓ יודעת</b> = כבר סימנת אותה במילון.')}
    ${k==='conf'?'<p class="am-intro"><b>טיפ:</b> המילים מסודרות בקבוצות של מילים שנראות או נשמעות דומה. בסדנה – תני לכל אחת אסוציאציה משלה.</p>':''}
    ${notIn?`<button class="am-card2 g-w" id="lAll"><span class="gi">➕</span><span class="grow"><b>להוסיף את כל ${notIn} המילים ללמידה</b>${EX('כולן ייכנסו לתור של "מילים חדשות" (לפני מילים אחרות), ותלמדי כמה בכל יום.','')}</span></button>`:''}
    <div class="am-box"><div class="am-words">${L.map(x=>{const sep=k==='conf'&&x.g!==g;g=x.g;return (sep?'<div style="height:6px;border-top:2px solid var(--line)"></div>':'')+amWordRow(x.e,x.h,'list:'+k)+(x.s?`<p class="hint" dir="ltr" style="margin:-2px 0 4px;text-align:left;font-family:var(--en)">${SAYB(x.s,'sm inl')}${esc(x.s)}</p>`:'')}).join('')}</div></div>
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-wadd]').forEach(b=>b.onclick=()=>{const e=b.dataset.wadd,x=L.find(y=>y.e===e);if(AMS.w[wKey(e)])return;wAdd(e,x&&x.h,x&&x.s,'list:'+k);b.classList.add('in');b.textContent='✓ בסדנה'});
  const la=$('lAll');if(la)la.onclick=()=>{L.forEach(x=>{if(!AMS.w[wKey(x.e)]&&!wKnownDict(x.e))wAdd(x.e,x.h,x.s,'list:'+k)});draw()}}

/* ================= 🧩 context guessing: Hebrew sentence with a gap ================= */
let HC=null;
function hcNext(){const ids=Object.keys(AMD.q).filter(id=>AMD.q[id].hc),seen=AMS.hc||{};
  const fresh=ids.filter(id=>!seen[id]),pool=fresh.length?fresh:ids;const id=pool[Math.floor(Math.random()*pool.length)];HC={id,ans:'',res:null};}
function amHc(){if(!AMD)return amLoading();if(!HC||!AMD.q[HC.id])hcNext();const q=AMD.q[HC.id],r=HC.res,ws=q.o[q.a-1],d=dictFind(ws),x=d?EXTRA[d.cards[0].id]||{}:{};
  const n=Object.keys(AMS.hc||{}).length,tot=Object.values(AMD.q).filter(z=>z.hc).length,good=Object.values(AMS.hc||{}).filter(v=>v[0]).length;
  const full=q.q.replace(/_{3,}/g,ws);const asK='as|'+wKey(ws),ai=AMAI[asK];
  app.innerHTML=`<div class="screen">
    ${amNav('amw','מילים')}
    <div><h2>🧩 ניחוש מהקשר</h2><p class="sub">${n}/${tot} משפטים · ${good} פגיעות</p></div>
    ${!r?`<p class="am-intro"><b>מה עושים?</b> קראי את המשפט בעברית ותחשבי איזו מילה הכי מתאימה במקום החסר. זה בדיוק השלב הראשון בשיטה של השלמת משפטים – לנחש מההקשר לפני שרואים תשובות.</p>`:''}
    <div class="am-card"><div class="m" style="font-weight:600;line-height:1.7">${esc(q.hc).replace('_____','<span style="display:inline-block;min-width:4em;border-bottom:3px solid var(--accent)">'+(r?'<b style="color:var(--ok)">'+esc(q.hw)+'</b>':'&nbsp;')+'</span>')}</div></div>
    ${!r?`<input class="am-in" id="hcIn" placeholder="המילה שלדעתי מתאימה" autocomplete="off" value="${esc(HC.ans)}"><button class="btn" id="hcGo">בדיקה</button>${EXB('כותבים מילה אחת בעברית שמתאימה לדעתך למקום הריק ← <b>בדיקה</b>. אם המילה שונה מזו שבספר, תשאלי את עצמך אם גם היא מתאימה. "לא יודעת" מראה את התשובה.')}<button class="link" id="hcSkip" style="align-self:center">לא יודעת – להראות</button>`:`
    ${r.self?`<p class="center" style="margin:0">כתבת «${esc(HC.ans)}». המילה בספר: <b>${esc(q.hw)}</b>. גם התשובה שלך מתאימה להקשר?</p><div class="am-nav"><button class="btn" id="hcY">✓ כן, מתאימה</button><button class="btn secondary" id="hcN">✗ לא ממש</button></div>`:`<p class="am-fb ${r.ok?'ok':'bad'}">${r.ok?'קלעת להקשר! ✓':HC.ans?'המילה בספר: '+esc(q.hw):'המילה החסרה: '+esc(q.hw)}</p>`}
    <div class="am-box good"><h4>באנגלית</h4><p dir="ltr" style="text-align:left;font-family:var(--en);font-size:1.08rem">${SAYB(full,'sm inl')}${esc(full).replace(esc(ws),'<b>'+esc(ws)+'</b>')}</p>
      <div class="am-words">${amWordRow(ws,q.oh[q.a-1],HC.id)}</div></div>
    <div class="am-box"><h4>💡 אסוציאציה למילה ${esc(ws)}</h4>
      ${x.tip?`<p>${bdiEsc(x.tip)}</p>`:''}
      ${ai&&ai.ideas?ai.ideas.slice(0,2).map(i=>`<p>• ${bdiEsc(i.scene)} <small class="hint">${bdiEsc(i.link||'')}</small></p>`).join(''):''}
      ${ai&&ai.err?`<p class="hint">${esc(ai.err)}</p>`:''}
      ${AIP[asK]?'<p class="hint">⏳ ממציאה אסוציאציה…</p>':!(ai&&ai.ideas)&&GKEY()?`<button class="btn secondary" id="hcAs">✨ אסוציאציה שתעזור לזכור</button>`:''}
      ${!x.tip&&!GKEY()?aiNeedKey():''}</div>
    <button class="btn" id="hcNext">המשפט הבא ←</button>
    <button class="link" id="hcQ" style="align-self:center">לפתור את השאלה המלאה באנגלית</button>`}
  </div>`;
  amBindNav();
  const inp=$('hcIn');if(inp){setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},50);inp.oninput=()=>HC.ans=inp.value;inp.onkeydown=e=>{if(e.key==='Enter')$('hcGo').click()}}
  const fin=ok=>{AMS.hc=AMS.hc||{};AMS.hc[HC.id]=[ok?1:0,amNow()];amSave()};
  const g=$('hcGo');if(g)g.onclick=()=>{const v=(HC.ans||'').trim();if(!v)return;const ok=heMatch(v,q.hw)||heMatch(v,q.oh[q.a-1]);HC.res=ok?{ok:true}:{self:true};if(ok)fin(true);draw()};
  const sk=$('hcSkip');if(sk)sk.onclick=()=>{HC.ans='';HC.res={ok:false};fin(false);draw()};
  const y=$('hcY');if(y)y.onclick=()=>{HC.res={ok:true};fin(true);draw()};
  const nn=$('hcN');if(nn)nn.onclick=()=>{HC.res={ok:false};fin(false);draw()};
  const as=$('hcAs');if(as)as.onclick=()=>{const p=aiCached(asK,promptAssoc({e:ws,h:q.oh[q.a-1]},[]),1);amRedrawKeep();p.then(()=>{if(S.screen==='amh')amRedrawKeep()})};
  const nx=$('hcNext');if(nx)nx.onclick=()=>{hcNext();draw();window.scrollTo(0,0)};
  const qq=$('hcQ');if(qq)qq.onclick=()=>amStart([HC.id],'ניחוש מהקשר · השאלה המלאה','learn','amh','sc');
  amBindWordBtns(HC.id)}

/* ================= 📗 reader ================= */
function amReader(){if(!AMD)return amLoading();const R=AMD.rd||[],read=AMS.rd||{};
  if(S.amrd){const T=R.find(x=>x.n===S.amrd);if(T)return amReadText(T)}
  app.innerHTML=`<div class="screen">
    ${amNav('amw','מילים')}
    <div><h2>📗 מקראה</h2><p class="sub">${R.length} קטעים קצרים מהספר "יסודות אנגלית" · קראת ${Object.keys(read).length}</p></div>
    <p class="am-intro"><b>מה זה?</b> קריאה רגועה בלי שאלות: קוראים, שומעים (🔊), לוחצים על מילה לא מוכרת לפירוש, ובסוף מציצים בתרגום. ככה אוצר המילים גדל מתוך הקשר.</p>
    <div class="am-units">${R.map(x=>`<button class="am-unit${read[x.n]?' full':''}" data-n="${x.n}"><b>${x.n}</b><small>${read[x.n]?'✓ נקרא':'קטע'}</small></button>`).join('')}</div>
  </div>`;
  amBindNav();app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{S.amrd=+b.dataset.n;persist();draw();window.scrollTo(0,0)})}
function amReadText(T){const read=AMS.rd||{};
  app.innerHTML=`<div class="screen">
    <div class="nav"><button class="back" id="bk">כל הקטעים</button><span class="nav-ic">${HOME}${INFOB()}</span></div>
    <div><h2>📗 קטע ${T.n}</h2><p class="sub">🔊 ליד כל פסקה · לחיצה על מילה = פירוש והוספה לסדנה</p></div>
    <div class="am-pass big" data-ctx="" data-src="rd${T.n}">${T.en.map(p=>`<p>${SAYB(p,'sm inl')}${tapEn(p)}</p>`).join('')}</div>
    <details class="am-box"><summary style="font-weight:800;cursor:pointer">התרגום לעברית</summary>${T.he.map(p=>`<p>${esc(p)}</p>`).join('')}</details>
    ${EXB('🔊 ליד כל פסקה = הקראה · לחיצה על מילה = פירוש + ➕ ללמידה · "התרגום לעברית" נפתח בלחיצה · הכפתור למטה מסמן שקראת ועובר לקטע הבא.')}
    <button class="btn" id="rdDone">${read[T.n]?'✓ קראתי · לקטע הבא':'סיימתי לקרוא ✓ · לקטע הבא'}</button>
  </div>`;
  $('bk').onclick=()=>{S.amrd=0;persist();draw()};
  $('rdDone').onclick=()=>{AMS.rd=AMS.rd||{};AMS.rd[T.n]=amNow();amSave();const R=AMD.rd,i=R.findIndex(x=>x.n===T.n);S.amrd=R[i+1]?R[i+1].n:0;persist();draw();window.scrollTo(0,0)}}

/* ================= a practice session ================= */
let AQ=null;
function amStart(ids,name,mode,from,t,u,b){AQ={ids:ids.slice(),i:0,name,mode,from:JRGO?'am':from,t,u,b,st:{},t0:amNow(),limit:mode==='exam'?20*60e3:0,jr:JRGO||null};JRGO=null;
  /* go on from the first question not answered in this session */
  amSaveQ();go({screen:'amq'})}
/* difficulty 1–5 for the course questions (sc / rs / rc): place in the unit (the book orders sc / rs easy → hard), unit number, length of the text and the options; quintiles per type */
const QLVN=[null,'קל מאוד','קל','בינוני','קשה','קשה מאוד'];let QLV=null;
function amLvMap(){if(QLV)return QLV;QLV={};if(!AMD)return QLV;const by={sc:[],rs:[],rc:[]};
  const wl=t=>String(t||'').split(/\s+/).filter(Boolean).length,ol=q=>(q.o||[]).reduce((a,o)=>a+String(o).length,0)/Math.max(1,(q.o||[]).length);
  (AMD.s||[]).filter(x=>amCourse(x)&&by[x.t]).forEach(x=>x.ids.forEach((id,i)=>{const q=AMD.q[id];if(!q)return;const T=q.x&&AMD.x&&AMD.x[q.x];by[x.t].push({id,p:x.t==='rc'?0:i/Math.max(1,x.ids.length-1),u:(x.u-1)/19,l:wl(q.q)+(T?wl([].concat(T.l||[]).join(' '))/4:0),o:ol(q)})}));
  for(const t in by){const L=by[t];if(!L.length)continue;const rk=f=>{const v=L.map(f).slice().sort((a,b)=>a-b);return x=>v.indexOf(f(x))/Math.max(1,v.length-1)};const rl=rk(x=>x.l),ro=rk(x=>x.o);
    L.forEach(x=>x.sc=t==='rc'?.15*x.u+.55*rl(x)+.3*ro(x):(t==='sc'?.45:.5)*x.p+.15*x.u+.2*rl(x)+(t==='sc'?.2:.15)*ro(x));
    const v=L.map(x=>x.sc).sort((a,b)=>a-b);L.forEach(x=>{const r=v.indexOf(x.sc)/Math.max(1,v.length-1);QLV[x.id]={lv:Math.min(5,1+Math.floor(r*5)),sc:x.sc}})}
  return QLV}
const amLv=id=>(amLvMap()[id]||{}).lv||0;
/* the day's questions: never-answered course questions, mixed – sc / rs / rc in exam proportions, from different units, the easiest ones left first (all the easy questions in the first days, then the level goes up), ordered easy → hard; a passage's questions stay together */
/* a question answered wrong comes back in the journey only after QBACK days (she should have forgotten the answer); answered right – never */
const QBACK=21;
const amQBack=id=>{const l=amLast(id);return !!(l&&!l[1]&&amNow()-(l[3]||0)>QBACK*864e5)};
/* questions already given in the journey: the first d of every question step's set (d = how many she answered). Covers answers whose record was lost (the reset bug fixed on Nov 20) */
function amSeenQ(){const S0=new Set();for(const P of Object.values(AMS.jp||{}))for(const x of (P&&P.b)||[])if(x&&x.k==='q'&&Array.isArray(x.qs))x.qs.slice(0,Math.min(x.d||0,x.qs.length)).forEach(id=>S0.add(id));return S0}
function amDayIds(n,qt){if(!AMD)return [];const SQ=amSeenQ(),M=amLvMap(),un=id=>M[id]&&(amLast(id)?amQBack(id):!SQ.has(id)),sets=(AMD.s||[]).filter(x=>amCourse(x)&&(x.t==='sc'||x.t==='rs'||x.t==='rc'));
  const uOf={};sets.forEach(x=>x.ids.forEach(id=>uOf[id]=x.u));const pool=t=>sets.filter(x=>x.t===t).flatMap(x=>x.ids).filter(un).sort((a,b)=>(amQBack(b)?1:0)-(amQBack(a)?1:0)||M[a].sc-M[b].sc);
  const spread=(L,k,uf=id=>uOf[id])=>{/* the easiest first (L is sorted easy → hard), from different units: one per unit, then two, then any */if(k<=0||!L.length)return [];const out=[],used={};for(let pass=0;pass<3&&out.length<k;pass++)for(const id of L){if(out.length>=k)break;if(out.includes(id))continue;if(pass<2&&(used[uf(id)]||0)>pass)continue;out.push(id);used[uf(id)]=(used[uf(id)]||0)+1}return out};
  let nsc=Math.round(n*8/22),nrs=Math.round(n*4/22),nrc=n-nsc-nrs;if(qt){nsc=qt==='sc'?n:0;nrs=qt==='rs'?n:0;nrc=qt==='rc'?n:0}
  /* passages: group the unanswered rc questions by passage, choose passages spread over the levels */
  const P={};pool('rc').forEach(id=>{const k=AMD.q[id].x||id;(P[k]=P[k]||[]).push(id)});const ps=Object.values(P).map(ids=>({ids:ids.sort((a,b)=>{const A=+a.split('-').pop(),B=+b.split('-').pop();return A-B}),sc:ids.reduce((a,id)=>a+M[id].sc,0)/ids.length})).sort((a,b)=>a.sc-b.sc);
  const blocks=[];let got=0;if(ps.length){const k=Math.max(1,Math.round(nrc/5)),pick=spread(ps.map((_,i)=>i),Math.min(k,ps.length),i=>uOf[ps[i].ids[0]]).map(i=>ps[i]);for(const p of pick){if(got>=nrc)break;const ids=p.ids.slice(0,Math.max(1,nrc-got));got+=ids.length;blocks.push({ids,sc:p.sc})}}
  if(!qt||qt==='sc')nsc=Math.max(0,n-got-nrs);
  const one=spread(pool('sc'),nsc).concat(spread(pool('rs'),nrs)).map(id=>({ids:[id],sc:M[id].sc}));
  let all=one.concat(blocks);const have=all.reduce((a,b)=>a+b.ids.length,0);
  if(have<n&&qt!=='rc'){const more=(qt?pool(qt):pool('sc').concat(pool('rs'))).filter(id=>!all.some(b=>b.ids.includes(id))).slice(0,n-have);all=all.concat(more.map(id=>({ids:[id],sc:M[id].sc})))}
  return all.sort((a,b)=>a.sc-b.sc).flatMap(b=>b.ids)}
function amSrcOf(id){const x=(AMD.s||[]).find(z=>z.ids.includes(id));return x?(x.b?'פרק ':'יחידה ')+x.u+' · שאלה '+(x.ids.indexOf(id)+1):''}
function amStartUnit(s,name,from,t){amStart(s.ids,name,'learn',from,t);
  let first=-1;s.ids.forEach((id,i)=>{const l=amLast(id);if(l){AQ.st[i]={stage:'opts',guess:'',sel:l[0],elim:{},done:true,ok:!!l[1],ms:l[2]||0,seen:amNow(),why:[],note:'',words:false,pass:true,fb:'',old:1};const x=(AMS.a[id]||{}).x;if(x){const z=JSON.parse(JSON.stringify(x));if(z.e)AQ.st[i].elim=z.e;if(z.u)AQ.st[i].unk=z.u;if(z.i)AQ.st[i].idk=1}}else if(first<0)first=i});
  AQ.i=first<0?s.ids.length:first;AQ.unit=s.id;if(AQ.i<AQ.ids.length)aqSt().seen=amNow();amSaveQ();draw();window.scrollTo(0,0)}
function amResume(){if(AQ.paused){AQ.t0+=amNow()-AQ.paused;AQ.paused=0}aqSt().seen=amNow();amSaveQ();go({screen:'amq'})}
function amStartMist(){if(!AMD)return;const ids=Object.keys(AMD.q).filter(amMistDue);if(!ids.length)return;amStart(ids,'מחברת הטעויות · ניסיון חוזר','learn','amx','mist')}
function amSaveQ(){try{
  /* Dec 25: what she marked on a question (✗ reasons, "לא ידעתי את המילה", "לא יודעת") stays with her answer, so opening it again shows the same page – on every device */
  {const id=AQ&&AQ.ids&&AQ.ids[AQ.i],st=id&&AQ.st&&AQ.st[AQ.i],a=id&&(AMS.a||{})[id];if(st&&st.done&&!st.pend&&a&&AQ.mode!=='exam'){const x={};if(st.elim&&Object.keys(st.elim).length)x.e=st.elim;if(st.unk&&st.unk.length)x.u=st.unk;if(st.idk)x.i=1;
    if(Object.keys(x).length?JSON.stringify(x)!==JSON.stringify(a.x||{}):a.x&&!st.old){if(Object.keys(x).length)a.x=JSON.parse(JSON.stringify(x));else delete a.x;a.t=amNow()}}}
  LS.set('dictAmQ',JSON.stringify(AQ));amSessPut('aq',AQ)}catch(e){}}
try{AQ=JSON.parse(LS.get('dictAmQ')||'null')}catch(e){}
function aqSt(i){i=i??AQ.i;return AQ.st[i]=AQ.st[i]||{stage:'read',guess:'',sel:0,elim:{},done:false,ms:0,seen:amNow(),why:[],note:'',words:false,pass:true}}
let AMTICK=null;
/* free moving: every question of the series by its number, previous / next, and (in a unit) any other unit of the same kind */
function amQNav(exam,ansd){const n=AQ.ids.length,u=AQ.unit&&(AMD.s||[]).find(x=>x.id===AQ.unit),sets=u?(AMD.s||[]).filter(x=>x.t===u.t&&!!x.b===!!u.b&&!!x.nt===!!u.nt):[];
  return `<div class="am-qnav">${sets.length>1?`<select class="am-in" id="aqUnit">${sets.map(x=>`<option value="${x.id}" ${x.id===u.id?'selected':''}>${AMTN[x.t]||''} · ${x.b?'פרק':'יחידה'} ${x.u}</option>`).join('')}</select>`:''}
    <div class="aq-row"><button class="aq-a" id="aqPrev" ${AQ.i?'':'disabled'} aria-label="השאלה הקודמת">←</button><div class="am-qnums">${AQ.ids.map((_,i)=>`<button data-qj="${i}" class="${i===AQ.i?'on':ansd(i)?(AQ.st[i]&&AQ.st[i].ok?'ok':'bad'):''}">${i+1}</button>`).join('')}</div><button class="aq-a" id="aqNext" aria-label="${AQ.i+1<n?'השאלה הבאה':'לסיכום'}">→</button></div></div>`}
function amQNavBind(){const mv=i=>{AQ.i=Math.max(0,Math.min(AQ.ids.length,i));if(AQ.i<AQ.ids.length)aqSt().seen=aqSt().seen||amNow();amSaveQ();draw();window.scrollTo(0,0)};
  app.querySelectorAll('[data-qj]').forEach(b=>b.onclick=()=>mv(+b.dataset.qj));
  const p=$('aqPrev');if(p)p.onclick=()=>mv(AQ.i-1);const nx=$('aqNext');if(nx)nx.onclick=()=>mv(AQ.i+1);
  const us=$('aqUnit');if(us)us.onchange=()=>{const x=(AMD.s||[]).find(z=>z.id===us.value);if(!x)return;JRGO=AQ.jr||null;amStartUnit(x,(AMTN[x.t]||'')+' · '+(x.b?'פרק ':'יחידה ')+x.u,AQ.from,AQ.t)}}
/* מצב רץ in questions: the question's sentence is read once when it appears (not the reading passage; listening items read themselves) */
let AQAUTO='';
function amAutoQ(id,q,st){const b=$('autoBtn');if(b&&!b._q){b._q=1;b.onclick=()=>sndPick(()=>{AQAUTO='';amRedrawKeep()})}
  if(!AUTO||!q||st.done||st.ans!=null||AQAUTO===id)return;AQAUTO=id;if(/^(lc|lq|wr)$/.test(q.t))return;setTimeout(()=>{if(AQ&&AQ.cur===id)amSay(q.q)},250)}
function amQuiz(){TAPDB=false;if(!AMD)return amLoading();if(!AQ||!AQ.ids||!AQ.ids.length){go({screen:'am'});return}
  if(AQ.i>=AQ.ids.length)return amResult();
  const id=AQ.ids[AQ.i],q=AMD.q[id],st=aqSt(),exam=AQ.mode==='exam';AQ.cur=id;if(!exam){amXplNow(id);amXplPre(AQ.ids.slice(AQ.i+1).concat(AQ.ids.slice(0,AQ.i)))}
  if(st.fb==='meth'&&!amHasMeth(q))st.fb='words';
  const T=q.x?AMD.x[q.x]:null;
  /* exam look (like the real test): section tabs, a bar with instructions / question numbers / flag / next, "Question n" */
  const runs=[];AQ.ids.forEach((qid,i)=>{const t=(AMD.q[qid]||{}).t,r=runs[runs.length-1];if(r&&r.t===t&&!(t==='lq'&&AMD.q[qid].x!==AMD.q[AQ.ids[r.e]].x&&false))r.e=i;else runs.push({t,s:i,e:i})});
  const ri=Math.max(0,runs.findIndex(r=>AQ.i>=r.s&&AQ.i<=r.e)),run=runs[ri],qn=AQ.i-run.s+1;
  const ansd=i=>{const x=AQ.st[i];return !!(x&&(x.done||x.ans))};AQ.flag=AQ.flag||{};const INS=AMINS[q.t]||AMINS.sc;
  let h=`<div class="screen qz am-scr ax">
    <div class="nav"><button class="back" id="bk">${exam?'עצירה':'יציאה'}</button><span class="nav-ic">${exam?'':AUTOBTN()}${HOME}</span></div>
    <div class="am-bar"><span class="am-chip t">${AMTI[q.t]} ${AMTN[q.t]}</span><span>${esc(AQ.name)}</span><span>· ${AQ.i+1}/${AQ.ids.length}</span>${exam?'<span class="am-timer" id="amTm"></span>':''}</div>
    <div class="am-prog"><i style="width:${(AQ.i)/AQ.ids.length*100}%"></i></div>
    ${amQNav(exam,ansd)}
    <h2 class="ax-qn" dir="ltr">Question ${qn}</h2>${amLv(id)?`<p class="am-qlv"><span class="am-lvc l${amLv(id)}">רמת קושי: ${QLVN[amLv(id)]}</span>${AQ.unit?'':`<span class="am-qsrc">${amSrcOf(id)}</span>`}</p>`:''}`;
  /* listening: play the recording (the transcript opens after answering) */
  const LS0=q.t==='lc'?q.say:q.t==='lq'&&T?T.say:'';
  if(LS0){const ctx=q.t==='lc'?q.ctx:T.ctx;
    h+=`<div class="ax-listen" dir="ltr"><p class="ax-ctx">${esc(ctx||'')}</p><button class="ax-play" data-amsay="${esc(LS0)}">▶ Play</button><p class="hint" style="margin:0;direction:rtl;text-align:center">אפשר להשמיע שוב · ההקראה בקול שבחרת להקראה באנגלית</p></div>`;
    if(st.done){const lines=q.t==='lq'?T.l:[q.say],he=q.t==='lq'?T.he:q.he;
      h+=`<details class="am-box" ${st.trOpen?'':'open'}><summary style="font-weight:800;cursor:pointer">📜 התמליל והתרגום</summary><div dir="ltr" style="text-align:left">${lines.map(l=>`<p>${SAYB(l.replace(/^[A-Z][a-z]+:\s*/,''),'sm inl')}${tapEn(l)}</p>`).join('')}</div>${he?`<p style="margin-top:8px">${esc(he)}</p>`:''}</details>`}}
  /* passage (reading) */
  else if(T&&!(st.done&&['why','words'].includes(st.fb))){let n=0,par=[],ps=[];T.l.forEach(l=>{if(!l){if(par.length)ps.push(par.join(' '));par=[];return}n++;par.push((n%5===0?`<sup class="lnm">${n}</sup>`:'')+tapEn(l))});if(par.length)ps.push(par.join(' '));
    const lines=ps.map((x,j)=>`<p>${SAYB(amParas(T)[j],'sm inl')}${x}</p>`).join('');
    h+=`<details class="am-box" ${st.pass?'open':''} id="amPassD"><summary style="font-weight:800;cursor:pointer">📖 הקטע <bdi>(Text ${q.x.endsWith('-1')?'I':'II'})</bdi></summary><div class="am-pass" data-ctx="" data-src="${q.x}">${lines}</div>${T.gl&&T.gl.length?`<p class="hint" style="margin:6px 0 0">בספר רשמת פירוש ל־${T.gl.length} מילים בקטע הזה – מופיעות ב״מילים מהשאלה״ אחרי הבדיקה.</p>`:''}</details>`}
  /* question */
  const cs=['sc','rs','gc'].includes(q.t)?connFind(q.q):[];
  TAPDB=!exam;let qh=tapEn(q.q,st.stage!=='read'||q.t==='rs'||exam?cs:[]);TAPDB=false;qh=qh.replace(/_{3,}/g,'<span class="blank">&nbsp;</span>');
  if(q.t==='wf')qh+=` <b class="ax-base">${esc(q.base)}</b>`;
  h+=`<div class="ax-qw" dir="ltr"><div class="ax-q am-q" data-ctx="${esc(q.q)}" data-src="${id}">${qh}</div>${q.t==='lc'||q.t==='wr'?'':SAYB(q.q.replace(/_{3,}/g,' mmm '),'sm inl')}</div>`;
  if(q.t==='wr'&&q.he)h+=`<p class="hint" style="margin:0">${esc(q.he)}</p>`;
  /* step 1 – think before the options (learning mode) */
  if(st.stage==='read')st.stage='opts';
  if(false){
    if(q.t==='sc')h+=`<div class="am-step-box"><h4>שלב 1 · עוד בלי התשובות</h4><p>תרגמי את המשפט בראש. מה הרמז? איזו מילה (בעברית) הייתה משלימה אותו?</p>
      <input class="am-in" id="amGuess" placeholder="הניחוש שלי בעברית (לא חובה)" value="${esc(st.guess)}">
      ${cs.length?`<button class="link small-link" id="amHint" style="align-self:flex-start">💡 רמז: יש כאן מילת קישור</button><div id="amHintBox" hidden>${cs.map(c=>`<p>«<bdi>${c.ws.join(', ')}</bdi>» – <b>${c.he}</b>: ${c.tip}</p>`).join('')}</div>`:''}</div>`;
    else if(q.t==='rs')h+=`<div class="am-step-box"><h4>שלב 1 · להבין את המבנה</h4><p>${cs.length?cs.map(c=>`«<bdi>${c.ws.join(', ')}</bdi>» = <b>${c.he}</b>`).join(' · ')+' – הקשר הזה חייב להישמר בתשובה הנכונה.':'אין כאן מילת קישור בולטת – שימי לב מי עושה מה, למי, ומתי.'}</p><p>תרגמי לעצמך: על מי מדובר ומה נאמר עליו? אחר כך – פוסלים תשובות.</p></div>`;
    else {const k=rcType(q.q);h+=`<div class="am-step-box"><h4>שלב 1 · סוג השאלה: ${RCT[k][0]}</h4><p>${RCT[k][1]}</p></div>`}
    h+=`<button class="btn" id="amShow">${q.t==='rs'?'לתשובות – ולפסול':'הצגת התשובות'}</button>${EXB('הכפתור מציג את 4 התשובות. זה השלב החשוב בשיטה: קודם לחשוב לבד, ורק אז להסתכל. 🔊 ליד המשפט = השמעה · לחיצה על מילה = פירוש.')}`}
  if(st.done&&!exam&&['why','meth','words'].includes(st.fb))h+=amFbPage(id,st);
  else{
    if(q.t==='wr'){h+=amWriteBox(id,st)}
    else{
    if(!st.done&&!exam&&q.t!=='yb')h+=amMethodNow(q,cs);
    if(!q.o.length){h+=st.done?`<div class="am-box ${st.ok?'good':'why'}"><p>כתבת: <bdi dir="ltr">${esc(st.sel||'')}</bdi></p><p>התשובה: <b><bdi dir="ltr">${esc([q.a,...(q.alt||[])].join(' / '))}</bdi></b> ${SAYB(q.a,'sm inl')}</p></div>`:`<input class="am-in en ax-in" id="amTyped" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${q.t==='wf'?'Type one word':'התשובה באנגלית'}" value="${esc(typeof st.sel==='string'?st.sel:'')}">`}
    else h+=`${!exam&&!st.done?'<p class="hint am-ohint xhelp">💡 לא מכירה מילה? לחיצה עליה – לסמן שלא ידעת אותה (את הפירוש תראי אחרי שתעני). לבחירת תשובה – לחיצה על העיגול.</p>':''}<div class="ax-opts">${q.o.map((o,j)=>{const k=j+1,cl=st.done?(k===q.a?' right':k===st.sel?' wrong':''):(k===st.sel?' sel':'')+(st.elim[k]?' elim':'');
      const he='';/* no translation under the options – tapping an option after answering shows its translation (Nov 30, her request) */
      const elim=!st.done&&!exam&&['rs','rc','lq'].includes(q.t)?`<div class="am-elim">${(q.t==='rs'?[['add','מידע נוסף'],['rel','קשר אחר'],['ext','הקצנה'],['contra','סותר'],['miss','חסר']]:[['out',q.t==='lq'?'לא נאמר':'לא מהקטע'],['wrong',q.t==='lq'?'סותר את ההקלטה':'סותר את הקטע'],['nq','לא עונה לשאלה']]).map(([c,l])=>`<button data-el="${k}" data-r="${c}" aria-pressed="${st.elim[k]===c}">✗ ${l}</button>`).join('')}</div>`:'';
      TAPDB=!exam;const oh=tapEn(o).replace(/data-tw=/g,'data-ow=');TAPDB=false;
      return `<div class="ax-orow"><button class="am-opt ax-opt${cl}" data-k="${k}" ${st.done?'aria-disabled="true"':''} dir="ltr"><span class="ax-rad"><i></i></span><span class="ax-ot"><span>${oh}</span>${he}</span></button><span class="ax-osp">${SAYB(o,'sm')}</span>${elim}${st.done&&!exam?elimNote(st,k,q):''}</div>`}).join('')}</div>`;
    if(!st.done)h+=`<div class="am-cta"><button class="btn" id="amChk" ${st.sel?'':'disabled'}>${exam?(AQ.i+1<AQ.ids.length?'לשאלה הבאה':'סיום הסימולציה'):'בדיקה'}</button></div>${exam?'':IDKB('amIdk')}${exam?`<div class="am-nav">${AQ.i?'<button class="btn secondary" id="amPrev">→ הקודמת</button>':''}<button class="btn secondary" id="amSkip">דילוג ←</button></div>`:''}`;
    else h+=amFeedback(id,st);}
  }
  if(!exam&&q.t!=='yb')h+=MLINK(q.t,'ההסבר המלא מהספר – צעד אחר צעד');
  if(!exam&&AQ.unit)h+=`<button class="link" id="amReset" style="align-self:center;font-size:.88rem">↺ לאפס את היחידה ולהתחיל מהשאלה הראשונה</button>`;
  h+=`</div>`;app.innerHTML=h;
  /* binding */
  $('bk').onclick=()=>{if(exam)AQ.paused=amNow();amSaveQ();clearInterval(AMTICK);go({screen:AQ.from||'am'})};
  const g=$('amGuess');if(g)g.oninput=()=>{st.guess=g.value;amSaveQ()};
  const hb=$('amHint');if(hb)hb.onclick=()=>{$('amHintBox').hidden=false;hb.remove()};
  const sh=$('amShow');if(sh)sh.onclick=()=>{st.stage='opts';amSaveQ();draw()};
  const pd=$('amPassD');if(pd)pd.ontoggle=()=>{st.pass=pd.open;amSaveQ()};
  amQNavBind();try{amAutoQ(id,q,st)}catch(e){}try{amUnkMark()}catch(e){}
  app.querySelectorAll('.am-opt[data-k]').forEach(b=>b.onclick=ev=>{if(!exam&&st.done){const j=+b.dataset.k-1,t=String(q.o[j]||'').trim();if(t&&!/\s/.test(t)){amPop(t,'','',amQCtx(q,t)||'');return}amOptPop(q,id,j);return}if(!exam&&ev.target.closest('.ax-ot')){const hit=wordAt(ev.clientX,ev.clientY);if(hit){amPop(hit.w,'','',enSentOf(hit.n,hit.w),st.done?'':'lock');return}}if(st.done)return;const k=+b.dataset.k;st.sel=k;if(st.elim[k])delete st.elim[k];amSaveQ();amRedrawKeep()});
  app.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{const k=+b.dataset.el,r=b.dataset.r;st.elim[k]=st.elim[k]===r?undefined:r;if(!st.elim[k])delete st.elim[k];else if(st.sel===k)st.sel=0;amSaveQ();amRedrawKeep()});
  const ty=$('amTyped');if(ty){ty.oninput=()=>{st.sel=ty.value.trim();amSaveQ();const c=$('amChk');if(c)c.disabled=!st.sel};ty.onkeydown=e=>{if(e.key==='Enter')$('amChk')&&$('amChk').click()}}
  const ck=$('amChk');if(ck)ck.onclick=()=>{if(!st.sel)return;const ms=amNow()-st.seen;
    if(exam){st.ms=(st.ms||0)+ms;st.ans=st.sel;AQ.i++;amSaveQ();draw();window.scrollTo(0,0);return}
    st.done=true;st.ms=ms;st.ok=amRecord(id,st.sel,ms);amSaveQ();draw();
    setTimeout(()=>{const f=document.querySelector('.am-fb');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})},60)};
  /* "לא יודעת" (her request – in every question): counts as a wrong answer and opens the answer page */
  const idk=$('amIdk');if(idk)idk.onclick=()=>{const ms=amNow()-st.seen;st.sel=typeof q.a==='string'?'—':-1;st.idk=1;st.done=true;st.ms=ms;st.ok=amRecord(id,st.sel,ms);amSaveQ();draw();setTimeout(()=>{const f=document.querySelector('.am-verdict');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})},60)};
  const sk=$('amSkip');if(sk)sk.onclick=()=>{st.ms=(st.ms||0)+amNow()-st.seen;AQ.i++;amSaveQ();draw();window.scrollTo(0,0)};
  const pv=$('amPrev');if(pv)pv.onclick=()=>{st.ms=(st.ms||0)+amNow()-st.seen;AQ.i--;aqSt().seen=amNow();amSaveQ();draw();window.scrollTo(0,0)};
  amBindFeedback(id,st);if(q.t==='wr')amWriteBind(id,st);
  const axGo=j=>{if(j<0)return;if(j>=AQ.ids.length){if(exam)return amFinishExam();}st.ms=(st.ms||0)+amNow()-st.seen;AQ.i=j;if(AQ.i<AQ.ids.length)aqSt().seen=amNow();amSaveQ();draw();window.scrollTo(0,0)};
  app.querySelectorAll('[data-axq],[data-axr]').forEach(b=>b.onclick=()=>axGo(+(b.dataset.axq??b.dataset.axr)));
  const axn=$('axNext');if(axn)axn.onclick=()=>axGo(AQ.i+1);
  const axf=$('axFlag');if(axf)axf.onclick=()=>{AQ.flag[AQ.i]=!AQ.flag[AQ.i];amSaveQ();amRedrawKeep()};
  const axi=$('axIns');if(axi)axi.onclick=()=>{AQ.insOpen=!AQ.insOpen;amSaveQ();amRedrawKeep()};
  const rz=$('amReset');if(rz)rz.onclick=()=>favDlg('להתחיל את היחידה מההתחלה? כל השאלות יופיעו שוב בלי תשובות (התשובות הקודמות נשארות בהיסטוריה).','כן, מההתחלה',()=>{const u=AQ.unit,jr=AQ.jr;JRGO=jr||null;amStart(AQ.ids,AQ.name.replace(/ · תיקון$/,''),'learn',AQ.from,AQ.t);AQ.unit=u;amSaveQ()});
  amBindML();
  /* timer */
  clearInterval(AMTICK);const tm=()=>{const el=$('amTm');if(!el){clearInterval(AMTICK);return}
    if(exam){const left=AQ.limit-(amNow()-AQ.t0);if(left<=0){clearInterval(AMTICK);amFinishExam();return}const m=Math.floor(left/6e4),s=Math.floor(left%6e4/1e3);el.textContent='⏱ '+m+':'+String(s).padStart(2,'0');el.classList.toggle('over',left<120e3)}
    else if(!st.done){const s=Math.floor((amNow()-st.seen)/1e3),tg=AMTARGET[q.t];el.textContent='⏱ '+s+' שנ׳';el.classList.toggle('over',s>tg)}
    else{el.textContent='⏱ '+Math.round(st.ms/1e3)+' שנ׳';el.classList.toggle('over',st.ms/1e3>AMTARGET[q.t])}};
  tm();AMTICK=setInterval(tm,1000);
  fitWords(app)}

/* ================= the method, applied to the question on screen =================
   every rule from the method pages (gen / sc / rs / rc / conn / pre / score) appears here where it is used */
function amBreak(w){const e=String(w||'').toLowerCase();if(!AMD||!AMD.px||e.includes(' ')||e.length<5)return '';const PX=wPxMap();
  const ok=b=>[b,b+'e',b.replace(/i$/,'y'),/(.)\1$/.test(b)?b.slice(0,-1):''].some(c=>c&&c.length>=3&&DIX[c]);
  for(const [t,h] of PX.pre)if(e.startsWith(t)&&e.length-t.length>=3&&ok(e.slice(t.length)))return `<bdi>${t}-</bdi> (${esc(h)}) + <bdi>${esc(e.slice(t.length))}</bdi>`;
  for(const [t,h] of PX.suf)if(e.endsWith(t)&&e.length-t.length>=3&&ok(e.slice(0,-t.length)))return `<bdi>${esc(e.slice(0,-t.length))}</bdi> + <bdi>-${t}</bdi> (${esc(h)})`;return ''}
/* the method box under a question: only what this question needs (general tips live in the "השיטה המלאה" button below) */
function amMethodNow(q,cs){const cn=cs.map(c=>`«<bdi>${c.ws.join(', ')}</bdi>» = <b>${c.he}</b> – ${c.tip}`).join('<br>');
  const B=x=>`«<bdi dir="ltr">${esc(x)}</bdi>»`,qq=String(q.q||''),gap=qq.search(/_{3,}/),W=t=>t.toLowerCase().match(/[a-z']+/g)||[];
  const before=gap>=0?W(qq.slice(0,gap)).slice(-2):[],after=gap>=0?W(qq.slice(gap).replace(/^_+/,'')).slice(0,2):[];
  const near=gap>=0?`${before.join(' ')} ____ ${after.join(' ')}`.trim():'';
  const brk=()=>{const br=(q.o||[]).map(o=>[o,amBreak(o)]).filter(x=>x[1]);return br.length?'מילה לא מוכרת בתשובות? מפרקים: '+br.map(([o,b])=>`<bdi dir="ltr">${esc(o)}</bdi> = ${b}`).join(' · '):''};
  let st=[];
  if(q.t==='sc'){
    st.push(cs.length?'<b>הרמז במשפט:</b> '+cn:`<b>אין מילת קישור.</b> הרמז הוא מילה במשפט שההשלמה מתארת או מסבירה – התחילי מהמילים שליד המקום הריק: ${B(near)}.`);
    st.push(brk())}
  else if(q.t==='rs'){
    if(cs.length)st.push('<b>מילות הקישור:</b><br>'+cn+'<br>הקשר הזה חייב להישמר בתשובה הנכונה.');
    const names=[...new Set((qq.match(/(?:^|[^.]\s)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g)||[]).map(x=>x.replace(/^[^A-Z]*/,'')).filter(x=>!/^(The|A|An|In|On|At|Although|However|While|Because|Since|When|If|It|This|That|These|Those|Many|Most|Some)$/.test(x)))];
    if(names.length)st.push('<b>בלוק נשאר בלוק:</b> '+names.slice(0,4).map(B).join(', ')+' – לא צריך להבין, רק לוודא שהם באותו תפקיד בתשובה.');
    const EXT=['always','never','all','only','must','will','every','none','completely','entirely','certainly'];
    const ext=(q.o||[]).map((o,k)=>[k+1,W(o).filter(w=>EXT.includes(w)&&!W(qq).includes(w))]).filter(x=>x[1].length);
    if(ext.length)st.push('<b>חשד להקצנה:</b> '+ext.map(([k,ws])=>`בתשובה ${k} – ${ws.map(B).join(', ')}`).join(' · ')+' – מילים שאין במשפט המקורי.');
    if(!st.length)st.push('אין מילת קישור בולטת – בדקי מי עושה מה למי, והאם התשובה מוסיפה, משמיטה או הופכת משהו.')}
  else if(q.t==='rc'){const k=rcType(q.q),ln=qq.match(/\blines?\s+(\d+)(?:\s*[-–]\s*(\d+))?/i),pa=qq.match(/\b(first|second|third|fourth|last)\s+paragraph|paragraph\s+(\w+)/i);
    st.push(`<b>סוג השאלה: ${RCT[k][0]}.</b> ${RCT[k][1]}`);
    if(ln)st.push(`חזרי ל${ln[2]?'שורות '+ln[1]+'–'+ln[2]:'שורה '+ln[1]} וקראי את כל המשפט – מנקודה עד נקודה.`);else if(pa)st.push(`חזרי ל${B(pa[0])} וקראי אותה.`);
    else if(k==='main'||k==='para')st.push('שאלה כללית – עדיף לפתור אחרי השאלות הספציפיות של הקטע.')}
  else if(q.t==='wf'){const p=before[before.length-1]||'',n=after[0]||'';
    const DET=['the','a','an','his','her','its','their','our','my','your','this','that','these','those','of','some','many','several','most','any','no','each','every'];
    const BE=['is','was','were','are','be','been','being','so','too','very','more','most','quite','rather','seem','seems','seemed','look','looks','become','became','left','remain','remained'];
    const MOD=['to','can','could','will','would','should','must','may','might','not',"don't","didn't",'cannot'];
    const STOP=['of','to','in','that','for','between','with','was','is','were','are','on','at','by','and','from','about','than'];
    const pos=DET.includes(p)?(n&&!STOP.includes(n)?`שם תואר – הוא בא לפני שם העצם ${B(n)}`:'שם עצם (אחרי '+B(p)+')'):BE.includes(p)?`שם תואר או בינוני פעול (אחרי ${B(p)})`:MOD.includes(p)?`פועל בצורת בסיס (אחרי ${B(p)})`:/ly$/.test(n)||['the','a','an','his','her','their'].includes(n)?'כנראה פועל – זה הפועל של המשפט; בדקי זמן ויחיד/רבים':`בדקי מה לפני (${B(p)}) ומה אחרי (${B(n)}) – זה מגלה את סוג המילה`;
    st.push('<b>איזו מילה חסרה:</b> '+pos+'.');
    st.push(`יוצרים אותה מ־<b><bdi dir="ltr">${esc(q.base||'')}</bdi></b> – מילה אחת, בלי מקף, ובודקים איות. צריך את ההפך? un- / dis- / im- / il- / ir- / in-.`)}
  else if(q.t==='gc'){const ws=W(qq),o=(q.o||[]).map(x=>x.toLowerCase());
    const TW={yesterday:'עבר פשוט',ago:'עבר פשוט',last:'עבר פשוט',since:'have + V3 (present perfect)',already:'have + V3',yet:'have + V3',tomorrow:'עתיד',next:'עתיד'};
    const tw=Object.keys(TW).find(x=>ws.includes(x));if(tw)st.push(`<b>מילת זמן:</b> ${B(tw)} → ${TW[tw]}.`);
    if(/by the time/i.test(qq))st.push(`<b>מילת זמן:</b> ${B('by the time')} → מה שקרה קודם: had + V3.`);
    if(/\bif\b|^had\b/i.test(qq)||ws.includes('would'))st.push('<b>משפט תנאי:</b> בדקי איזה סוג – if + עבר ← would; if + had + V3 ← would have + V3.');
    if(o.some(x=>['who','which','where','whose','whom','what','that'].includes(x)))st.push(`<b>מילת זיקה:</b> על מה מדובר לפני המקום הריק – אדם, דבר, מקום או שייכות? (${B(before.join(' '))})`);
    if(o.some(x=>/ing\b/.test(x))&&o.some(x=>/^to\s/.test(x)))st.push(`<b>to או ‎-ing:</b> מה בא לפני המקום הריק? ${B(before.join(' '))} – יש מבנים קבועים (look forward to + ing, too … to).`);
    if(cs.length)st.push('<b>מילות קישור:</b> '+cn);
    if(!st.length)st.push(`התחילי מהמילים שליד המקום הריק: ${B(near)} – מה הן דורשות (נושא יחיד/רבים, פעיל/סביל, מבנה קבוע)?`)}
  else if(q.t==='lc'){const last=String(q.say||'').split(/(?<=[.!?])\s+/).pop()||'',lc=connFind(last);
    st.push(`<b>מי מדבר:</b> ${esc(q.ctx||'')} – על זה יהיה ההמשך.`);
    st.push(lc.length?'<b>המשפט האחרון:</b> '+lc.map(c=>`«<bdi>${c.ws.join(', ')}</bdi>» = ${c.he}`).join(' · ')+' – זה הכיוון של ההשלמה.':'הקשיבי למשפט האחרון: מה הנושא שלו, ומה חסר כדי שיהיה הגיוני?')}
  else if(q.t==='lq'){const t=qq.toLowerCase();
    st.push('<b>מה מחפשים:</b> '+(/^why/.test(t)?'סיבה – הקשיבי ל־because / so / since.':/will .* do|offer|plan|decide|suggest/.test(t)?'מה מישהו יעשה / מציע – בדרך כלל בסוף השיחה.':/according to|what does .* say|mention/.test(t)?'פרט שנאמר – התשובה מנוסחת במילים אחרות.':/problem/.test(t)?'בעיה – מילים כמו unfortunately / but / however.':'הנושא והפרטים שהשאלה שואלת עליהם.'))}
  st=st.filter(Boolean);
  return `<details class="am-meth am-mclosed am-hintq"><summary><span class="hq-i">💡</span><span class="hq-t"><b>רמז לפתרון</b><small>כדאי לפתוח אחרי שחשבת לבד</small></span></summary><ol class="hq-steps">${st.map(x=>`<li>${x}</li>`).join('')}</ol></details>`}

function amMethodFirst(t){
  app.innerHTML=`<div class="screen am-scr">
    <div class="nav"><button class="back" id="bk">יציאה</button><span class="nav-ic">${HOME}</span></div>
    <div class="am-title"><div><h2>לפני שמתחילים: ${AMTN[t]}</h2><p>${esc(AQ.name)} · ${AQ.ids.length} שאלות</p></div></div>
    <div class="am-meth am-m"><h4>🧭 השיטה – ${AMM[t][0]}</h4>${AMM[t][1]}</div>
    <div class="am-cta"><button class="btn" id="amMGo">▶ להתחיל את השאלות</button></div></div>`;
  $('bk').onclick=()=>{amSaveQ();go({screen:AQ.from||'am'})};
  $('amMGo').onclick=()=>{AQ.mseen=Object.assign(AQ.mseen||{},{[t]:1});const s=aqSt();s.seen=amNow();amSaveQ();draw();window.scrollTo(0,0)}}
/* ================= writing task: 90–120 words, judged by Gemini on the exam's two dimensions ================= */
const wcount=t=>(String(t||'').trim().match(/[A-Za-z0-9'’-]+/g)||[]).length;
function promptWrite(q,t){return `You are an examiner for the Israeli AMIRNET English test (writing task, 90–120 words). The student is a Hebrew speaker.
TOPIC: ${q.q}
STUDENT'S TEXT (${wcount(t)} words):
«${t}»
Judge on the test's two dimensions: (1) content and organization – relates to the topic, clear position, logical flow, appropriate linking words, length 90–120 words; (2) grammar and vocabulary – richness (varied words, complex sentences) and accuracy (grammar, spelling, capital letters, punctuation, articles, tenses). A text that is much too short gets a low level.
JSON: {"level":"low" | "medium" | "high","content":{"score":1-5,"note":"one Hebrew sentence"},"language":{"score":1-5,"note":"one Hebrew sentence"},"strengths":["short Hebrew points"],"mistakes":[{"wrong":"exact words from her text","fix":"corrected words","why":"short Hebrew reason"}],"improved":"her text rewritten correctly and a bit richer, 90–120 words, keeping her ideas","tip":"one Hebrew tip for next time"}
${AIHE}`}
function amWriteBox(id,st){const q=AMD.q[id],n=wcount(st.txt),ev=st.ev,col=n<90?'var(--bad)':n>120?'var(--bad)':'var(--ok)';
  let h=`<div dir="ltr" style="text-align:left">${SAYB(q.q,'sm inl')}<span class="hint">Listen to the topic</span></div><textarea class="am-in ax-write" id="axW" dir="ltr" placeholder="Write here (90–120 words)…" ${st.done?'readonly':''}>${esc(st.txt||'')}</textarea>
    <p class="hint" style="margin:0;color:${col}" id="axWc">${n} מילים · היעד 90–120</p>`;
  if(!st.done)return h+(st.busy?'<p class="hint center">⏳ ג׳מיני בודק את החיבור…</p>':st.err?`<p class="hint center">${esc(st.err)}</p>`:'')+`<div class="am-cta"><button class="btn" id="axWGo" ${st.busy?'disabled':''}>בדיקה</button></div>${aiNeedKey()}`;
  const L={low:['נמוך','bad'],medium:['בינוני','mid'],high:['גבוה','ok']}[ev.level]||['—','mid'];
  h+=`<div class="am-verdict ${L[1]==='ok'?'ok':'bad'}"><span>${L[1]==='ok'?'✓':'✎'}</span><b>רמה: ${L[0]}</b></div>
    <div class="am-box"><p><b>תוכן וארגון: ${ev.content&&ev.content.score||'–'}/5</b> – ${bdiEsc(ev.content&&ev.content.note||'')}</p><p style="margin:0"><b>דקדוק ואוצר מילים: ${ev.language&&ev.language.score||'–'}/5</b> – ${bdiEsc(ev.language&&ev.language.note||'')}</p></div>
    ${(ev.strengths||[]).length?`<div class="am-box good"><h4>מה טוב</h4><ul>${ev.strengths.map(x=>`<li>${bdiEsc(x)}</li>`).join('')}</ul></div>`:''}
    ${(ev.mistakes||[]).length?`<div class="am-box why"><h4>✍️ לתקן (${ev.mistakes.length})</h4>${ev.mistakes.map(m=>`<p><s dir="ltr">${esc(m.wrong||'')}</s> ← <b dir="ltr">${esc(m.fix||'')}</b><br><small>${bdiEsc(m.why||'')}</small></p>`).join('')}</div>`:''}
    ${ev.improved?`<div class="am-box"><h4>✅ גרסה משופרת שלך</h4><p dir="ltr" style="text-align:left">${SAYB(ev.improved,'sm inl')}${esc(ev.improved)}</p></div>`:''}
    ${ev.tip?`<div class="am-box"><p style="margin:0">💡 ${bdiEsc(ev.tip)}</p></div>`:''}
    <div class="am-cta"><button class="btn secondary" id="axWAgain">✎ לכתוב שוב</button><button class="btn" id="amNext" data-fb="">${amNextLbl()} ←</button></div>`;
  return h}
function amWriteBind(id,st){const q=AMD.q[id];
  const ta=$('axW');if(ta&&!st.done)ta.oninput=()=>{st.txt=ta.value;const n=wcount(ta.value),c=$('axWc');if(c){c.textContent=n+' מילים · היעד 90–120';c.style.color=n<90||n>120?'var(--bad)':'var(--ok)'}clearTimeout(ta._t);ta._t=setTimeout(amSaveQ,500)};
  const go2=$('axWGo');if(go2)go2.onclick=async()=>{const t=(st.txt||'').trim();if(wcount(t)<5){ta&&ta.focus();return}if(!GKEY()){st.err='צריך מפתח ג׳מיני כדי לבדוק.';return amRedrawKeep()}
    st.busy=1;st.err='';amRedrawKeep();const r=await aiRun('','',null,{prompt:promptWrite(q,t),temp:.2});st.busy=0;
    if(r&&r.j&&r.j.level){st.ev=r.j;st.done=true;st.sel=r.j.level==='low'?'w0':'w1';st.ms=amNow()-st.seen;st.ok=amRecord(id,st.sel,st.ms)}else st.err='הבדיקה לא הצליחה ('+aiWhyText(r&&r.why)+') – אפשר לנסות שוב.';
    amSaveQ();if(S.screen==='amq')amRedrawKeep()};
  const ag=$('axWAgain');if(ag)ag.onclick=()=>{st.done=false;st.ev=null;st.seen=amNow();amSaveQ();amRedrawKeep()}}
function amRedrawKeep(){const y=window.scrollY;draw();window.scrollTo(0,y)}
/* answers that arrive by themselves (Gemini explanations, translations) never redraw the page under her finger (Nov 25, her report: she couldn't scroll after the explanation came – the page was replaced while she was touching / scrolling): wait until the touch and the scroll have stopped, and on the method page replace only the explanation box */
let LTOUCH=0,LSCR=0,LRT=null,LRF=0;
document.addEventListener('touchstart',()=>{LTOUCH=Date.now()},{passive:true,capture:true});
['touchend','touchcancel'].forEach(t=>document.addEventListener(t,e=>{if(!e.touches||!e.touches.length){LTOUCH=0;LSCR=Date.now()}},{passive:true,capture:true}));
addEventListener('scroll',()=>{LSCR=Date.now()},{passive:true});
function amLateRedraw(id,bx){clearTimeout(LRT);if(!bx)LRF=1;if((LTOUCH&&Date.now()-LTOUCH<5000)||Date.now()-LSCR<700){LRT=setTimeout(()=>amLateRedraw(id,!LRF),350);return}
  bx=bx&&!LRF;LRF=0;
  if(S.screen!=='amq'||!AQ||AQ.cur!==id)return;
  const box=$('amMeth');if(box&&bx){const t=document.createElement('div');t.innerHTML=amSolveBox(id);const nb=t.firstElementChild;if(nb&&nb.outerHTML!==box.outerHTML)box.replaceWith(nb);return}
  amRedrawKeep()}
/* ❓ ask Gemini a question about the feedback she got (her request): one box under every Gemini feedback; questions + answers kept on this device (dictAsk) */
let ASKS={};try{ASKS=JSON.parse(localStorage.getItem('dictAsk')||'{}')||{}}catch(e){}
const ASKCTX={},ASKLIVE={};const askSave=()=>{try{const ks=Object.keys(ASKS);ks.slice(0,Math.max(0,ks.length-200)).forEach(k=>delete ASKS[k]);localStorage.setItem('dictAsk',JSON.stringify(ASKS))}catch(e){}};
function askBox(id,ctx){if(!GKEY())return '';ASKCTX[id]=ctx;const L=ASKS[id]||[];
  return `<div class="am-ask" data-askid="${esc(id)}">${L.map((x,i)=>`<div class="am-askq"><p class="am-askt">❓ ${esc(x.q)}</p><p>${x.a?bdiEsc(x.a).replace(/\n/g,'<br>'):ASKLIVE[id+'|'+i]?'⏳ חושבת על תשובה…':`${esc(x.err||'התשובה לא הגיעה.')} <button class="link small-link" data-askre="${i}">לנסות שוב</button>`}</p></div>`).join('')}
    <details class="am-askd"${L.length&&!L[L.length-1].a?'':''}><summary>❓ ${L.length?'לשאול עוד שאלה':'לשאול שאלה על ההערות'}</summary>
    <textarea class="am-in" rows="2" dir="rtl" placeholder="למשל: למה כאן צריך את המילה הזו ולא אחרת?"></textarea><button class="btn secondary" data-askgo>לשאול</button></details></div>`}
function askRun(id,i){const x=(ASKS[id]||[])[i],ctx=ASKCTX[id];if(!x||!ctx)return;const lk=id+'|'+i;ASKLIVE[lk]=1;delete x.err;askSave();amRedrawKeep();
  const prev=(ASKS[id]||[]).slice(0,i).filter(y=>y.a).map(y=>`Q: ${y.q}\nA: ${y.a}`).join('\n');
  const pr=`You are a warm, clear English teacher for a Hebrew-speaking student preparing for the Amirnet exam. Here is the exercise she did and the feedback she got:\n${ctx}\n${prev?`Earlier questions in this conversation:\n${prev}\n`:''}Her question about it: «${x.q}»\nAnswer her question directly in Hebrew – short and clear (2–6 sentences), with a small example when it helps. JSON: {"answer":"..."}\n${AIHE}`;
  Promise.race([aiRun('','',null,{prompt:pr,temp:.4}),new Promise(r=>setTimeout(()=>r(null),30000))]).then(r=>{delete ASKLIVE[lk];const a=r&&r.j&&String(r.j.answer||'').trim();
    if(a)x.a=a;else x.err=r&&r.why==='quota'?'נגמרה המכסה של ג׳מיני להיום.':'לא הצלחתי לקבל תשובה.';askSave();if(S.screen.startsWith('am'))amRedrawKeep()}).catch(()=>{delete ASKLIVE[lk];x.err='לא הצלחתי לקבל תשובה.';askSave();amRedrawKeep()})}
document.addEventListener('click',ev=>{const g=ev.target.closest('[data-askgo],[data-askre]');if(!g)return;const box=g.closest('[data-askid]');if(!box)return;const id=box.dataset.askid;
  if(g.dataset.askre!=null)return askRun(id,+g.dataset.askre);
  const ta=box.querySelector('textarea'),q=ta&&ta.value.trim();if(!q){ta&&ta.focus();return}
  ASKS[id]=(ASKS[id]||[]).concat({q,t:Date.now()});askSave();askRun(id,ASKS[id].length-1)});
function amFinishExam(){AQ.i=AQ.ids.length;AQ.ids.forEach((id,i)=>{const s=AQ.st[i];if(s&&s.ans&&!s.rec){s.rec=1;s.sel=s.ans;s.done=true;s.ok=amRecord(id,s.ans,s.ms)}});
  if(AQ.u){const ok=AQ.ids.filter((id,i)=>AQ.st[i]&&AQ.st[i].ok).length;AMS.ex=AMS.ex||{};AMS.ex[(AQ.b?'b':'')+AQ.u]={ok,t:amNow(),ms:amNow()-AQ.t0};amSave()}
  amSaveQ();draw()}

/* after checking: right/wrong, book translation and explanation, method, why-I-was-wrong, words */
function amQWords(id){const q=AMD.q[id],rows=[],seen=new Set();
  const txt=[q.q.replace(/_{3,}/g,' '),...(q.o||[]),typeof q.a==='string'?q.a:''].join(' ');
  for(const m of txt.match(/[A-Za-z][A-Za-z'\-]*[A-Za-z]/g)||[]){const lw=m.toLowerCase();if(STOP.has(lw)||lw.length<3)continue;const d=dictFind(lw);if(!d||seen.has(d.e.toLowerCase()))continue;seen.add(d.e.toLowerCase());rows.push(d)}
  return rows}
/* where a dictionary word of a question stands for her (her question: what's the difference between the two labels; show words she learned) */
function amDbLabel(d){const es=d.cards.map(c=>AMS.w['c:'+c.id]).concat([AMS.w[wKey(d.e)]]).filter(Boolean);
  const R=es.filter(wInRev),done=es.some(w=>w.st>=WMAST),rev=R.length>0,lrn=es.some(w=>w.st>=1&&lrOf(w)<5),wait=es.some(w=>!w.st);
  if(rev)return R.every(w=>w.kn)?'⭐ כבר ידעת · חזרה לחיזוק':'✓ למדת · בחזרות';if(done)return es.some(w=>wMastered(w))?'✓ למדת':'✓ יודעת';if(lrn)return '📖 בלמידה עכשיו';if(d.cards.every(isY))return '✓ יודעת';if(wait)return '⏳ ממתינה ללמידה';return ''}
function amDbStatus(d){if(d.cards.every(isY))return 'y';if(d.cards.some(c=>AMS.w['c:'+c.id])||AMS.w[wKey(d.e)])return 'w';return ''}
/* restatement (her request): answer → investigation (if wrong) → 🧭 solving by the method → words */
const amHasMeth=q=>!!q&&/^(sc|rs|rc|wf|gc|lc|lq)$/.test(q.t);
function amQPath(st,ok,q){const P=[['res','✓ תשובה'],...(ok?[]:[['why','🔍 חקירה']]),...(amHasMeth(q)?[['meth','🧭 לפי השיטה']]:[]),['words','📚 מילים']];const cur=st.fb||'res',ci=P.findIndex(x=>x[0]===cur);
  return `<div class="am-path">${P.map(([k,t],i)=>`<span class="${i<ci?'done':i===ci?'on':''}">${t}</span>`).join('')}</div>`}

/* 📖 detailed explanation after answering (her request): folded; opened → Gemini explains the sentence word by word and every option, assuming she knows no English; also a correct translation (the book's may be wrong) */

/* fixing a question's Hebrew translation on request (always offered, also after the explanation corrected it) */
/* Dec 20 (her screenshot "לא הצלחתי לבדוק את התרגום עכשיו" – why?): a request she waits for tries again by itself up to 3 times when Gemini doesn't answer
   (after a per-minute limit it waits until a model is free), and a failure says the reason (aiWhyText) */
async function aiTry(opt,onWait){let why='timeout';for(let t=0;t<3;t++){let r=null;try{r=await Promise.race([aiRun('','',null,opt),new Promise(z=>setTimeout(()=>z(null),20000))])}catch(e){}
  if(r&&r.j)return r;why=(r&&r.why)||'timeout';if(why==='quota'||why==='key'||t===2)break;if(onWait)onWait(t+2);
  await new Promise(z=>setTimeout(z,why==='rate'?Math.min(30e3,Math.max(4e3,(typeof gqFreeIn==='function'?gqFreeIn():0)+1e3)):3e3))}return {why}}
const TRWAIT=n=>amToast(`⏳ ג׳מיני עמוס – בודקת שוב לבד (ניסיון ${n} מתוך 3)…`);
const TRFAIL=why=>amToast('לא הצלחתי לבדוק את התרגום: '+aiWhyText(why||'timeout'));
const QTRP={};
function qTrFix(id){const q=AMD.q[id];if(!q||QTRP[id])return;const xai=amXOf(id),qfx=AMAI['qtr|'+id];
  const old=qfx&&qfx.he||(xai&&!xai.err&&xai.book_wrong&&xai.translation)||q.he||'';let en=q.q;if(q.t==='sc'&&typeof q.a!=='string'&&q.o)en=en.replace(/_{2,}/,q.o[q.a-1]);else if(typeof q.a==='string')en=en.replace(/_{2,}/,q.a);
  QTRP[id]=1;amRedrawKeep();
  const pr=`English sentence: "${en}"\nA Hebrew translation of it: "${old}"\nThe student says the translation has a mistake. Check it very carefully: meaning of every word, verb forms, gender, prepositions, numbers, natural Israeli Hebrew. Return the correct, natural Hebrew translation (keep numbers as digits).\nJSON: {"he":"...","changed":true or false,"why":"if changed – a very short Hebrew note on what was wrong"}\n${AIHE}`;
  aiTry({prompt:pr,temp:.1},TRWAIT).then(r=>{delete QTRP[id];const jj=r&&r.j,h=jj&&String(jj.he||'').trim();
    if(h){AMAI['qtr|'+id]={he:h,changed:jj.changed!==false||!!(qfx&&qfx.changed)||!!(xai&&xai.book_wrong),why:jj.why||(qfx&&qfx.why)||'',t:amNow()};amAiSave();amToast(jj.changed===false?'התרגום נבדק – הוא נכון':'✓ התרגום תוקן')}
    else TRFAIL(r&&r.why);amRedrawKeep()}).catch(()=>{delete QTRP[id];TRFAIL();amRedrawKeep()})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-qtrfix]');if(b)qTrFix(b.dataset.qtrfix)});
const XPLO={};
/* the explanations are made ahead (her request – no waiting): the question on screen and the next 3, one after another, in the background */
let XPLQ=[],XPLRUN=0;
/* the question on screen: its explanation and word hints are asked at once, in the foreground – not behind the background queue (Dec 7) */
function amXplNow(id){if(!GKEY()||!AMD||!AMD.q[id])return;XPLQ=XPLQ.filter(x=>x!==id);
  if(!amSolveParts(id)&&!SOLVEERR['s1|'+id])amSolveReq(id).then(r=>{if(r&&r.err)SOLVEERR['s1|'+id]=r.err;if(S.screen==='amq'&&AQ&&AQ.cur===id){const st=AQ.st[AQ.i];if(st&&st.done)amLateRedraw(id,st.fb==='meth')}},()=>{});
  if(!AMAI['xh1|'+id])amWordsReq(id).catch(()=>null)}
function amXplPre(ids){if(!GKEY()||!AMD)return;const need=ids.filter(id=>AMD.q[id]&&(!amSolveParts(id)||!AMAI['xh1|'+id])&&!SOLVEERR['s1|'+id]);/* the ones asked for now go first (the question on screen leads) */XPLQ=need.concat(XPLQ.filter(id=>!need.includes(id)));while(XPLRUN<2&&XPLQ.length){XPLRUN++;amXplNext(1)}}
/* Dec 7: each question also gets, ahead, short hints for every word in it she may not know (amWordsReq) – so a word she marks "לא ידעתי" has its hints at once */
function amWordsCand(q){const T=String(q.q||'')+' '+(q.o||[]).join(' '),seen=new Set(),o=[];(T.toLowerCase().match(/[a-z][a-z'-]{2,}/g)||[]).forEach(w=>{w=w.replace(/'s$/,'');if(w.length<4||STOP.has(w)||seen.has(w))return;seen.add(w);if(wKnownDict(w))return;o.push(w)});return o.slice(0,16)}
const amWordsReq=(id,bg)=>{const q=AMD.q[id],key='xh1|'+id;if(!q||!q.o||AMAI[key])return Promise.resolve(AMAI[key]);const C=amWordsCand(q);if(!C.length){AMAI[key]={words:[],c:[]};return Promise.resolve(AMAI[key])}
  return aiCached(key,promptUnk(q,C).replace('marked words she did not know','may not know these words')+'\nKeep it short: exactly 2 hints per word.',.2,2400,{hedge:6000,cap:40000,bg:bg?1:0}).then(r=>{if(r&&!r.err)r.c=C;const st=S.screen==='amq'&&AQ&&AQ.cur===id&&AQ.st[AQ.i];if(st&&st.done&&(st.unk||[]).length)amLateRedraw(id);return r})};
function amWordsPre(id,k){const a=AMAI['xh1|'+id];if(!a||a.err)return null;return (a.words||[]).find(d=>String(d.en||'').toLowerCase().trim()===k)||null}
/* two questions at a time (Dec 7) */
function amXplNext(own){if(!own){XPLRUN=Math.max(0,XPLRUN-1);return}let id;while((id=XPLQ.shift())&&amSolveParts(id)&&AMAI['xh1|'+id]);if(!id){XPLRUN=Math.max(0,XPLRUN-1);return}
  Promise.all([amSolveReq(id,1),amWordsReq(id,1).catch(()=>null)]).then(([r])=>{if(r&&r.err)SOLVEERR['s1|'+id]=r.err;if(S.screen==='amq'&&AQ&&AQ.cur===id){const st=AQ.st[AQ.i];if(st&&st.done)amLateRedraw(id,st.fb==='meth')}
    if(r&&r.err&&/מכסה/.test(r.err)){XPLQ=[];XPLRUN=Math.max(0,XPLRUN-1);return}setTimeout(()=>amXplNext(1),300)},()=>setTimeout(()=>amXplNext(1),300))}
function promptXpl(q){return `You are teaching a Hebrew-speaking student who knows almost NO English words, for the Amiram English exam. Explain this question after she answered it, in detail, so she understands the sentence and every answer option.
${qText(q)}
Rules: assume she does not know any word. Do NOT give a word-by-word glossary. Keep every field short and clear (1–2 sentences). Sound-alikes: say that an English word sounds like a Hebrew word ONLY when it truly sounds like it when read aloud (a real loanword or near-identical sound, e.g. computer ≈ קומפיוטר, fabric ≈ פבריקה). NEVER say an English word sounds like or resembles its own Hebrew translation (e.g. tents does NOT sound like אוהלים). When there is no real sound-alike, don't invent one – use the other clues. The book's Hebrew translation may contain mistakes – write your own correct, natural Hebrew translation of the full sentence (with the correct answer filled in) and if the book's translation is wrong or inaccurate, say what is wrong in one short line (book_wrong), else empty string. ${q.x?'For a reading question: explain the question sentence, quote the passage sentence(s) where the answer is, and translate them.':''}
JSON: {"translation":"correct Hebrew translation of the sentence${q.x?' / the question':''}","book_wrong":"","understand":["short Hebrew steps: how to read and understand the sentence – its parts, what each part says, connectors and what they tell us, what the gap must mean"],${q.x?'"passage":[{"en":"the passage sentence with the answer","he":"its Hebrew translation"}],':''}"options":[{"en":"option text","he":"Hebrew meaning of the option","ok":true,"why":"Hebrew: why it fits or doesn't fit"}],"answer":"Hebrew: one or two sentences why the correct answer is right","tip":"Hebrew: one thing to remember for next time"}
${AIHE}`}
/* one short request for the whole "how to solve" page (Dec 7, her request – it took too long): translation + reading + method steps + options + why, compact; replaces the two long requests (x5 explanation + m method) */
function promptSolve(q){return `You are an expert Israeli psychometric-exam English teacher. A Hebrew-speaking student who knows almost no English just answered this ${q.t==='sc'?'Sentence Completion':q.t==='rs'?'Restatement':isNT(q.t)?AMEN[q.t]||q.t:q.t==='yb'?'basic English':'Reading Comprehension'} question. Explain it briefly in simple Hebrew.
${qText(q)}
Rules: VERY short – every item one short sentence. No word-by-word glossary. Never invent sound-alikes. The book's translation may be wrong – write your own correct natural Hebrew translation (with the right answer filled in); if the book's is wrong say so in book_wrong (a few words), else "".
JSON: {"translation":"Hebrew translation${q.x?' of the question':''}","book_wrong":"","understand":["2-3 short Hebrew steps: how to read the sentence – its parts and connectors, what the gap / question needs"],${q.x?'"passage":[{"en":"the passage sentence with the answer","he":"its Hebrew"}],':''}"steps":["3-4 short Hebrew method steps for THIS question, quoting the English clue words"],"options":[{"he":"Hebrew meaning of option 1","why":"why it fits / doesn't (short)"},…one per option in order],"answer":"one Hebrew sentence: why the right answer is right","rule":"one short rule to remember"}
${AIHE}`}
/* the explanation and method of a question: the combined answer (s1), or the two older ones */
function s1Parts(q,S1,part){const O=(q.o||[]).slice(0,part?(S1.options||[]).length:99);const x={translation:S1.translation,book_wrong:S1.book_wrong,understand:S1.understand,passage:S1.passage,answer:S1.answer,tip:'',options:O.map((t,i)=>{const o=(S1.options||[])[i]||{};return {en:t,he:o.he||'',ok:i+1===q.a,why:o.why||''}})};return {x,m:{steps:S1.steps,rule:S1.rule},part}}
/* Dec 7 (her request – "find another way"): explanations written ahead and shipped with the questions (src/amxpl/*.json → amiram.json "xp") – shown at once, no Gemini */
function xpS1(q,P){const op=(q.o||[]).map((t,i)=>({he:(P.o||[])[i]||(q.oh||[])[i]||'',why:String((P.w||[])[i]||'').replace(/^✓\s*/,'')}));return {translation:P.t||q.he||'',book_wrong:'',understand:P.u||[],passage:P.p,steps:P.s||[],options:op,answer:P.a||'',rule:P.r||''}}
function amSolveParts(id){const q=AMD.q[id],P=AMD.xp&&AMD.xp[id];if(q&&P)return s1Parts(q,xpS1(q,P));const S1=AMAI['s1|'+id];if(S1&&!S1.err)return s1Parts(q,S1)
  const X=AMAI['x5|'+id],M=AMAI['m|'+id];if(X&&!X.err&&M&&!M.err)return {x:X,m:M};return null}
function amXOf(id){const p=amSolveParts(id);return p&&p.x||(AMAI['x5|'+id]&&!AMAI['x5|'+id].err?AMAI['x5|'+id]:null)}
/* Dec 7 (her request – "find another way", it still took too long): the answer is streamed – what Gemini has written so far is parsed (jsonPart) and shown on the page as it grows */
function jsonPart(s){s=String(s||'');const i=s.indexOf('{');if(i<0)return null;s=s.slice(i);const st=[];let inS=false,es=false,cut=null;
  for(let k=0;k<s.length;k++){const c=s[k];if(inS){if(es)es=false;else if(c==='\\')es=true;else if(c==='"')inS=false;continue}
    if(c==='"')inS=true;else if(c==='{'||c==='[')st.push(c==='{'?'}':']');else if(c==='}'||c===']')st.pop();else if(c===',')cut={p:k,st:st.slice()}}
  const cl=a=>a.slice().reverse().join(''),T=[];T.push((es?s.slice(0,-1):s)+(inS?'"':'')+cl(st));if(cut)T.push(s.slice(0,cut.p)+cl(cut.st));
  for(const t of T){try{const j=JSON.parse(t);if(j&&typeof j==='object')return j}catch(e){}}return null}
const SOLVEPART={};let SOLVEPT=0;
function amSolvePaint(id){if(Date.now()-SOLVEPT<450)return;SOLVEPT=Date.now();if(S.screen!=='amq'||!AQ||AQ.cur!==id)return;const st=AQ.st[AQ.i];if(st&&st.done&&st.fb==='meth'&&$('amMeth'))amLateRedraw(id,1)}
const amSolveReq=(id,bg)=>AMD.xp&&AMD.xp[id]?Promise.resolve(null):aiCached('s1|'+id,promptSolve(AMD.q[id]),.2,1800,{hedge:8000,cap:45000,bg:bg?1:0,onPart:t=>{const j=jsonPart(t);if(j){SOLVEPART[id]=j;amSolvePaint(id)}}});
/* where a marked word sits: in the question / passage, or only in the answer options */
function unkWhere(q,w){const re=new RegExp('\\b'+String(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');const T=AMD&&q.x&&AMD.x[q.x];return re.test(String(q.q||''))||(T&&re.test(String(T.l||T.t||'')))?'sentence':'options'}
const UNKSTY=`Give 2-3 DIFFERENT short hints per word (each one short sentence in plain everyday Hebrew, no grammar / teaching terms), each a different way to reach the meaning without knowing the word, e.g.:
- a clue in the question sentence / passage (another word or idea there that points to the meaning – say it in Hebrew), when the word appears there;
- the word's parts: a prefix / suffix / a shorter English word she may know inside it, with their Hebrew meaning, and what they suggest;
- a familiar everyday Hebrew situation or a well-known loanword / brand that has a REAL link to the meaning (not just the same word in Hebrew letters);
- an opposite or related word in the sentence that helps.
A word that appears ONLY in the answer options: the sentence doesn't help – use the word's parts and everyday links.
Rules: never write the word itself or any form of it in a hint, and never refer to it with a placeholder like "המילה" – phrase each hint so it isn't needed (its parts may appear, e.g. "-ary בסוף"). Every other English word you mention gets its Hebrew in parentheses. Never say it sounds like its own Hebrew spelling ("אורדינרי") – that explains nothing. Do not say whether the word is related to the answer or why an option is wrong.`;
function promptUnk(q,ws){return `A Hebrew-speaking student who knows almost no English marked words she did not know in this exam question. For each word give her hints that would have helped her understand its meaning without knowing it.
${UNKSTY}
${qText(q)}
Marked words (and where each appears): ${ws.map(w=>w+' ('+unkWhere(q,w)+')').join(', ')}
JSON: {"words":[{"en":"the word","hints":["hint 1","hint 2","hint 3"],"meaning":"its meaning here, 1-3 Hebrew words"}]}
${AIHE}`}
/* box 1 (Nov 20, her request): how to understand the words – the words she marked (🔖), the hard words of the sentence and the words of the options, in one box */
/* another explanation of a marked word (Nov 25, her request – "if I don't understand the explanation, give me another one"): each one is kept (AMAI 'xa|<id>|<word>|n') and shown under the first */
const UNKERR={};
function unkAlts(id,w){const o=[];for(let n=1;n<20;n++){const a=AMAI['xa7|'+id+'|'+w+'|'+n];if(!a||a.err)break;o.push(a)}return o}
function promptUnkAlt(q,w,prev){return `A Hebrew-speaking student who knows almost no English did not understand the hints she got for the English word "${w}" (it appears in: ${unkWhere(q,w)}) in this exam question. Give completely different, simpler hints. Do not repeat the earlier hints.
${UNKSTY}
${qText(q)}
Earlier hints she did not understand:
${prev.map((p,i)=>(i+1)+') '+p).join('\n')}
JSON: {"hints":["new hint 1","new hint 2"],"meaning":"its meaning here, 1-3 Hebrew words"}
${AIHE}`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-unkalt]');if(!b)return;const id=b.dataset.unkalt,w=b.dataset.w,q=AMD&&AMD.q[id];if(!q)return;
  const st=AQ&&AQ.st&&AQ.st[AQ.i],U=st&&st.unk||[],base=AMAI['xu8|'+id+'|'+U.slice().sort().join(',')],bw=AMAI['xw1|'+id+'|'+w];
  const first=(base&&!base.err&&(base.words||[]).find(d=>String(d.en||'').toLowerCase().trim()===w))||(bw&&!bw.err&&(bw.words||[])[0]);
  const A=unkAlts(id,w),prev=[first&&(first.hints?first.hints.join(' / '):first.hint||(first.steps?first.steps.join(' '):first.how)),...A.map(a=>a.hints?a.hints.join(' / '):a.hint||(a.steps?a.steps.join(' '):a.how))].filter(Boolean),key='xa7|'+id+'|'+w+'|'+(A.length+1);
  delete UNKERR[id+'|'+w];delete AMAI[key];const p=aiCached(key,promptUnkAlt(q,w,prev),.9);amRedrawKeep();
  p.then(r=>{if(r&&r.err)UNKERR[id+'|'+w]=r.err;amLateRedraw(id)})});
const ELIMN={add:'מידע נוסף',rel:'קשר אחר',ext:'הקצנה',contra:'סותר',miss:'חסר',out:'לא מהקטע / לא נאמר',wrong:'סותר את הקטע / ההקלטה',nq:'לא עונה לשאלה'};
/* after answering (Nov 25, her request): the reason she gave when she ruled an option out */
function elimNote(st,k,q){const r=st&&st.elim&&st.elim[k];if(!r)return '';const right=k===q.a;return `<div class="am-elimd${right?' bad':''}">✗ פסלת: ${esc(ELIMN[r]||r)}${right?' – אבל זו התשובה הנכונה':''}</div>`}
/* hints for one marked word: asked once, as soon as it is marked */
const UNKWE={};function amUnkReq(id,w){const key='xw1|'+id+'|'+w,a=AMAI[key];if(a&&!a.err)return a;if(UNKWE[key])return {err:UNKWE[key]};if(!AIP[key]&&GKEY()&&AMD&&AMD.q[id])aiCached(key,promptUnk(AMD.q[id],[w]),.2,700).then(r=>{if(r&&r.err)UNKWE[key]=r.err;amLateRedraw(id)});return null}
function amUnkBox(id,st){if(!GKEY())return '';const U=st&&st.unk||[],q=AMD.q[id];let ua=null;
  if(U.length){const key='xu8|'+id+'|'+U.slice().sort().join(',');ua=AMAI[key];if(ua&&ua.err)ua=null}
  /* only the words she marked "לא ידעתי את המילה" (her request – no other words in this box); no marks = no box */
  if(!U.length)return '';
  const seen=new Set(),L=[];const noW=(t,w)=>{if(!w)return String(t);const e=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),b=String(w).toLowerCase().replace(/(e|y)$/,''),re=b.length>=4?new RegExp('\\b'+e(b)+'[a-z]*\\b','gi'):new RegExp('\\b'+e(String(w))+'(s|es|ed|ing|ly)?\\b','gi');return String(t).replace(re,'המילה')};
  const hasW=(t,w)=>{const b=String(w||'').toLowerCase().replace(/(e|y)$/,'');return !!b&&String(t).toLowerCase().includes(b.length>=4?b:String(w).toLowerCase())};
  const hw=(d,w)=>{if(d&&Array.isArray(d.hints)&&d.hints.length){let H=d.hints.map(String).filter(x=>x.trim()&&!/\(?המילה\)?/.test(x));const ok=H.filter(x=>!hasW(x,w));H=ok.length?ok:H;return `<ul class="am-uhints">${H.map(x=>`<li>💡 ${bdiEsc(x)}</li>`).join('')}</ul>`}
    return d&&d.hint?' – '+bdiEsc(String(d.hint)):Array.isArray(d&&d.steps)&&d.steps.length?`<ol class="am-usteps">${d.steps.map(x=>`<li>${bdiEsc(String(x))}</li>`).join('')}</ol>`:' – '+bdiEsc(d&&d.how||'')};const hs=d=>Array.isArray(d&&d.steps)&&d.steps.length?d.steps.join(' '):(d&&d.how||'');
  const add=(en,how,mean,mk)=>{const k=String(en||'').toLowerCase().trim();if(!k||seen.has(k))return;seen.add(k);
    const A=unkAlts(id,k),busy=AIP['xa7|'+id+'|'+k+'|'+(A.length+1)],err=UNKERR[id+'|'+k];
    L.push(`<li${mk?' class="mk"':''}><b><bdi dir="ltr">${esc(en)}</bdi></b>${mk?' <small>🔖</small>':''}${how}${mean?` <div class="am-umean">המשמעות: <b>${esc(mean)}</b></div>`:''}${A.map((a,i)=>`<div class="am-unkalt"><small>הסבר אחר${A.length>1?' '+(i+1):''}</small> ${hw(a,k)}${a.meaning?` <span>← ${esc(a.meaning)}</span>`:''}</div>`).join('')}${err?`<div class="hint">${esc(err)}</div>`:''}<div><button class="small-link am-unkre" data-unkalt="${esc(id)}" data-w="${esc(k)}" ${busy?'disabled':''}>${busy?'⏳ מכינה הסבר אחר…':'🔄 לא הבנתי – הסבר אחר'}</button></div></li>`)};
  /* Dec 7 (her request – it took too long): one small request per word, started the moment she marks it (while she is still answering), so it is ready after answering; an older combined answer (xu8) is used when it exists */
  U.forEach(w0=>{const k=String(w0).toLowerCase().trim(),old=ua&&(ua.words||[]).find(d=>String(d.en||'').toLowerCase().trim()===k);if(old){add(k,hw(old,k),old.meaning,1);return}
    const pw=amWordsPre(id,k);if(pw){add(k,hw(pw,k),pw.meaning,1);return}
    const pre=AMAI['xh1|'+id],waitPre=AIP['xh1|'+id]&&amWordsCand(q).includes(k);
    const r=waitPre?null:amUnkReq(id,k),d=r&&!r.err&&(r.words||[])[0];if(d){add(k,hw(d,k),d.meaning,1);return}
    /* Dec 7 (her request – still too slow): until Gemini's hints arrive, the hints we already have show at once (her association / the dictionary tip without the meaning / the word's parts) */
    const f=dictFind(k),loc=(typeof wordHints==='function'?wordHints(k):[]).slice(0,3),lh=loc.length?`<ul class="am-uhints">${loc.map(x=>`<li>💡 ${x.html?x.t:bdiEsc(x.t)}</li>`).join('')}</ul>`:'';
    add(k,lh+(r&&r.err?` <span class="hint">${esc(r.err)}</span>`:loc.length?'':' <span class="hint">⏳ מכינה רמזים…</span>'),f?f.h.slice(0,3).join(' / '):'',1)});
  const wait=false;
  if(!L.length&&!wait)return '';
  return `<div class="am-box am-xpl am-unkbox"><h5 style="margin-top:0">🔤 איך מבינים את המילים</h5>${L.length?`<ul class="am-xopts">${L.join('')}</ul>`:''}${wait?'<p class="hint">⏳ מכינה הסבר למילים…</p>':''}${ua&&ua.err?`<p class="hint">${esc(ua.err)}</p>`:''}</div>`}
function amXplBox(id){if(!GKEY())return '';const q=AMD.q[id],key='x5|'+id,ai=AMAI[key],open=!!XPLO[id];
  let b='';
  if(open&&!ai&&!AIP[key]){const p=aiCached(key,promptXpl(q),.2);p.then(()=>{if(S.screen==='amq'&&AQ.cur===id)amRedrawKeep()})}
  if(ai&&!ai.err){const L=(a,f)=>(a||[]).map(f).join('');
    const outer=q.he&&/^(sc|wf|gc)$/.test(q.t);/* the translation box above already shows the corrected one */
    if(!outer){b+=ai.translation?`<h5>תרגום ${q.x?'השאלה':'המשפט'}</h5><p>${bdiEsc(ai.translation)}</p>`:'';b+=''}
    b+=(ai.understand||[]).length?`<h5>איך מבינים את המשפט</h5><ol>${L(ai.understand,x=>`<li>${bdiEsc(x)}</li>`)}</ol>`:'';
    b+=(ai.passage||[]).length?`<h5>איפה התשובה בקטע</h5>${L(ai.passage,x=>`<p dir="ltr" class="en">${esc(x.en||'')}</p><p>${bdiEsc(x.he||'')}</p>`)}`:'';
    b+=(ai.options||[]).length?`<h5>התשובות</h5><ul class="am-xopts">${L(ai.options,(o,i)=>`<li class="${o.ok?'ok':''}"><b>(${i+1}) <bdi dir="ltr">${esc(o.en||'')}</bdi></b> = ${esc(o.he||'')} ${o.ok?'✓':'✗'}<br><span>${bdiEsc(o.why||'')}</span></li>`)}</ul>`:'';
    b+=ai.answer?`<h5>למה זו התשובה</h5><p>${bdiEsc(ai.answer)}</p>`:'';
    b+=ai.tip?`<p><b>📌 ${bdiEsc(ai.tip)}</b></p>`:'';
    b+=askBox('xpl|'+id,qText(q)+'\nDetailed explanation she got: '+JSON.stringify(ai).slice(0,2500));
  }else if(ai&&ai.err)b+=`<p class="hint">${esc(ai.err)}</p><button class="btn secondary" data-xplre="${esc(id)}">🔄 לנסות שוב</button>`;
  else b+=`<p class="hint">⏳ ההסבר כמעט מוכן…</p>`;
  return `<details class="am-box am-xpl" data-xpl="${esc(id)}" ${open?'open':''}><summary>🧭 איך פותרים את השאלה – הסבר מפורט</summary>${open?b:''}</details>`}
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.matches||!d.matches('details.am-xpl'))return;const id=d.dataset.xpl;const was=!!XPLO[id];XPLO[id]=d.open;if(d.open&&!was)amRedrawKeep()},true);
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('[data-xplfix]');if(f){XPLO[f.dataset.xplfix]=true;amRedrawKeep();return}const b=e.target.closest&&e.target.closest('[data-xplre]');if(!b)return;delete AMAI['x5|'+b.dataset.xplre];amAiSave();amRedrawKeep()});
function amFeedback(id,st){const q=AMD.q[id],ok=amIsOk(q,st.sel);
  let h=amQPath(st,ok,q)+`<div class="am-verdict ${ok?'ok':'bad'}"><span>${ok?'✓':'✗'}</span><b>${ok?'נכון!':typeof q.a==='string'?'לא נכון':'לא נכון – התשובה הנכונה: ('+q.a+')'}</b></div>`;
  const xai=amXOf(id),qfx=AMAI['qtr|'+id],xfix=xai&&!xai.err&&xai.book_wrong&&xai.translation;
  const heNow=qfx&&qfx.he||(xfix?xai.translation:q.he),fixed=!!(qfx&&qfx.he&&qfx.changed!==false)||!!xfix,why=qfx&&qfx.he?qfx.why:xfix?xai.book_wrong:'';
  const heBox=(t)=>`<div class="am-box good"><h4>${t}</h4><p>${bdiEsc(heNow)}</p>${GKEY()?`<button class="small-link" data-qtrfix="${esc(id)}" style="background:none;border:0;padding:0;color:var(--muted);font-size:.8rem">${QTRP[id]?'⏳ בודקת את התרגום…':'⚠️ יש טעות בתרגום? לתקן'}</button>`:''}</div>`;
  if(q.t==='sc'&&q.he)h+=heBox('תרגום המשפט');
  if(q.t==='rs'&&q.he)h+=`<div class="am-box"><h4>המשפט המקורי בעברית</h4><p>${esc(q.he)}</p><p class="hint" style="margin:0">ליד כל תשובה למעלה: התרגום שלה וההסבר מהספר.</p></div>`;
  if((q.t==='wf'||q.t==='gc')&&q.he)h+=heBox('תרגום המשפט');
  if(q.t==='lq'&&q.he)h+=`<div class="am-box"><h4>השאלה בעברית</h4><p>${esc(q.he)}</p></div>`;
  h+=amUnkBox(id,st);if(!amHasMeth(q))h+=amXplBox(id);
  if(q.ex)h+=`<div class="am-box"><h4>📗 ההסבר</h4><div class="exl">${esc(q.ex)}</div></div>`;
  h+=EXB(!ok?'הטעות מטופלת עכשיו, לא מחכה לאחר כך: הכפתור למטה ממשיך ל<b>חקירת הטעות</b>, אחריה <b>איך פותרים לפי השיטה</b>, ואז <b>המילים מהשאלה</b>.':'הכפתור למטה ממשיך ל<b>איך פותרים לפי השיטה</b> – גם כשצדקת, כדי לוודא שזה לא היה מזל – ואז <b>המילים מהשאלה</b>.');
  h+=`<div class="am-cta">${AQ.i?'<button class="btn secondary" id="amPrev2" aria-label="השאלה הקודמת">→</button>':''}<button class="btn" id="amNext" data-fb="${!ok?'why':amHasMeth(q)?'meth':'words'}">${!ok?'🔍 לחקור את הטעות':amHasMeth(q)?'🧭 פתרון לפי השיטה':'📚 המילים מהשאלה'} ←</button></div>`;
  return h}
function amNextLbl(){return AQ.i+1<AQ.ids.length?'לשאלה הבאה':'סיום'}
function amFbPage(id,st){const q=AMD.q[id],ok=amIsOk(q,st.sel);
  const mine=typeof q.a==='string'?st.sel:q.o[st.sel-1],right=typeof q.a==='string'?q.a:q.o[q.a-1];
  let h=amQPath(st,ok,q);
  if(st.fb==='why'){
    h+=`<div class="am-vs"><div class="bad"><small>בחרת</small><bdi dir="ltr">${esc(mine||'')}</bdi></div><div class="ok"><small>הנכונה</small><bdi dir="ltr">${esc(right||'')}</bdi></div></div>`;
    h+=EXB('3 צעדים: <b>1</b> סמני מה קרה, <b>2</b> לחצי "לנתח" לקבל הסבר אישי, <b>3</b> שמרי לקח במשפט אחד (נשמר ב"הלקחים שלי").');
    h+=amWhyBox(id,st);
    if(!amHasMeth(q))h+=amMethodBox(id);
    h+=`<div class="am-cta"><button class="btn secondary" id="amBackRes">→</button><button class="btn" id="amNext" data-fb="${amHasMeth(q)?'meth':'words'}">${amHasMeth(q)?'🧭 פתרון לפי השיטה':'📚 המילים מהשאלה'} ←</button></div>`}
  else if(st.fb==='meth'){
    if(q.t!=='rc'&&q.t!=='yb'){const cs=connFind(q.q);if(cs.length)h+=`<div class="am-box"><h4>🔗 מילות הקישור במשפט</h4>${cs.map(c=>`<p>«<bdi>${c.ws.join(', ')}</bdi>» – <b>${c.he}</b>: ${c.tip}</p>`).join('')}</div>`}
    if(q.t==='rc'){const k=rcType(q.q);h+=`<div class="am-box"><h4>📖 סוג השאלה: ${RCT[k][0]}</h4><p>${RCT[k][1]}</p></div>`}
    h+=amSolveBox(id);
    h+=`<div class="am-cta"><button class="btn secondary" id="amBackRes">→</button><button class="btn" id="amNext" data-fb="words">📚 המילים מהשאלה ←</button></div>`}
  else{h+=EXB('מילים מהשאלה. מילה מהמילון: <b>⏩ למידה בקרוב</b> מכניס אותה לתור – היא תגיע בשלב המילים החדשות הבא, לפני שאר המילים. ליד מילה כתוב איפה היא אצלך: ⏳ ממתינה ללמידה (בתור, עוד לא התחלת) · 📖 בלמידה עכשיו (בסבבים) · ✓ למדת · בחזרות · ✓ למדת · ✓ יודעת (סימנת במילון). מילה שלא במילון: <b>למילון</b> מוסיף אותה ל"מילים שהוספתי", היא נכנסת למילון כמו כל מילה אחרת, ונבחרת ללמידה לפי אותם תנאים.');h+=amWordsBox(id);
    h+=`<div class="am-cta"><button class="btn secondary" id="amBackRes">→</button><button class="btn" id="amNext" data-fb="">${amNextLbl()} ←</button></div>`}
  return h}
function amWhyBox(id,st){const q=AMD.q[id],a=AMS.a[id]||{},key='why|'+id+'|'+st.sel,ai=AMAI[key],why=st.why&&st.why.length?st.why:(a.r||[]);
  const lsK=id+'|'+st.sel,ls=(AMS.ls||{})[lsK];
  let h=`<div class="am-box why" id="amWhy"><h4>1 · מה קרה לך כאן?</h4><p class="hint" style="margin:0">סמני (אפשר כמה) – זה מה שיבנה את "הטעויות הנפוצות שלך".</p>
    <div class="am-why">${WHY.map(([k,l])=>`<button data-why="${k}" aria-pressed="${why.includes(k)}">${l}</button>`).join('')}</div>
    <textarea class="am-in" id="amNote" placeholder="מה חשבתי כשבחרתי בתשובה הזו? (לא חובה)">${esc(st.note||a.n||'')}</textarea></div>
    <div class="am-box" id="amAna"><h4>2 · הניתוח</h4>`;
  if(ai&&!ai.err)h+=`<p class="am-tag">${esc(ai.title||'')}</p>
      ${ai.why_wrong?`<p><b>למה בחירתך לא נכונה:</b> ${bdiEsc(ai.why_wrong)}</p>`:''}${ai.why_right?`<p><b>למה הנכונה נכונה:</b> ${bdiEsc(ai.why_right)}</p>`:''}
      ${ai.method?`<p><b>🧭 מה היה מציל אותי:</b> ${bdiEsc(ai.method)}</p>`:''}${askBox(key,`Exam question (${AMTN[q.t]||q.t}): ${q.q}\nOptions: ${(q.o||[]).map((o,i)=>(i+1)+') '+o).join(' | ')}\nRight answer: ${q.a}) ${(q.o||[])[q.a-1]||''}\nHer answer: ${st.sel}) ${(q.o||[])[st.sel-1]||''}\nAnalysis she got: ${ai.title||''} – why her choice is wrong: ${ai.why_wrong||''} – why the right one is right: ${ai.why_right||''} – method: ${ai.method||''}`)}`;
  else if(ai&&ai.err)h+=`<p class="hint">${esc(ai.err)}</p>`;
  else if(!AIP[key])h+=`<p class="hint" style="margin:0">ג׳מיני ינתח את הטעות לפי מה שסימנת: למה התשובה שלך לא נכונה, ואיזה שלב בשיטה היה מונע אותה.</p>`;
  h+=AIP[key]?`<p class="hint">⏳ מנתחת את הטעות…</p>`:`<button class="btn secondary" id="amWhyGo">${ai&&!ai.err?'🔄 ניתוח מחדש':'🧠 לנתח את הטעות'}</button>${aiNeedKey()}`;
  h+=`</div><div class="am-box good"><h4>3 · הלקח שלי</h4><p class="hint" style="margin:0">משפט אחד שתזכרי בפעם הבאה. נשמר ב"הלקחים שלי".</p>
    <textarea class="am-in" id="amLesson" placeholder="לדוגמה: אם יש although – ההשלמה הפוכה לחלק השני">${esc(ls?ls.r:(ai&&ai.rule)||'')}</textarea>
    <button class="btn ${ls?'secondary':''}" id="amLsSave">${ls?'✓ נשמר · לעדכן':'📝 לשמור את הלקח'}</button></div>`;
  return h}
/* one page for "how to solve" (Nov 25, her request – the detailed explanation and the method page repeated each other): the method page shows the detailed explanation's translation / reading / passage, then the method steps, then each option once (the explanation's richer list, the method's as fallback), why the answer is right, the rule + tip, and one question box */
/* seconds counter on waiting lines (her request): any [data-secs=<start ms>] shows the seconds since then */
const SOLVET={},SOLVEERR={};
/* Dec 17 (her report: "25 שנ׳" never moved and no retry came): the translation check's retry is driven by this ticker from the saved time (WS.res.until),
   read fresh each second – it used to be a setTimeout that checked the same session object, which a sync replaces, and iPhone pauses timers in the background */
setInterval(()=>{document.querySelectorAll('[data-left]').forEach(e=>{const v=String(Math.max(0,Math.ceil((+e.dataset.left-Date.now())/1000)));if(e.textContent!==v)e.textContent=v});
  try{const R=typeof WS!=='undefined'&&WS&&WS.res;if(!R||!R.pend||!R.until||R.ai||Date.now()<R.until||S.screen!=='amwl')return;const key=WS.list[WS.i],w=AMS.w[key];if(!w||TRLIVE[key])return;
    R.until=0;R.wait='';TRLIVE[key]=1;wSave();amRedrawKeep();trCheck(w,R.typed,{en:R.en,he:R.he},key)}catch(e){}},1000);
setInterval(()=>{document.querySelectorAll('[data-secs]').forEach(e=>{const v=String(Math.floor((Date.now()-+e.dataset.secs)/1000));if(e.textContent!==v)e.textContent=v})},1000);
/* when Gemini can't answer (quota / error), the method page still shows what exists without it (her request): the book's translation, the computed method steps for this question, every option with the book's note and ✓ on the answer, the book's explanation */
function amSolveOffline(q,id,noX,noM,quiet){if(!q)return '';let o='';
  if(noX){const tr=(AMAI['qtr|'+id]||{}).he||q.he;if(tr)o+=`<h5>תרגום ${q.x?'השאלה':'המשפט'} (מהספר)</h5><p>${bdiEsc(tr)}</p>`}
  if(noM){let m='';try{m=(amMethodNow(q,q.t==='rc'?[]:connFind(q.q||''))||'').match(/<ol class="hq-steps">[\s\S]*?<\/ol>/)}catch(e){}if(m&&m[0]&&!/<ol class="hq-steps"><\/ol>/.test(m[0]))o+=`<h5>הצעדים לפי השיטה</h5>${m[0].replace('hq-steps','')}`}
  if(noX&&(q.o||[]).length){const sst=AQ&&AQ.cur===id?AQ.st[AQ.i]:null;o+=`<h5>התשובות</h5><ul class="am-xopts">${q.o.map((t,i)=>`<li class="${i+1===q.a?'ok':''}"><b>(${i+1}) <bdi dir="ltr">${esc(t)}</bdi></b>${q.oh&&q.oh[i]?' = '+esc(q.oh[i]):''} ${i+1===q.a?'✓':'✗'}${elimNote(sst,i+1,q)}</li>`).join('')}</ul>`}
  if(noX&&q.ex)o+=`<h5>ההסבר מהספר</h5><p>${bdiEsc(q.ex)}</p>`;
  if(quiet)return o;
  return o?`<div class="am-offl"><p class="hint">${noX&&noM?'ג׳מיני לא זמין כרגע – בינתיים מה שיש בלי ג׳מיני:':'חלק מההסבר לא הוכן – בינתיים מה שיש בלי ג׳מיני:'}</p>${o}</div>`:''}
function amSolveBox(id){const q=AMD.q[id],sk='s1|'+id,P=amSolveParts(id)||(AIP[sk]&&SOLVEPART[id]&&SOLVEPART[id].translation?s1Parts(q,SOLVEPART[id],1):null);
  if(GKEY()&&S.screen==='amq'&&!P&&!AIP[sk]&&!SOLVEERR[sk])amSolveReq(id).then(r=>{if(r&&r.err)SOLVEERR[sk]=r.err;amLateRedraw(id,1)});
  if(!GKEY())return `<div class="am-box"><h4>🧭 פתרון לפי השיטה</h4>${aiNeedKey()}${amSolveOffline(q,id,1,1,1)}</div>`;
  /* Dec 7 (her request – no waiting): until Gemini's explanation is ready, the explanation made from the book (translation, method steps for this question, every option, the book's explanation) shows at once; Gemini's replaces it by itself when it arrives */
  if(!P){const er=SOLVEERR[sk]||(AMAI[sk]&&AMAI[sk].err);return `<div class="am-box am-xpl" id="amMeth"><h4>🧭 פתרון לפי השיטה</h4>${amSolveOffline(q,id,1,1,1)}${er?`<p class="hint">ההסבר המפורט לא הוכן – ${esc(er)}</p><button class="btn secondary" data-solvere="${esc(id)}">🔄 לנסות שוב</button>`:`<p class="hint am-solvew">⏳ הסבר מפורט יותר בדרך – יופיע כאן לבד</p>`}</div>`}
  const x=P.x,m=P.m,L=(a,f)=>(a||[]).map(f).join(''),xe=0,me=0;
  let b='';
  if(x&&x.translation)b+=`<h5>תרגום ${q.x?'השאלה':'המשפט'}</h5><p>${bdiEsc(x.translation)}</p>`;
  if(x&&(x.understand||[]).length)b+=`<h5>איך מבינים את המשפט</h5><ol>${L(x.understand,t=>`<li>${bdiEsc(t)}</li>`)}</ol>`;
  if(x&&(x.passage||[]).length)b+=`<h5>איפה התשובה בקטע</h5>${L(x.passage,t=>`<p dir="ltr" class="en">${esc(t.en||'')}</p><p>${bdiEsc(t.he||'')}</p>`)}`;
  if(m&&(m.steps||[]).length)b+=`<h5>הפתרון לפי השיטה, צעד אחר צעד</h5><ol>${L(m.steps,t=>`<li>${bdiEsc(t)}</li>`)}</ol>`;
  const sst=AQ&&AQ.cur===id?AQ.st[AQ.i]:null;
  if(x&&(x.options||[]).length)b+=`<h5>התשובות</h5><ul class="am-xopts">${L(x.options,(o,i)=>`<li class="${o.ok?'ok':''}"><b>(${i+1}) <bdi dir="ltr">${esc(o.en||'')}</bdi></b> = ${esc(o.he||'')} ${o.ok?'✓':'✗'}<br><span>${bdiEsc(o.why||'')}</span>${elimNote(sst,i+1,q)}</li>`)}</ul>`;
  else if(m&&(m.options||[]).length)b+=`<h5>התשובות</h5><ul>${L(m.options,(t,i)=>`<li>(${i+1}) ${bdiEsc(String(t).replace(/^\(?\d\)?\s*[-–:.]?\s*/,''))}</li>`)}</ul>`;
  if(x&&x.answer)b+=`<h5>למה זו התשובה</h5><p>${bdiEsc(x.answer)}</p>`;
  if(m&&m.rule)b+=`<p><b>📌 ${bdiEsc(m.rule)}</b></p>`;
  if(x&&x.tip&&!(m&&m.rule===x.tip))b+=`<p><b>💡 ${bdiEsc(x.tip)}</b></p>`;
  if(xe||me){const off=amSolveOffline(q,id,!x,!m);if(off)b=(b?b:'')+off}
  if(xe||me)b+=`<p class="hint">${xe&&me?'ההסבר לא הוכן':xe?'הוכן רק חלק מההסבר (הצעדים לפי השיטה). התרגום, ההסבר של כל תשובה ולמה זו התשובה לא הוכנו':'הוכן רק חלק מההסבר. הצעדים לפי השיטה לא הוכנו'} – ${esc(xe||me)}</p><button class="btn secondary" data-solvere="${esc(id)}">🔄 לנסות שוב</button>`;
  if(P.part)b+=`<p class="hint am-solvew">⏳ ממשיכה לכתוב…</p>`;else if(x||m)b+=askBox('xpl|'+id,qText(q)+'\nExplanation she got: '+JSON.stringify({x,m}).slice(0,2800));
  return `<div class="am-box am-xpl" id="amMeth"><h4>🧭 פתרון לפי השיטה</h4>${b}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-solvere]');if(!b)return;const id=b.dataset.solvere;['s1|','x5|','m|'].forEach(k=>{const a=AMAI[k+id];if(a&&a.err)delete AMAI[k+id];delete SOLVEERR[k+id]});delete SOLVET[id];amAiSave();amRedrawKeep()});
function amMethodBox(id){const q=AMD.q[id],key='m|'+id,ai=AMAI[key];
  if(!ai&&!AIP[key]&&GKEY()&&S.screen==='amq'){const p=aiCached(key,promptMethod(q),.2);p.then(()=>{if(S.screen==='amq'&&AQ.cur===id)amRedrawKeep()})}
  let h=`<div class="am-box" id="amMeth"><h4>🧭 פתרון לפי השיטה</h4>`;
  if(ai&&!ai.err)h+=`<ol>${(ai.steps||[]).map(s=>`<li>${bdiEsc(s)}</li>`).join('')}</ol>${(ai.options||[]).length?`<p style="margin-top:6px"><b>התשובות:</b></p><ul>${ai.options.map((s,i)=>`<li>(${i+1}) ${bdiEsc(String(s).replace(/^\(?\d\)?\s*[-–:.]?\s*/,''))}</li>`).join('')}</ul>`:''}${ai.rule?`<p><b>📌 ${bdiEsc(ai.rule)}</b></p>`:''}`;
  else h+=(ai&&ai.err?`<p class="hint">${esc(ai.err)}</p>`:'')+(AIP[key]?`<p class="hint">⏳ מכינה הסבר צעד אחר צעד…</p>`:`<button class="btn secondary" id="amMethGo">הסבר צעד אחר צעד</button>${aiNeedKey()}`);
  return h+'</div>'}
function amWordRow(e,he,src){const k=wKey(e),inW=AMS.w[k],kn=!inW&&wKnownDict(e);
  return `<div class="am-wrow"><button class="spk" data-amsay="${esc(e)}" aria-label="השמעה" style="width:34px;height:34px">${SPK}</button><span class="e">${esc(e)}</span><span class="h">${esc(he||'')}${kn?' · <b style="color:var(--ok)">✓ יודעת</b>':''}</span><button class="${inW?'in':''}" data-wadd="${esc(e)}" data-wh="${esc(he||'')}" data-wsrc="${src}">${inW?'✓ בסדנה':'➕ ללמוד'}</button></div>`}
/* words of this question: her glosses from the book, the options (sentence completion), and words she added */
/* words of a question: dictionary words say so ("📘 במילון", with "⏩ ללמידה בקרוב" to bring them first in the queue); other words can be added to her dictionary ("📝 מילים שהוספתי") or added and queued (her requests) */
function amQCtx(q,e){return q?(q.t==='rc'?amSentenceWith(q,e):q.t==='sc'&&typeof q.a!=='string'?q.q.replace(/_{3,}/g,q.o[q.a-1]):q.q):''}
function amQNew(id){const q=AMD.q[id],out=[],seen=new Set();const txt=[q.q.replace(/_{3,}/g,' '),...(q.o||[]),typeof q.a==='string'?q.a:''].join(' ');
  for(const m of txt.match(/[A-Za-z][A-Za-z'\-]*[A-Za-z]/g)||[]){if(/^[A-Z]/.test(m))continue;const lw=m.toLowerCase();if(STOP.has(lw)||lw.length<3||seen.has(lw)||dictFind(lw))continue;seen.add(lw);out.push(lw)}return out.slice(0,20)}
const UWP={};
function amWordsBox(id){if(!id||!AMD)return '';const q=AMD.q[id],R=amQWords(id),N=amQNew(id),add=R.filter(d=>!amDbStatus(d)).length;
  const need=N.filter(e=>!TRX[e+'|'+amQCtx(q,e).trim()]&&!UWP[e+'|'+id]);
  if(need.length){need.forEach(e=>UWP[e+'|'+id]=1);Promise.all(need.map(e=>amTrans(e,amQCtx(q,e)).catch(()=>null))).then(()=>{amLateRedraw(id)})}
  /* each meaning can be marked on its own (her request): ✓ = she knows it (dictionary ✓, out of the learning), ✗ = she doesn't (dictionary ✗, a learned meaning goes back to learning later) */
  const km=c=>`<div class="am-wm"><span class="mh">${esc(c.h[0])}</span><span class="mb"><button class="am-sb ok${isY(c)?' on':''}" data-kmy="${esc(c.id)}" aria-pressed="${isY(c)}">✓ יודעת</button><button class="am-sb bad${isN(c)?' on':''}" data-kmn="${esc(c.id)}" aria-pressed="${isN(c)}">✗ לא יודעת</button></span></div>`;
  const rowD=d=>`<div class="am-wl am-wlk"><span class="e" dir="ltr">${esc(d.e)}</span><span class="a">${(()=>{const L=amDbLabel(d);return L?`<small>${L}</small>`:`<small>במילון</small> <button class="am-sb" data-dbadd="${esc(d.e)}">⏩ למידה בקרוב</button>`})()}</span>${d.cards.map(km).join('')}</div>`;
  const rowN=e=>{const t=TRX[e+'|'+amQCtx(q,e).trim()],h=t&&t.h||'';return `<div class="am-wl"><span class="e" dir="ltr">${esc(e)}</span><span class="h">${h?esc(h):'…'}</span><span class="a"><button class="am-sb" data-uwadd="${esc(e)}" ${h?'':'disabled'}>למילון</button></span></div>`};
  return `<div class="am-box am-wordsbox"><h4>מילים מהשאלה</h4>${R.length?`<div class="am-wls">${R.map(rowD).join('')}</div>`:''}
    ${N.length?`<h5 class="am-wlh">לא במילון</h5><div class="am-wls">${N.map(rowN).join('')}</div>`:''}
    ${!R.length&&!N.length?'<p class="hint" style="margin:0">אין בשאלה מילים חדשות.</p>':''}</div>`}
function amBindFeedback(id,st){const q=AMD.q[id];
  const nx=$('amNext');if(nx)nx.onclick=()=>{const f=nx.dataset.fb;if(f){st.fb=f;amSaveQ();draw();window.scrollTo(0,0);
      if(f==='why'&&GKEY()&&!AMAI['why|'+id+'|'+st.sel]){}return}
    st.fb='';AQ.i++;if(AQ.i<AQ.ids.length)aqSt().seen=amNow();amSaveQ();draw();window.scrollTo(0,0)};
  const br=$('amBackRes');if(br)br.onclick=()=>{const ok=amIsOk(q,st.sel);st.fb=st.fb==='words'&&amHasMeth(q)?'meth':(st.fb==='words'||st.fb==='meth')?(ok?'':'why'):'';amSaveQ();draw();window.scrollTo(0,0)};
  const lsb=$('amLsSave');if(lsb)lsb.onclick=()=>{const v=($('amLesson').value||'').trim();if(!v)return;AMS.ls=AMS.ls||{};AMS.ls[id+'|'+st.sel]={id,r:v,w:(st.why||[]).slice(),t:amNow()};amSave();amRedrawKeep()};
  const pv=$('amPrev2');if(pv)pv.onclick=()=>{AQ.i--;amSaveQ();draw();window.scrollTo(0,0)};
  app.querySelectorAll('[data-why]').forEach(b=>b.onclick=()=>{const k=b.dataset.why;st.why=st.why&&st.why.length?st.why:((AMS.a[id]||{}).r||[]).slice();
    st.why=st.why.includes(k)?st.why.filter(x=>x!==k):[...st.why,k];const a=AMS.a[id]=AMS.a[id]||{h:[]};a.r=st.why;a.t=amNow();amSave();amSaveQ();b.setAttribute('aria-pressed',st.why.includes(k))});
  const nt=$('amNote');if(nt)nt.oninput=()=>{st.note=nt.value;const a=AMS.a[id]=AMS.a[id]||{h:[]};a.n=nt.value;a.t=amNow();clearTimeout(nt._t);nt._t=setTimeout(amSave,600);amSaveQ()};
  const wg=$('amWhyGo');if(wg)wg.onclick=()=>{const key='why|'+id+'|'+st.sel;delete AMAI[key];const p=aiCached(key,promptWhy(q,st.sel,st.why||[],st.note||''),.3);amRedrawKeep();p.then(()=>{if(S.screen==='amq'&&AQ.cur===id)amRedrawKeep()})};
  const mg=$('amMethGo');if(mg)mg.onclick=()=>{const key='m|'+id;delete AMAI[key];const p=aiCached(key,promptMethod(q),.2);amRedrawKeep();p.then(()=>{if(S.screen==='amq'&&AQ.cur===id)amRedrawKeep()})};
  amBindWordBtns(id)}
/* mark one meaning of a dictionary word from a question's words page */
function amKnowMean(c,y){setKnow(c.id,y?'y':'n');const w=AMS.w['c:'+c.id];
  if(y){if(w&&w.st>0){wMaster(w);const L=wLive(w);L.lr=5;delete L.r1w;L.t=amNow()}}
  else if(w&&(w.st>0||w.lr)){const L=wLive(w);L.st=0;L.due=0;delete L.kn;delete L.kx;delete L.lr;delete L.r1w;delete L.rv;delete L.rvh;L.add=amNow();L.t=amNow()}
  amSave()}
function amBindWordBtns(id){const q=id&&AMD.q[id];
  const addD=e=>{const d=dictFind(e);if(!d)return;const ctx=q?(q.t==='rc'?amSentenceWith(q,e):q.t==='sc'?q.q.replace(/_{3,}/g,q.o[q.a-1]):q.q):'';
    /* every meaning she does not know yet joins the queue; the sentence from the question is kept as the place she met it */
    d.cards.filter(c=>!isY(c)&&!AMS.w['c:'+c.id]).forEach(c=>wAdd(c.e,c.h[0],ctx,'dict:'+c.id,'c:'+c.id))};
  app.querySelectorAll('[data-kmy],[data-kmn]').forEach(b=>b.onclick=()=>{const y=!!b.dataset.kmy,c=W[b.dataset.kmy||b.dataset.kmn];if(!c)return;amKnowMean(c,y);amToast(y?'✓ סומן במילון כ"יודעת" – לא יופיע במסע':'✗ סומן במילון כ"לא יודעת" – יחזור ללמידה באחד הימים הבאים');amRedrawKeep()});
  app.querySelectorAll('[data-dbadd]').forEach(b=>b.onclick=()=>{if(b.classList.contains('in'))return;addD(b.dataset.dbadd);b.closest('.a').innerHTML='<small>⏳ ממתינה ללמידה</small>'});
  const uw=(e,soon)=>{const ctx=amQCtx(q,e).trim(),t=TRX[e+'|'+ctx];if(!t||!t.h)return;const tr=q&&q.t==='sc'?((AMAI['qtr|'+id]||{}).he||q.he||''):'';
    const c=uwAdd(e,t.h,ctx,tr);if(!c)return;if(soon)addD(e);amToast('✓ נוספה למילון – תיכנס ללמידה לפי הסדר הרגיל של בחירת המילים');amRedrawKeep()};
  app.querySelectorAll('[data-uwadd]').forEach(b=>b.onclick=()=>uw(b.dataset.uwadd,false));
  app.querySelectorAll('[data-uwsoon]').forEach(b=>b.onclick=()=>uw(b.dataset.uwsoon,true));
  app.querySelectorAll('[data-wadd]').forEach(b=>b.onclick=()=>{const e=b.dataset.wadd;if(AMS.w[wKey(e)])return;wAdd(e,b.dataset.wh,'',b.dataset.wsrc||id);b.classList.add('in');b.textContent='✓ בסדנה'});
  const aa=$('amAddAll');if(aa)aa.onclick=()=>{app.querySelectorAll('[data-dbadd]:not(.in)').forEach(b=>b.click());aa.remove()}}
function amParas(T){if(T._p)return T._p;const out=[];let par=[];T.l.forEach(l=>{if(!l){if(par.length)out.push(par.join(' '));par=[];return}par.push(l)});if(par.length)out.push(par.join(' '));return T._p=out}
function amSentenceWith(q,e){const T=AMD.x[q.x];if(!T)return q.q;const txt=T.l.filter(Boolean).join(' ');const ss=txt.match(/[^.!?]+[.!?]+/g)||[txt];
  const r=new RegExp('\\b'+e.toLowerCase().slice(0,Math.max(3,e.length-2)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');return (ss.find(s=>r.test(s))||q.q).trim()}

/* session results */
function amResult(){const exam=AQ.mode==='exam';clearInterval(AMTICK);
  if(exam&&!AQ.fin){AQ.fin=1;amFinishExam();return}
  const rows=AQ.ids.map((id,i)=>{const s=AQ.st[i]||{},q=AMD.q[id];return {id,i,q,s,ok:s.done&&amIsOk(q,s.sel),ans:s.done}});
  const ok=rows.filter(r=>r.ok).length,ans=rows.filter(r=>r.ans).length,tot=rows.reduce((a,r)=>a+(r.s.ms||0),0);
  const byT={};rows.forEach(r=>{const b=byT[r.q.t]=byT[r.q.t]||{n:0,ok:0,ms:0};b.n++;if(r.ok)b.ok++;b.ms+=r.s.ms||0});
  app.innerHTML=`<div class="screen">
    ${amNav(AQ.from||'am','חזרה')}
    <div><h2>${esc(AQ.name)} – סיכום</h2><p class="sub">${ans<rows.length?`ענית על ${ans} מתוך ${rows.length} · `:''}${exam?'זמן: '+Math.round((Math.min(amNow(),AQ.t0+AQ.limit)-AQ.t0)/6e4)+' דק׳':'זמן כולל: '+Math.round(tot/6e4)+' דק׳'}</p></div>
    <p class="am-big">${ok} / ${rows.length}</p>
    <div class="am-box">${Object.entries(byT).map(([t,b])=>`<p>${AMTI[t]} <b>${AMTN[t]}</b>: ${b.ok}/${b.n} · בממוצע ${Math.round(b.ms/b.n/1e3)} שנ׳ לשאלה (מומלץ ${AMTARGET[t]})</p>`).join('')}</div>
    ${rows.some(r=>r.ans&&!r.ok)?`<p class="lbl">לחצי על שאלה כדי לראות את ההסבר ולנתח את הטעות</p>`:''}
    <ul class="am-res">${rows.map(r=>`<li class="${r.ok?'ok':r.ans?'bad':''}"><button data-ri="${r.i}"><span class="s">${r.ok?'✓':r.ans?'✗':'—'}</span><span class="tx">${esc(r.q.q)}</span><small dir="rtl" style="font-family:var(--he)">${r.s.ms?Math.round(r.s.ms/1e3)+' שנ׳':''}</small></button></li>`).join('')}</ul>
    ${(()=>{const L=(AQ.added||[]).filter(k=>AMS.w[k]&&AMS.w[k].st===0);return L.length?`<div class="am-box good"><h4>📚 אספת ${L.length} מילים חדשות בתרגול</h4><p style="margin:0">הכי טוב ללמוד אותן עכשיו, כשההקשר עוד טרי: אסוציאציה, משפט שלך ושליפה – ואז סיבוב שני מהיר. הן יחזרו אלייך בסוף הסבבים של היום, מחר, ועוד.</p><button class="btn" id="amLearnAdded">🌱 ללמוד אותן עכשיו</button></div>`:''})()}
    ${(()=>{if(!AQ.jr)return '';const x=jrBlock(AQ.jr);return x&&x.k==='q'&&!x.done&&x.d<x.n?`<button class="btn" id="amJrNext">▶ לעוד שאלות (עוד ${x.n-x.d} שאלות בצעד הזה)</button>`:''})()}
    ${!exam&&rows.some(r=>r.ans&&!r.ok)?`<button class="btn secondary" id="amFix">🔁 לפתור שוב רק את ${rows.filter(r=>r.ans&&!r.ok).length===1?'השאלה שטעיתי בה':rows.filter(r=>r.ans&&!r.ok).length+' השאלות שטעיתי בהן'}</button>`:''}
    ${!exam&&AQ.unit?`<button class="link" id="amRedo" style="align-self:center">↺ לפתור את כל היחידה מחדש</button>`:''}
    <button class="btn ${(AQ.added||[]).some(k=>AMS.w[k]&&AMS.w[k].st===0)?'secondary':''}" id="amAgain">${AQ.jr?'חזרה למסע של היום ←':'סיום'}</button>
  </div>`;
  amBindNav();$('amAgain').onclick=()=>{if(AQ.jr)jrFinish(AQ.jr);go({screen:AQ.jr?'am':AQ.from||'am'})};
  const fx=$('amFix');if(fx)fx.onclick=()=>{const w=rows.filter(r=>r.ans&&!r.ok).map(r=>r.id);JRGO=AQ.jr||null;amStart(w,AQ.name.replace(/ · תיקון$/,'')+' · תיקון','learn',AQ.from,AQ.t)};
  const rd=$('amRedo');if(rd)rd.onclick=()=>{JRGO=AQ.jr||null;const u=AQ.unit;amStart(AQ.ids,AQ.name,'learn',AQ.from,AQ.t);AQ.unit=u;amSaveQ()};
  const jn=$('amJrNext');if(jn)jn.onclick=()=>{const x=jrBlock(AQ.jr);if(x)jrRun(x)};const la=$('amLearnAdded');if(la)la.onclick=()=>{JRGO=AQ.jr||null;wStart('collect',AQ.added)};
  app.querySelectorAll('[data-ri]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ri,s=aqSt(i);if(!s.done){s.done=!!s.sel;}AQ.mode='learn';AQ.i=i;amSaveQ();draw();window.scrollTo(0,0)})}

/* ================= mistakes notebook ================= */
function amMist(){if(!AMD)return amLoading();
  const all=Object.keys(AMD.q).filter(amEverWrong),act=all.filter(amIsMist),due=act.filter(amMistDue),fixed=all.filter(id=>!amIsMist(id));
  const cnt={};act.forEach(id=>((AMS.a[id]||{}).r||[]).forEach(r=>cnt[r]=(cnt[r]||0)+1));
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3),nls=Object.keys(AMS.ls||{}).length;
  const row=id=>{const q=AMD.q[id],a=AMS.a[id];return `<li class="${amIsMist(id)?'bad':'ok'}"><button data-mq="${id}"><span class="s">${AMTI[q.t]}</span><span class="tx">${esc(q.q)}</span><small dir="rtl" style="font-family:var(--he)">${amIsMist(id)?(amMistDue(id)?'עכשיו':wWhen(a&&a.due)):'✓ תוקן'}</small></button></li>`};
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','אמירנט')}
    <div class="am-title"><span class="gi g-m">🩹</span><div><h2>טעויות ולקחים</h2><p>שאלה שטעית בה חוזרת אחרי יום, 3 ימים ושבוע – עד 3 הצלחות.</p></div></div>
    <button class="am-card2 g-m" id="amMGo" ${due.length?'':'disabled'}><span class="gi">🔁</span><span class="grow"><b>ניסיון חוזר</b><small>${due.length?due.length+' שאלות מחכות היום':'אין שאלות שמחכות היום'}</small>${EX('פותרים שוב שאלות שטעית בהן. שאלה חוזרת אחרי יום, 3 ימים ושבוע – אחרי 3 הצלחות היא עוברת ל"תוקנו".','סבב שאלות, כמו תרגול רגיל')}</span>${due.length?`<span class="gb">${due.length}</span>`:''}</button>
    <button class="am-card2 g-m" id="amLs"><span class="gi">📝</span><span class="grow"><b>הלקחים שלי</b><small>${nls?nls+' כללים שלמדת מטעויות':'כל לקח שתשמרי בחקירת טעות יופיע כאן'}</small>${EX('כל המשפטים ששמרת בשלב "הלקח שלי" אחרי טעות, מקובצים לפי סוג הטעות. טוב לקרוא לפני סימולציה.','רשימת הלקחים')}</span></button>
    ${top.length?`<div class="am-box why"><h4>הטעויות הנפוצות שלך</h4>${top.map(([k,n])=>`<p>${(WHY.find(w=>w[0]===k)||[,k])[1]} – ${n}</p>`).join('')}<p class="hint" style="margin:0">💡 ${amAdvice(top[0][0])}</p></div>`:''}
    ${act.length?`<p class="lbl">לתיקון (${act.length})</p>${EXB('לחיצה על שאלה פותחת רק אותה. בצד: מתי היא תחזור לניסיון חוזר.')}<ul class="am-res">${act.map(row).join('')}</ul>`:''}
    ${fixed.length?`<details class="am-box"><summary style="font-weight:800;cursor:pointer">תוקנו (${fixed.length})</summary><ul class="am-res">${fixed.map(row).join('')}</ul></details>`:''}
    ${!all.length?'<p class="am-empty">עוד אין טעויות. כל שאלה שתטעי בה תחכה כאן.</p>':''}
  </div>`;
  amBindNav();$('amMGo').onclick=amStartMist;$('amLs').onclick=()=>go({screen:'amls'});
  app.querySelectorAll('[data-mq]').forEach(b=>b.onclick=()=>amStart([b.dataset.mq],'מחברת הטעויות','learn','amx','mist'))}
/* lessons she saved while investigating mistakes, grouped by what went wrong */
function amLessons(){if(!AMD)return amLoading();const LS0=Object.entries(AMS.ls||{}).sort((a,b)=>b[1].t-a[1].t);
  const grp={};LS0.forEach(([k,l])=>{const g=(l.w&&l.w[0])||'other';(grp[g]=grp[g]||[]).push([k,l])});
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amqh','תרגול שאלות')}
    <div class="am-title"><span class="gi g-m">📝</span><div><h2>הלקחים שלי</h2><p>קראי אותם לפני סימולציה – זה התקציר האישי שלך.</p></div></div>
    ${EXB('<b>לשאלה</b> = פותח את השאלה שממנה נולד הלקח, לפתור שוב. <b>מחיקה</b> = מוחק את הלקח.')}
    ${LS0.length?Object.entries(grp).map(([g,arr])=>`<div class="am-box"><h4>${g==='other'?'כללי':(WHY.find(w=>w[0]===g)||[,g])[1]}</h4>${arr.map(([k,l])=>`<div class="am-lesson"><p>📌 ${bdiEsc(l.r)}</p><div class="am-row2"><button class="am-pill sm" data-lq="${l.id}">לשאלה</button><button class="am-pill sm" data-ldel="${esc(k)}">מחיקה</button></div></div>`).join('')}</div>`).join(''):'<p class="am-empty">עוד אין לקחים. אחרי טעות, בעמוד "חקירת הטעות", שמרי משפט אחד שתזכרי.</p>'}
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-lq]').forEach(b=>b.onclick=()=>amStart([b.dataset.lq],'לקח · השאלה','learn','amls','mist'));
  app.querySelectorAll('[data-ldel]').forEach(b=>b.onclick=()=>{delete AMS.ls[b.dataset.ldel];amSave();draw()})}
/* ---------- progress ---------- */
/* Dec 22 (her request – the progress page wasn't clear): words split by where they really are; questions per part in plain words;
   month by month = the goal of each month next to what she did (past months too), future months only as a plan */
const wKnewSort=w=>w.st>=WMAST&&!w.kn&&(w.kx||!(w.log||[]).length||(w.log||[]).some(r=>r[1]==='known'));
const wMastered=w=>w.st>=WMAST&&!w.kn&&!wKnewSort(w);
function wFirstLearn(w){let m=0;for(const r of w.log||[])if(r&&r[1]!=='known'&&r[0]&&(!m||r[0]<m))m=r[0];return m}
function progWords(){const W=Object.values(AMS.w||{});return {mast:W.filter(wMastered).length,knew:W.filter(wKnewSort).length,rev:W.filter(w=>wInRev(w)&&!w.kn).length,
  learn:W.filter(w=>w.st>=1&&w.st<WMAST&&lrOf(w)<5).length,wait:W.filter(w=>w.st===0).length,kn:W.filter(w=>w.kn&&w.st<WMAST).length,knD:W.filter(w=>w.kn&&w.st>=WMAST).length}}
function progWordsHtml(){const P=progWords();const t=(f,i,b,n,d)=>`<button class="dtile" data-go="amwm" data-wf0="${f}"><span class="dt-t"><b>${i} ${n}</b><small><b>${b}</b><br>${d}</small></span></button>`;
  return `<div class="am-box"><h4>📚 המילים שלך בהכנה לאמירנט</h4><p class="hint" style="margin:0">כל פירוש של מילה עובר: מיון → 4 סבבי למידה → ${WNR} חזרות → 🏆. לחצי על משבצת לראות את המילים.</p>
    <div class="dgrid g2">${t('mast','🏆',P.mast,'סיימו את כל הדרך','עברו את 4 הסבבים ואת כל החזרות')}${t('rev','🔁',P.rev,'בחזרות עכשיו','סיימו ללמוד וחוזרות מדי פעם')}${t('kn','⭐',P.kn,'ידעת וחזרו לחיזוק','סימנת ✓ במילון – רק חזרה 1 וחזרה 3'+(P.knD?` · ${P.knD} כבר סיימו`:''))}
    ${t('learn','📖',P.learn,'בלמידה','באמצע סבבי הלמידה')}${t('knew','✓',P.knew,'ידעת במיון','סימנת שאת יודעת – לא עברו למידה')}${t('wait','⏳',P.wait,'מחכות ללמידה','נבחרו ועוד לא התחילו')}</div></div>`}
function progQHtml(){const T=['sc','rs','rc'],nx=['wf','gc','lc','lq','wr'];const row=t=>{const ids=Object.keys(AMD.q).filter(id=>{const q=AMD.q[id];return q.t===t&&(nx.includes(t)?/^n/.test(id):/^c/.test(id))});
    let ans=0,ok=0,ms=0,c=0;ids.forEach(id=>{const L=amLast(id);if(!L)return;ans++;if(L[1])ok++;if(L[2]){ms+=L[2];c++}});if(!ans)return '';
    const pc=Math.round(ok/ans*100),sec=c?Math.round(ms/c/1e3):0;
    return `<div class="am-pq"><div class="am-pqh"><b>${AMTI[t]||''} ${AMTN[t]}</b><span>${ans} מתוך ${ids.length} שאלות</span></div><span class="am-mini"><i style="width:${Math.round(ans/ids.length*100)}%"></i></span>
      <p>✓ ${ok} נכונות · ✗ ${ans-ok} שגויות – <b>${pc}% הצלחה</b>${sec?` · ⏱ ${sec} שנ׳ בממוצע לשאלה${AMTARGET[t]?` (במבחן: ${AMTARGET[t]})`:''}`:''}</p></div>`};
  const h=T.concat(nx).map(row).join('');
  return `<div class="am-box"><h4>✏️ השאלות שפתרת</h4><p class="hint" style="margin:0">לכל חלק: כמה שאלות פתרת מכל השאלות שיש, וכמה מהן ענית נכון (לפי התשובה האחרונה שלך בכל שאלה).</p>${h||'<p class="hint" style="margin:0">עוד לא פתרת שאלות.</p>'}</div>`}
function progMonths(){const T=dayKey(),M={},m0=k=>k.slice(0,7);
  if(AMS.js)for(let k=AMS.js,g=0;k<=T&&g<900;k=kAdd(k,1),g++){const m=m0(k),o=M[m]||(M[m]={m,gm:0,dm:0,gw:0,dw:0,days:0,hit:0,past:1});const P=AMS.jp&&AMS.jp[k];
    o.gm+=jrGoal(k);o.dm+=jrMin(k);o.days++;if(jrMin(k)>=jrGoal(k))o.hit++;
    const nb=P?(P.b||[]).filter(x=>x.k==='new'&&!x.x&&!x.bo&&!x.more):[];o.gw+=nb.length?nb.reduce((a,x)=>a+(x.n||0),0):wNPer(k);if(k===T)o.cur=1}
  Object.values(AMS.w||{}).forEach(w=>{const f=wFirstLearn(w);if(!f)return;const m=m0(dayKey(f));if(M[m])M[m].dw++});
  /* the months ahead: the plan only */
  const {d}=schPlan();d.forEach(x=>{if(x.k<=T)return;const m=m0(x.k),o=M[m]||(M[m]={m,gm:0,gw:0,fut:1,days:0});if(o.fut){o.gw+=x.x;o.gm+=jrGoal(x.k);o.days++}});
  const bar=(a,b)=>`<span class="am-mini"><i style="width:${Math.min(100,Math.round(a/Math.max(1,b)*100))}%"></i></span>`;
  const name=m=>dayDate(m+'-15').toLocaleDateString('he-IL',{month:'long',year:'numeric'});
  const all=Object.values(M).sort((a,b)=>a.m<b.m?-1:1),fu=all.filter(o=>o.fut);
  return all.filter(o=>!o.fut).reverse().map(o=>progMo(o,name,bar)).join('')+(fu.length?`<details class="am-mofut"><summary>התכנון לחודשים הבאים (${fu.length})</summary><div class="am-mon2">${fu.map(o=>progMo(o,name,bar)).join('')}</div></details>`:'')}
function progMo(o,name,bar){return o.fut?`<div class="am-mo fut"><div class="am-pqh"><b>${name(o.m)}</b><span>תכנון</span></div><p>יעד: ${o.gw} מילים חדשות · ${fmtMin(o.gm)} למידה</p></div>`
    :`<div class="am-mo"><div class="am-pqh"><b>${name(o.m)}</b><span>${o.cur?'החודש · עד היום':'הסתיים'}</span></div>
      <p>⏱ זמן: <b>${fmtMin(o.dm)}</b> מתוך יעד של ${fmtMin(o.gm)} (${Math.round(o.dm/Math.max(1,o.gm)*100)}%)</p>${bar(o.dm,o.gm)}
      <p>🌱 מילים חדשות: <b>${o.dw}</b> מתוך יעד של ${o.gw} (${Math.round(o.dw/Math.max(1,o.gw)*100)}%)</p>${bar(o.dw,o.gw)}
      <p>📅 עמדת ביעד הזמן ב־<b>${o.hit}</b> מתוך ${o.days} ימים</p></div>`}
function amProgress(){if(!AMD)return amLoading();
  const types=['sc','rs','rc','yb'].map(t=>{let n=0,ok=0,ms=0,c=0;Object.entries(AMS.a).forEach(([id,a])=>{const q=AMD.q[id];if(!q||q.t!==t)return;(a.h||[]).forEach(r=>{n++;if(r[1])ok++;if(r[2]){ms+=r[2];c++}})});return {t,n,ok,ms:c?ms/c:0}});
  const W=Object.values(AMS.w),st=Array.from({length:WMAST+1},(_,i)=>W.filter(w=>i===WMAST?w.st>=WMAST:w.st===i).length),now=amNow();
  const nm=wNextMorning(),fc=[0,1,2,3,4,5,6].map(d=>W.filter(w=>w.st>=1&&w.st<WMAST&&lrOf(w)>=5&&w.due<nm+d*DAY&&(d?w.due>=nm+(d-1)*DAY:true)).length);
  const cnt={};Object.values(AMS.a).forEach(a=>(a.r||[]).forEach(r=>cnt[r]=(cnt[r]||0)+1));const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const days=new Set();Object.values(AMS.a).forEach(a=>(a.h||[]).forEach(r=>days.add(dayKey(r[3]))));W.forEach(w=>(w.log||[]).forEach(r=>days.add(dayKey(r[0]))));
  let streak=0;for(let d=0;d<400;d++){if(days.has(dayKey(now-d*DAY)))streak++;else if(d)break}
  const mx=Math.max(1,...fc),stN=['מחכות',...RVI.map(i=>'חזרה '+i),'🏆 + ידעת'];
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','אמירנט')}
    <div class="am-title"><span class="gi g-p">📊</span><div><h2>התקדמות ולוח זמנים</h2><p>${streak?`🔥 ${streak} ימים ברצף`:'עוד לא תרגלת היום'} · ${days.size} ימי תרגול</p></div></div>
    ${schHtml()}
    <div class="dgrid g2"><button class="dtile" data-go="amgap"><span class="dt-t"><b>⏳ השלמת המסע</b><small>פערים, יום אחרי יום</small></span></button>
    <button class="dtile" id="gkOpen"><span class="dt-t"><b>🔑 מפתחות ג׳מיני</b><small>${gkStatus()}</small></span></button>
    <button class="dtile" id="dataOut"><span class="dt-t"><b>📤 הנתונים שלי לClaude</b><small>קובץ לצרף לשיחה</small></span></button></div>
    
    <div class="am-box"><h4>מילים לפי חזרה</h4><div class="am-bars">${st.map((n,i)=>`<div><span style="height:${Math.max(4,n/Math.max(1,...st)*80)}px" class="${i===WMAST?'ok':''}"></span><b>${n}</b><small>${stN[i]}</small></div>`).join('')}</div></div>
    <div class="am-box"><h4>חזרות בשבוע הקרוב</h4>${EXB('כמה מילים יחכו לחזרה פעילה בכל יום. מעט היום = אפשר ללמוד יותר מילים חדשות.')}<div class="am-bars">${fc.map((n,d)=>`<div><span style="height:${Math.max(4,n/mx*80)}px"></span><b>${n}</b><small>${d?['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'][new Date(now+d*DAY).getDay()]:'היום'}</small></div>`).join('')}</div></div>
    ${top.length?`<div class="am-box why"><h4>למה אני טועה</h4>${top.map(([k,n])=>`<p>${(WHY.find(w=>w[0]===k)||[,k])[1]} – ${n}</p>`).join('')}<p class="hint" style="margin:0">💡 ${amAdvice(top[0][0])}</p></div>`:''}
    ${AMS.ex&&Object.keys(AMS.ex).length?`<div class="am-box"><h4>סימולציות</h4>${Object.entries(AMS.ex).map(([k,r])=>`<p>${k[0]==='b'?'ניהול זמנים פרק '+k.slice(1):'סימולציה '+k}: <b>${r.ok}/22</b> · ${Math.round(r.ms/6e4)} דק׳</p>`).join('')}</div>`:''}
  </div>`;const sa=$('schAuto');if(sa)sa.onclick=()=>{AMS.na=1;amSave();draw()};const go2=$('gkOpen');if(go2)go2.onclick=gkSheet;const dO=$('dataOut');if(dO)dO.onclick=dataExport;app.querySelectorAll('.am-card2[data-go],.dtile[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='amwm')S.wf=b.dataset.wf0||(S.wf==='rev'?'due':S.wf);go({screen:b.dataset.go})});amBindNav()}
/* ---------- 🧬 prefixes & suffixes: their own page – the method, the tables and active practice ----------
   Each affix has a streak in AMS.wpa['pre:i'|'suf:i'] = {s, n, ok, t}; 3 right in a row = mastered. Unmastered ones come first (weakest first),
   a mastered one sometimes comes back. Two kinds of question, mixed: "what does the prefix/suffix mean?" and "what does this word mean?" (the affix marked). */
let WP=null;
const wpAll=()=>{const P=AMD.px||{pre:[],suf:[]},o=[];['pre','suf'].forEach(k=>P[k].forEach((e,i)=>o.push({k,i,key:k+':'+i,e})));return o};
const wpSt=key=>(AMS.wpa||{})[key]||{s:0,n:0,ok:0,t:0};
const wpForm=(k,e)=>k==='pre'?String(e.p).split(/[\/,]/).map(x=>x.trim()+'-').join(' / '):String(e.p).split(/[\/,]/).map(x=>'-'+x.trim()).join(' / ');
function wpNext(){const A=wpAll();if(!A.length){WP=null;return}const last=WP&&WP.a&&WP.a.key;
  const weak=A.filter(a=>wpSt(a.key).s<3&&a.key!==last).sort((x,y)=>wpSt(y.key).s-wpSt(x.key).s||(wpSt(y.key).n?1:0)-(wpSt(x.key).n?1:0)||A.indexOf(x)-A.indexOf(y));
  const a=(weak.length&&Math.random()>.2)?weak[Math.floor(Math.random()*Math.min(4,weak.length))]:A.filter(x=>x.key!==last)[Math.floor(Math.random()*(A.length-1))];
  const words=a.e.ex.filter(([en,he])=>en&&he&&en.length>3&&new RegExp(a.k==='pre'?'^'+String(a.e.p).split(/[\/,]/)[0].replace(/[^a-z]/gi,''):String(a.e.p).split(/[\/,]/)[0].replace(/[^a-z]/gi,'')+'$','i').test(en));
  const kind=words.length&&Math.random()<.5?'word':'aff';
  if(kind==='aff'){const others=shuffle(A.filter(x=>x.k===a.k&&wPxH(x.e.h)!==wPxH(a.e.h)).map(x=>wPxH(x.e.h))).filter((v,i,arr)=>arr.indexOf(v)===i).slice(0,3);
    WP={a,kind,ans:wPxH(a.e.h),opts:shuffle([wPxH(a.e.h),...others]),sel:null}}
  else{const [en,he]=words[Math.floor(Math.random()*words.length)];const others=shuffle(A.flatMap(x=>x.e.ex.map(r=>r[1])).filter(h=>h&&h!==he)).filter((v,i,arr)=>arr.indexOf(v)===i).slice(0,3);
    WP={a,kind,en,ans:he,opts:shuffle([he,...others]),sel:null,hint:false}}}
function amParts(){if(!AMD)return amLoading();if(!WP)wpNext();if(!WP)return go({screen:'am'});
  const A=wpAll(),mastered=A.filter(a=>wpSt(a.key).s>=3).length,{a,kind}=WP,E=a.e,done=WP.sel!=null,isPre=a.k==='pre',name=isPre?'התחילית':'הסופית';
  const back=['amq','amu','amqh','am','amw'].includes(S.mfrom)?S.mfrom:'am';
  const base=String(E.p).split(/[\/,]/)[0].replace(/[^a-z]/gi,'');
  const mark=kind==='word'?esc(WP.en).replace(new RegExp(isPre?'^('+base+')':'('+base+')$','i'),'<u>$1</u>'):'';
  app.innerHTML=`<div class="screen am-scr">
    ${amNav(back,back==='amq'?'חזרה לשאלה':back==='amu'?'חזרה לתרגול':back==='amqh'?'תרגול שאלות':'המסע')}
    <div class="am-title"><div><h2>🧬 תחיליות וסופיות</h2><p>שולטת ב־${mastered} מתוך ${A.length} · 3 תשובות נכונות ברצף = נשלטה</p></div></div>
    <span class="am-mini big"><i style="width:${Math.round(mastered/A.length*100)}%"></i></span>
    <div class="am-pills"><button class="am-pill" id="wpM">🧭 השיטה</button><button class="am-pill" id="wpT">📋 הטבלה המלאה</button></div>
    <div hidden id="wpMx"><div class="am-m">${AMM.pre?`<div>${AMM.pre[1].replace(/<table[\s\S]*<\/table>/,'')}</div>`:''}
      <p>מילה לא מוכרת בשאלה? מפרקים אותה: <b>תחילית + שלד + סופית</b>. התחילית נותנת את הכיוון (לא, שוב, לפני…), הסופית אומרת איזה סוג מילה זו (שם עצם, תואר, פועל) – ולפעמים זה מספיק כדי לפסול תשובות.</p>
      <p>את התחיליות כדאי <b>לדעת בעל פה</b>; את הסופיות מספיק <b>להכיר</b>.</p></div></div>
    <div class="am-card">
      ${kind==='aff'?`<p class="hint center" style="margin:0">מה אומרת ${name}?</p><div class="w" dir="ltr"><span>${esc(wpForm(a.k,E))}</span></div>`
        :`<p class="hint center" style="margin:0">מה פירוש המילה? ${name} מסומנת</p><div class="w" dir="ltr">${SAYB(WP.en)}<span>${mark}</span></div>
          ${WP.hint||done?`<p class="center" style="margin:0"><b dir="ltr">${esc(wpForm(a.k,E))}</b> = ${esc(wPxH(E.h))}</p>`:`<button class="link" id="wpHint" style="align-self:center">💡 מה אומרת ${name}?</button>`}`}
    </div>
    <div class="am-opts">${WP.opts.map((o,j)=>`<button class="am-opt he-opt${done?(o===WP.ans?' right':o===WP.sel?' wrong':''):''}" data-wp="${j}" ${done?'disabled':''}>${esc(o)}</button>`).join('')}</div>
    ${done?`<p class="am-fb ${WP.sel===WP.ans?'ok':'bad'}">${WP.sel===WP.ans?'נכון! ✓':'לא נכון – התשובה מסומנת בירוק'}</p>
      <div class="am-box"><h4><bdi dir="ltr">${esc(wpForm(a.k,E))}</bdi> = ${esc(wPxH(E.h))}</h4><p class="hint" style="margin:0">רצף: ${Math.min(3,wpSt(a.key).s)}/3</p><div class="am-words">${E.ex.map(([en,he])=>amWordRow(en,he,'parts')).join('')}</div></div>
      <div class="am-cta"><button class="btn" id="wpNext">השאלה הבאה ←</button></div>`:''}
  </div>`;
  amBindNav();$('wpM').onclick=()=>amSheet('🧭 השיטה – תחיליות וסופיות',$('wpMx').innerHTML);$('wpT').onclick=()=>amSheet('📋 הטבלה המלאה','<div class="am-m">'+amPxTables()+'</div>');const h=$('wpHint');if(h)h.onclick=()=>{WP.hint=true;draw()};
  app.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{if(WP.sel!=null)return;WP.sel=WP.opts[+b.dataset.wp];const ok=WP.sel===WP.ans&&!WP.hint;AMS.wpa=AMS.wpa||{};const st=wpSt(a.key);
    AMS.wpa[a.key]={s:ok?st.s+1:0,n:st.n+1,ok:st.ok+(WP.sel===WP.ans?1:0),t:amNow()};if(kind==='word'){AMS.wp=AMS.wp||{};AMS.wp[WP.en]=[WP.sel===WP.ans?1:0,amNow()]}amSave();draw()});
  const nx=$('wpNext');if(nx)nx.onclick=()=>{wpNext();draw();window.scrollTo(0,0)};
  app.querySelectorAll('[data-wadd]').forEach(b=>b.onclick=()=>{const e=b.dataset.wadd;if(AMS.w[wKey(e)])return;wAdd(e,b.dataset.wh,'','parts');b.classList.add('in');b.textContent='✓ בסדנה'})}
function amAdvice(k){return {vocabQ:'הכי משתלם: להוסיף את המילים מהשאלות לסדנת המילים ולעבור עליהן כל יום.',vocabA:'נסי קודם לנחש בעברית את ההשלמה, ורק אז לחפש תשובה שמתאימה לה – כך מילים לא מוכרות בתשובות פחות מבלבלות.',conn:'סמני כל מילת קישור לפני שאת קוראת את התשובות, ושאלי: ניגוד? סיבה? הוספה?',similar:'מילים שנראות דומות (in-, -ible…): פרקי לתחילית ושלד. בסדנת המילים כדאי לבנות אסוציאציה לכל אחת בנפרד.',trap:'בשאלות פרט והסקה – לחזור למשפט בקטע ולבדוק שהתשובה עונה בדיוק על מה ששאלו.',extra:'בניסוח מחדש: לחפש בכל תשובה מידע שלא כתוב במקור, ומילים כמו always / only / all.',rushed:'בתרגול לפי השיטה הזמן פחות חשוב – קודם דיוק, אחר כך מהירות.',guess:'כשמנחשים – קודם לפסול מה שבטוח לא נכון.'}[k]||''}

/* ================= word workshop ================= */
let WS=null;   /* the running workshop session: {mode:'new'|'rev', list:[keys], i, step, ...} */
function amWords(){if(!AMD)return amLoading();
  const all=Object.values(AMS.w),due=wDue().length,learn=all.filter(w=>w.st>=1&&w.st<WMAST).length,mast=all.filter(w=>w.st>=WMAST).length,wait=all.filter(w=>w.st===0).length,hard=all.filter(wHard).length;
  const newLeft=Math.max(0,wNPer()-wNewToday());
  const card=(id,cls,i,t,d,b,dis,ex)=>`<button class="am-card2 ${cls}" id="${id}" ${dis?'aria-disabled="true"':''}><span class="gi">${i}</span><span class="grow"><b>${t}</b><small>${d}</small>${ex||''}</span>${b?`<span class="gb">${b}</span>`:''}</button>`;
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','אמירנט')}
    <div class="am-title"><span class="gi g-w">🧠</span><div><h2>מילים</h2><p>לומדים לעומק ושולפים מהזיכרון – בלי "ידעתי / לא ידעתי".</p></div></div>
    ${card('wRev','g-w','🔁','חזרה פעילה',due?'כל מילה – התרגיל של החזרה שלה (1–'+WNR+')':'אין מילים שמחכות עכשיו',due||'',!due)}
    ${card('wNew','g-w','🌱','מילים חדשות להיום',newLeft?'4 סבבים: '+WPH.join(' ← '):'סיימת את המילים של היום ✓',newLeft||'',!newLeft)}
    ${''/* free word practice removed (Nov 20, her request) */}
    ${''&&card('wMine','g-w','📒','המילים שלי',`${learn} בלמידה · ${mast} נלמדו${hard?' · '+hard+' קשות':''}${wait?' · '+wait+' מחכות':''}`,'','',EX('כל המילים שאת לומדת, מסוננות: לחזרה, בלמידה, קשות, נלמדו, מחכות. לחיצה על מילה מראה מתי החזרה הבאה, יומן של כל הצלחה וטעות, והמלצה איך ללמוד אותה.','רשימת המילים שלך ← עמוד לכל מילה'))}
  </div>`;
  amBindNav();$('wRev').onclick=()=>{if(due)wStart('rev');else amToast('אין עכשיו מילים לחזרה – הן יופיעו כשיגיע זמנן')};$('wNew').onclick=()=>{if(newLeft)wStart('new');else amToast('סיימת את המילים החדשות של היום. אפשר להגדיל את הכמות ב"המילים שלי".')};($('wMine')||{}).onclick=()=>go({screen:'amwm'});
}
/* ================= 🎯 free practice: any stage, any words, back and forth – nothing is recorded =================
   FP = {stage, src, ids:[card ids], i, st:{index:{…}}, t0} (localStorage dictAmFp, synced as AMS.ss.fp). The 'dq' stage is the dictionary quiz itself. */
let FP=null;try{FP=JSON.parse(LS.get('dictAmFp')||'null')}catch(e){}
function fpSave(){try{LS.set('dictAmFp',JSON.stringify(FP));amSessPut('fp',FP)}catch(e){}}
const FPST={tr:['תרגום משפט','משפט באנגלית עם המילה – מתרגמים לעברית'],dq:['הפירוש בעברית','בדיוק כמו הבוחן במילון'],hecl:['משפט בעברית','בוחרים את המילה באנגלית שחסרה'],mc:['משפט באנגלית','בוחרים את המילה שמשלימה'],he2en:['כתיבה באנגלית','רואים את הפירוש – כותבים את המילה']};
const FPSRC={mine:['המילים שאני לומדת',()=>Object.values(AMS.w).filter(w=>w.st>=1).map(wCard).filter(Boolean)],n:['סימנתי ✗',()=>DW.filter(isN)],u:['לא סומנו',()=>DW.filter(c=>!kst(c))],y:['סימנתי ✓',()=>DW.filter(isY)],all:['כל המילון',()=>DW]};
const fpW=c=>({e:c.e,h:c.h[0],k:'c:'+c.id,src:'dict:'+c.id});
const fpOk=(st,c)=>st==='tr'||st==='mc'?!!(c.s&&blankOut(c.s,c.e)):st==='hecl'?!!wHeSent(fpW(c)):true;
function fpList(st,src){const L=[],seen=new Set();for(const c of (FPSRC[src]||FPSRC.mine)[1]()){if(!c||seen.has(c.id)||!fpOk(st,c))continue;seen.add(c.id);L.push(c)}return L}
function amFreePick(){if(!AMD)return amLoading();const st=S.fps||'tr',src=S.fpsrc||'mine',L=fpList(st,src);
  const open=FP&&FP.ids&&FP.ids.length&&FP.stage!=='dq',dqOpen=FP&&FP.stage==='dq'&&SESS[FP.key]&&SESS[FP.key].kind==='quiz';
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amw','מילים')}
    <div class="am-title"><div><h2>🎯 תרגול חופשי</h2><p>תרגול אישי בלבד – לא נספר בחזרות ולא מזיז מילים במסלול.</p></div></div>
    ${open||dqOpen?`<button class="am-card2" id="fpGoOn"><span class="grow"><b>▶ המשך התרגול</b><small>${FPST[FP.stage][0]} · ${dqOpen?'':'מילה '+(FP.i+1)+' מתוך '+FP.ids.length}</small></span></button>`:''}
    <div class="am-box"><h4>1 · איזה שלב</h4><div class="am-fpg">${Object.entries(FPST).map(([k,[t,d]])=>`<button data-fps="${k}" aria-pressed="${k===st}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>
    <div class="am-box"><h4>2 · אילו מילים</h4><div class="am-fpg">${Object.entries(FPSRC).map(([k,[t]])=>`<button data-fpsrc="${k}" aria-pressed="${k===src}"><b>${t}</b><small>${fpList(st,k).length} מילים</small></button>`).join('')}</div>
      ${st==='dq'?'<p class="hint" style="margin:0">בשלב הזה הסימונים ידעתי / לא ידעתי נשמרים במילון, כמו בכל בוחן במילון (לא בחזרות של המילים).</p>':''}</div>
    <div class="am-cta"><button class="btn" id="fpGo" ${L.length?'':'disabled'}>▶ להתחיל · ${L.length} מילים</button></div>
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-fps]').forEach(b=>b.onclick=()=>{S.fps=b.dataset.fps;persist();amRedrawKeep()});
  app.querySelectorAll('[data-fpsrc]').forEach(b=>b.onclick=()=>{S.fpsrc=b.dataset.fpsrc;persist();amRedrawKeep()});
  const on=$('fpGoOn');if(on)on.onclick=()=>{if(dqOpen){const m=S.mode;S.mode='read';try{resumeQuiz(FP.key)}finally{S.mode=m}}else go({screen:'amfpl'})};
  $('fpGo').onclick=()=>{const L2=shuffle(fpList(st,src));if(!L2.length)return;
    if(st==='dq'){FP={stage:'dq',src,key:'JP'+String(amNow()).slice(-9),t0:amNow()};fpSave();const m=S.mode;S.mode='read';try{startQuiz(L2,'תרגול חופשי · הפירוש בעברית','amfp',FP.key)}finally{S.mode=m}return}
    FP={stage:st,src,ids:L2.map(c=>c.id),i:0,st:{},t0:amNow()};fpSave();go({screen:'amfpl'})}}
function fpOpts(c,s){if(s.opts)return s.opts;const me=c.e.toLowerCase(),pick=[],seen=new Set([me]);
  for(const x of shuffle(FP.ids.slice(0,400).map(id=>W[id]).filter(Boolean).concat(shuffle(DW.filter(d=>Math.abs(d.l-c.l)<=1)).slice(0,200)))){const e=x.e.toLowerCase();if(pick.length<3&&!seen.has(e)&&!e.includes(me)&&!me.includes(e)){seen.add(e);pick.push(x.e)}}
  return s.opts=shuffle([c.e,...pick])}
function amFreeRun(){if(!AMD)return amLoading();if(!FP||!FP.ids||!FP.ids.length||FP.stage==='dq')return go({screen:'amfp'});
  FP.i=Math.max(0,Math.min(FP.i,FP.ids.length-1));const c=W[FP.ids[FP.i]];if(!c){FP.ids.splice(FP.i,1);fpSave();return draw()}
  const w=fpW(c),x=EXTRA[c.xid||c.id]||{},st=FP.stage,s=FP.st[FP.i]=FP.st[FP.i]||{},n=FP.ids.length;
  let h=`<div class="screen qz am-scr">
    <div class="nav"><button class="back" id="bk">יציאה</button><span class="nav-ic">${HOME}</span></div>
    <div class="am-bar"><span class="am-chip t">🎯 ${FPST[st][0]}</span><span>${FP.i+1}/${n}</span><span class="am-timer">תרגול חופשי</span></div>
    ${wTrack(AMS.w['c:'+c.id]||AMS.w[wKey(c.e)]||{e:c.e,h:c.h[0],st:0,lr:0},{free:1})}
    <div class="am-prog"><i style="width:${FP.i/n*100}%"></i></div>
    <div class="am-fpnav"><button class="btn secondary" id="fpPrev" ${FP.i?'':'disabled'} aria-label="המילה הקודמת">→ הקודמת</button><button class="btn secondary" id="fpNext" ${FP.i+1<n?'':'disabled'} aria-label="המילה הבאה">הבאה ←</button></div>`;
  if(st==='tr'){const t=s.alt||{en:c.s,he:s.refHe||x.tr||''};
    h+=`<div class="am-card"><p class="hint center" style="margin:0">תרגמי את המשפט לעברית. את פירוש המילה המודגשת תראי אחרי שתכתבי; את שאר המילים אפשר ללחוץ ולתרגם.</p>
      <div class="ctx am-trs" dir="ltr">${SAYB(t.en,'sm inl')}${trHtml(t.en,w,s.open||s.done)}</div>
      ${GKEY()&&!s.done?`<button class="link small-link" id="fpAlt" style="align-self:center">${s.altP?'⏳ מכינה משפט אחר…':'✨ משפט אחר'}</button>`:''}</div>`;
    if(!s.done)h+=`<textarea class="am-in" id="fpIn" rows="2" placeholder="התרגום שלי לעברית" dir="rtl">${esc(s.typed||'')}</textarea><div class="am-cta"><button class="btn" id="fpChk">בדיקה</button></div>`;
    else{if(s.ai)h+=`<p class="am-fb ${s.ai.ok?'ok':'bad'}">${s.ai.ok?'נכון! ✓':'לא נכון – המילה לא תורגמה בפירוש הנכון'}</p>${s.ai.feedback?`<div class="am-box ${s.ai.ok?'good':'why'}"><p style="margin:0">${bdiEsc(s.ai.feedback)}</p></div>`:''}${askBox('fp|'+c.id+'|'+t.en,`Task: translate the English sentence into Hebrew. The word: "${c.e}" = "${c.h[0]}".\nEnglish sentence: ${t.en}\nCorrect Hebrew translation: ${t.he||''}\nHer translation: ${s.typed||''}\nVerdict: ${s.ai.ok?'correct':'wrong'}\nFeedback she got: ${s.ai.feedback||''}`)}`;
      else if(s.pend)h+='<p class="hint center" style="margin:0">⏳ בודקת את התרגום שלך…</p>';else if(s.err)h+=`<p class="hint center" style="margin:0">${esc(s.err)}</p>`;
      h+=`<div class="am-box"><h4>התרגום הנכון</h4><p style="margin:0">${t.he?esc(t.he):'⏳'}</p><p class="hint" style="margin:6px 0 0">התרגום שלך: ${esc(s.typed||'')}</p></div>`}}
  else if(st==='he2en'){h+=`<div class="am-card"><p class="hint center" style="margin:0">איך אומרים באנגלית?</p><div class="m" style="font-size:1.5rem">${esc(w.h)}</div></div>`;
    if(!s.done)h+=`<input class="am-in en" id="fpAns" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="כתבי את המילה באנגלית" value="${esc(s.typed||'')}"><div class="am-nav"><button class="btn secondary" id="fpGive">הראי לי</button><button class="btn" id="fpChk">בדיקה</button></div>`;
    else h+=`<p class="am-fb ${s.ok?'ok':'bad'}">${s.ok?'נכון! ✓':'התשובה:'}</p>`}
  else{const heS=st==='hecl'?wHeSent(w):'',enS=st==='mc'?blankOut(c.s,c.e):'',O=fpOpts(c,s);
    h+=`<div class="am-card"><p class="hint center" style="margin:0">${st==='hecl'?'איזו מילה באנגלית חסרה במשפט?':'איזו מילה משלימה את המשפט?'}</p>
      <div class="${st==='hecl'?'m':'ctx'}" ${st==='hecl'?'':'dir="ltr"'} style="font-size:1.15rem;color:var(--ink);line-height:1.6;${st==='hecl'?'font-weight:600':''}">${st==='hecl'?heGapHtml(heS,w.e,s.done):SAYB(enS,'sm inl')+tapEn(enS).replace(/_{4,}/,'<span class="am-gap">&nbsp;?&nbsp;</span>')}</div>${st==='mc'&&s.done?wTrHtml(c.s,x,c.s):''}</div>
      <div class="am-opts">${O.map(o=>`<button class="am-opt${s.done?(o===c.e?' right':o===s.sel?' wrong':''):''}" data-fpo="${esc(o)}" ${s.done?'aria-disabled="true"':''}><span>${esc(o)}</span><i class="am-osay" data-amsay="${esc(o)}" role="button" aria-label="השמעה">${SPK}</i></button>`).join('')}</div>`;
    if(s.done)h+=`<p class="am-fb ${s.ok?'ok':'bad'}">${s.ok?'נכון! ✓':'לא נכון – התשובה מסומנת בירוק'}</p><div class="am-box"><p dir="ltr" style="margin:0;text-align:left;font-family:var(--en)">${SAYB(c.s,'sm inl')}${esc(c.s)}</p>${x.tr?`<p style="margin:6px 0 0">${esc(x.tr)}</p>`:''}</div>`}
  if(s.done)h+=`<div class="am-card"><div class="w"><button class="spk" data-amsay="${esc(c.e)}">${SPK}</button><span>${esc(c.e)}</span></div><div class="am-mean"><b>${esc(w.h)}</b></div>${wAllMeans(w,c.e)}${x.tip?`<p class="am-as1">💡 ${bdiEsc(x.tip)}</p>`:''}</div>
    <div class="am-cta"><button class="btn" id="fpOn">${FP.i+1<n?'המילה הבאה ←':'סיום'}</button></div>`;
  h+='</div>';app.innerHTML=h;
  const go2=j=>{FP.i=j;fpSave();draw();window.scrollTo(0,0)};
  $('bk').onclick=()=>{fpSave();go({screen:'amfp'})};
  const pv=$('fpPrev');if(pv)pv.onclick=()=>go2(FP.i-1);const nx=$('fpNext');if(nx)nx.onclick=()=>go2(FP.i+1);
  const on=$('fpOn');if(on)on.onclick=()=>{if(FP.i+1<n)go2(FP.i+1);else{FP=null;fpSave();go({screen:'amfp'})}};
  const tw=$('trW');if(tw)tw.onclick=()=>{if(!s.done)return amToast('את הפירוש של המילה תראי אחרי שתכתבי את התרגום – אפשר ללחוץ על שאר המילים');s.open=1;fpSave();amRedrawKeep();meanSay(c.e)};
  const inp=$('fpIn')||$('fpAns');if(inp){inp.oninput=()=>{s.typed=inp.value;fpSave()};if(!s.typed)setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},50);if(inp.id==='fpAns')inp.onkeydown=e=>{if(e.key==='Enter')$('fpChk').click()}}
  const al=$('fpAlt');if(al)al.onclick=()=>{if(s.altP)return;s.altP=1;amRedrawKeep();const used=[c.s].concat(s.alt?[s.alt.en]:[]);
    aiRun('','',null,{prompt:promptTrSent(w,used),temp:.9}).then(r=>{s.altP=0;const j=r&&r.j;if(j&&j.en&&j.he&&blankOut(String(j.en),c.e)&&senseOk(w,String(j.he),j.w_he)){s.alt={en:String(j.en).trim(),he:String(j.he).trim()}}else amToast('לא הצלחתי ליצור משפט אחר עכשיו');fpSave();if(S.screen==='amfpl')amRedrawKeep()})};
  const ck=$('fpChk');if(ck)ck.onclick=ev=>{const v=(s.typed||'').trim();if(!v){inp&&inp.focus();return}
    if($('fpIn')&&!(ev&&ev.trOk))return trConfirm(v,'',nv=>{s.typed=nv;fpSave();ck.onclick({trOk:1})});
    if(st==='he2en'){const a=v.toLowerCase().replace(/[^a-z' \-]/g,''),e=c.e.toLowerCase();s.ok=a===e||lev(a,e)<=(e.length>=6?1:0);s.done=1;fpSave();return draw()}
    const t=s.alt||{en:c.s,he:x.tr||''},idx=FP.i;s.done=1;s.pend=GKEY()?1:0;if(!GKEY())s.err='אין בדיקה חכמה – השווי לתרגום הנכון.';fpSave();draw();window.scrollTo(0,0);if(!GKEY())return;
    (async()=>{let he=t.he;if(!he){const r=await amTrans(t.en);he=r&&r.h||'';if(!s.alt&&!x.tr)s.alt={en:t.en,he}}
      const r=await aiRun('','',null,{prompt:promptTr(w,t.en,he,v),temp:.2});s.pend=0;if(r&&r.j&&typeof r.j.ok==='boolean'){if(typeof r.j.word_ok==='boolean')r.j.ok=r.j.word_ok;trMeanFix(r.j,w,v);s.ai=r.j;const rf=trRefFix(r.j,he);if(rf){if(s.alt)s.alt.he=rf;else s.refHe=rf}}else s.err='הבדיקה החכמה לא הצליחה ('+aiWhyText(r&&r.why)+') – השווי לתרגום הנכון.';
      fpSave();if(S.screen==='amfpl'&&FP&&FP.i===idx)amRedrawKeep()})()};
  const gv=$('fpGive');if(gv)gv.onclick=()=>{s.done=1;s.ok=false;fpSave();draw()};
  app.querySelectorAll('[data-fpo]').forEach(b=>b.onclick=ev=>{if(ev.target.closest('[data-amsay]'))return;if(s.done){amPop(b.dataset.fpo);return}s.sel=b.dataset.fpo;s.ok=s.sel===c.e;s.done=1;fpSave();amRedrawKeep()});
  app.querySelectorAll('[data-wtr]').forEach(b=>{const t=b.dataset.wtr,sp=b.nextElementSibling;if(WTRO[t]!==false&&sp&&/מתרגמת/.test(sp.textContent))amTrans(t).then(r=>{if(sp.isConnected){sp.textContent=r&&r.h?r.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,r)}})});
  app.querySelectorAll('[data-wtr]').forEach(b=>b.onclick=()=>{const t=b.dataset.wtr;WTRO[t]=WTRO[t]===false;const sp=b.nextElementSibling;b.textContent=WTRO[t]?'הסתרת התרגום':'תרגום לעברית';if(sp)sp.hidden=!WTRO[t];
    if(WTRO[t]&&sp&&!sp.textContent.trim()){sp.textContent='⏳ מתרגמת…';amTrans(t).then(r=>{if(sp.isConnected){sp.textContent=r&&r.h?r.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,r)}})}});
  fitWords(app)}
/* the dictionary quiz of a free practice ends → back to the practice page */
function jpQuizDone(){if(!Q||!/^JP/.test(String(Q.key||''))||!FP||FP.key!==Q.key)return false;FP=null;fpSave();go({screen:'amfp'});amToast('✓ סיימת את התרגול');return true}

/* ================= 🛤 the path of a word – a detailed explanation page (from the words page, a word's page and progress) ================= */
function amPath(){const back=['amw','amwd','amp','am','amwl','amjv'].includes(S.pfrom)?S.pfrom:'amw';
  const T=[['היום','למידה','4 סבבים (פירוט למטה).'],...RVI.map(i=>['אחרי '+WREV[i][0],'חזרה '+i+' · '+WREV[i][1],WREV[i][2]]),['כ־'+WLEARN+' יום מההתחלה','🏆 נלמדה','המילה מסומנת ✓ במילון ויוצאת מהחזרות.']];
  app.innerHTML=`<div class="screen am-scr">
    ${amNav(back,back==='amwd'?'המילה':back==='amp'?'התקדמות':back==='am'?'המסע':back==='amwl'?'חזרה לתרגול':'מילים')}
    <div class="am-title"><div><h2>🛤 המסלול של מילה</h2><p>מה קורה למילה מהרגע שמתחילים ללמוד אותה ועד שהיא נלמדה.</p></div></div>
    <div class="am-box"><h4>בקצרה</h4><ol class="am-tl">${T.map(([d,t,x])=>`<li><span class="d">${d}</span><b>${t}</b><small>${x}</small></li>`).join('')}</ol></div>
    <div class="am-box">${JNCOND}</div>
    <div class="am-box"><h4>1 · היום הראשון – למידה</h4>
      <p><b>לפני הלמידה – מיון במילון:</b> קודם עוברים על המילים של הקבוצה בבוחן של המילון ומסמנים ✓ ידעתי / ✗ לא ידעתי. ללמידה נכנסות רק המילים שלא ידעת; מה שסימנת ✓ יוצא מהלמידה.</p>
      <p>4 סבבים (זו עוד לא חזרה). כל סבב נעשה לכל המילים של היום, ורק אחריו מתחיל הבא:</p>
      <ol>${WLRN.map((r,i)=>`<li><b>סבב ${i+1} · ${r[0]}</b> – ${r[1]}</li>`).join('')}</ol><p class="hint" style="margin:0">בסוף הסבבים המילה עוברת ל<b>חזרה 1</b> – בסוף שלב החזרות של אותו יום (קבוצה שלא סיימת – מחר). לכן במילים לחזרה רואים מילים ב"חזרה 1": הן כבר נלמדו, וזו החזרה הראשונה שלהן. <b>טעות בלמידה</b> (בכל אחד מ-4 הסבבים): המילה נשארת באותו סבב וחוזרת בסוף הסבב עם משפט או שאלה אחרים, עד שעונים נכון; עוברים לסבב הבא רק כשכל המילים של הסבב נכונות.</p>
      <p class="hint" style="margin:0">מילה עם כמה פירושים – כל פירוש הוא כרטיס נפרד ועובר מסלול משלו.</p></div>
    <div class="am-box"><h4>2 · כל חזרה (חזרה 1–${WNR})</h4>
      <p>כל מילה מקבלת רק את התרגיל של החזרה שלה (חזרה 1–${WNR} ברשימה למעלה), והוא קובע מה יקרה למילה. אין חזרה שבה כותבים את המילה באנגלית.</p>
      <p>כל חזרה קשה יותר מהקודמת, ובכל חזרה יש משפט חדש שלא היה לך עם המילה: בהתחלה משפטים קלים, ובהמשך משפטים ארוכים וקשים מהשאלות. כשאין במאגר משפט מתאים ברמה הזו, נכתב משפט חדש בשבילך. משפט שנלקח מהשאלות מסומן "📘 מתוך שאלות האמירנט" עם סוג השאלה והיחידה.</p></div>
    <div class="am-box"><h4>3 · מה קובע אם מתקדמים</h4>
      <ul><li><b>נכון</b> – המילה עוברת לחזרה הבאה, שרחוקה יותר בזמן.</li>
      <li><b>רמז</b> – יש רק בחזרה 3 (${WREV[3][1]}): נכון עם רמז = אותה חזרה שוב, באותו מרווח.</li>
      <li><b>טעות</b> – המילה נשארת באותה חזרה (לא יורדת), ותחזור מחר עם שאלה אחרת (בחזרה ${WNR} – אותו משפט, תשובות אחרות). בחזרות היא לא חוזרת שוב באותו סבב.</li></ul>
      <p class="hint" style="margin:0">דוגמה: מילה בחזרה 4 שטעית בה נשארת בחזרה 4 – מחר תקבלי שוב "${WREV[4][1]}", עם אותו משפט ותשובות אחרות.</p></div>
    <div class="am-box"><h4>4 · מתי המילים מופיעות</h4>
      <ul><li><b>במסע היומי:</b> קודם מילים חדשות, ואז "חזרה על מילים" – כל מה שהגיע זמנו, ובסוף המילים שלמדת היום.</li>
      <li><b>במילים שלי</b> (בעמוד ההתקדמות): כל מילה עם החזרה שהיא נמצאת בה, מתי החזרה הבאה, והיומן של כל תרגול.</li></ul></div>
    <div class="am-box"><h4>5 · מה לא משנה את המסלול</h4>
      <ul><li><b>בחנים, כרטיסיות ומצב רכב במילון</b> – משנים רק את סימוני ✓ / ✗ במילון.</li>
      <li><b>⭐ מילים שכבר ידעת</b> – בכל יום 10 מילים שסימנת ✓ במילון, נפוצות בשאלות וקשות, חוזרות לחיזוק. הן עוברות רק חזרה 1 וחזרה 3, בלי סבבי למידה.</li>
      <li>מילה שעוד לא התחלת ללמוד וסימנת ✓ במילון – כבר לא תיכנס ללמידה. מילה שכבר במסלול ממשיכה בו.</li></ul></div>
  </div>`;
  amBindNav()}

/* ---------- the words she studies: management, history and advice ---------- */
const wAcc=w=>{const L=(w.log||[]).filter(r=>['tr','he2en','cloze','cloze2','mc','hecl','en2he','write','first'].includes(r[1]));if(!L.length)return null;return L.reduce((a,r)=>a+r[2],0)/L.length};
const wHard=w=>w.st>0&&w.st<WMAST&&((w.bad||0)>=3||((w.bad||0)>=2&&(wAcc(w)??1)<.6));
/* the word's place on its path, shown in every review (stage dots + what this review does + where a right answer takes it) */
/* the name of the task a word really gets now (a fallback when it has no fitting sentence) */
const WTN={gs:'הפירוש מההקשר',hecl:'משפט בעברית',tr:'תרגום משפט',mc:'משפט באנגלית',en2he:'הפירוש בעברית'};
const wRevLbl=s=>s>=WMAST?'🏆 נלמדה':s>=1?`חזרה ${s} · ${WREV[s][1]}`:'עוד לא התחילה';
const wFb=(w,s)=>{const t=wTask(w),n=WTN[t];return n&&t!==WPATH[s]?(WPATH[s]==='en2he'?` (הפעם ${n} – טעית בפירוש קודם בסבב הזה)`:` (במילה הזו: ${n} – אין לה משפט מתאים)`):''};
/* the learning round a word is in: 1–4 = סבב 1–4, 5 = finished learning (in the reviews) */
const lrOf=w=>w?(w.lr!=null?w.lr:(w.st===0?1:5)):1;
/* words in the reviews now: finished the 4 learning rounds, not learned yet (Dec 2, her request) */const wInRev=w=>w&&w.st>=1&&w.st<WMAST&&lrOf(w)>=5;
/* a word missed in any learning round goes back to round 1; it starts round 1 again by itself once all the rounds are over (Nov 16, her request) */
/* w.wc = choosing rounds a word already passed on the widget while it still waits for the typed rounds 1–2 (1 = the Hebrew sentence, 2 = the English one too);
   after round 2 the word skips what it already did there */
const lrNext=(w,r)=>r===2&&window.WGON?3+Math.min(2,w.wc||0):r+1;/* the widget is off (Dec 31): every word does all 4 rounds here */
/* Dec 30: for a few hours the rounds had another order (choosing first, w.lv 2) – such words get their place back in the usual order, once */
/* a word waiting in round 2 or later with no right answer of round 1 in its log goes back to round 1 (Dec 31; no w.t bump, every device works out the same) */
function lrSkip(w){if(!w||!(w.st>=1)||!(lrOf(w)>=2&&lrOf(w)<5)||(w.log||[]).length>55)return;const L=w.log||[],F=L.filter(r=>r&&r[1]==='first');if(w.wc!=null)F.shift();/* the first answer on the widget */if(F.some(r=>r[2]>0)||L.some(r=>r&&(r[1]==='gs'||r[1]==='tr')&&r[2]>0))return;w.lr=1;delete w.wc}
function lrFix(w){if(!w||w.lv!==2)return;if(w.st>=1&&w.lr!=null&&w.lr<5){const o=w.lr,p=w.tp||0,c=o>=3?2:o-1;if(p===1)w.lr=3+c;else{w.lr=o===4||p===2?2:1;w.wc=c}if(w.lr>=5){w.lr=5;delete w.wc}}w.lv=3;delete w.tp}
/* a new word whose first answer is given on the widget: it enters the learning and counts for the day's step */
function wFresh(w,ok){w.lr=1;w.wc=0;w.st=1;w.due=amNow()+WINT[1];if(ok)w.ok=(w.ok||0)+1;else w.bad=(w.bad||0)+1;if(WS.jr)jrCount(WS.jr);AMS.nd[dayKey()]=(AMS.nd[dayKey()]||0)+1}
function wRequeue(w){if(!WS||!WS.perWord)return;const L=wLive(w),k=wK(w);L.lr=WS.round>2&&lrOf(L)<3?lrOf(L):WS.round||lrOf(L);L.t=amNow();
  /* a miss stays in its round and comes again at the end of that round with another question; the round isn't left until every word is right
     (Nov 18, her request – no going back to round 1); the round's total grows at once */
  if(WS.list.indexOf(k,WS.i+1)<0)WS.list.push(k);wSave()}
/* ONE look for a word's path everywhere: learning rounds 1–4 · reviews 1–6 · 🏆
   o.counts = how many of the round's words wait in each learning round (tap = go there), o.free = free practice */
function wTrack(w,o){o=o||{};const pw=!!(WS&&WS.perWord&&WS.round&&w&&!o.free&&WS.list&&WS.list[WS.i]===wK(w));const lr=pw?WS.round:w?lrOf(w):(o.cur||1),s=w?Math.min(w.st,WMAST):0,inRev=!pw&&w&&lr>=5&&s>=1,ch=(t,cls,i)=>o.counts?`<button class="${cls}" data-round="${i}">${t}<small>${o.counts[i-1]}</small></button>`:`<span class="${cls}">${t}</span>`;
  /* after answering in a learning round the chips stay on the round just played (Nov 25, her request – like the reviews); the line under them says where the word went */
  const lc=lr;
  const rd=[1,2,3,4].map(i=>ch(i,(w&&(inRev||lc>i))?'done':(lc===i&&!inRev&&(w||o.cur))?'on':'',i)).join('');
  /* after answering, the chips keep the review she just did marked (her request); the line under them says where the word went */const sr=inRev&&WS&&WS.res&&WS.step!=='tr'&&!o.free&&WS.res.st0>=1?Math.min(WS.res.st0,6):s;
  const rv=wRevs(w).map(i=>`<span class="${inRev?(i<sr?'done':i===sr?'on':''):''}">${i}</span>`).join('')+`<span class="${sr>=WMAST?'on':''}">🏆</span>`;
  const res=WS&&WS.res&&WS.step!=='tr'&&!o.free;let now='';
  if(w&&!w.k&&o.free)now='המילה עוד לא נכנסה ללמידה';
  else if(w&&s>=WMAST)now='🏆 המילה נלמדה';
  else if(w&&inRev)now=res?(WS.res.ok===false?(WS.res.st0!=null&&WS.res.st0!==s?`✗ לא נכון – המילה ירדה לחזרה ${s} ותחזור מחר, עם שאלה אחרת`:`✗ ${WS.res.no?'סימנת "לא יודעת"':'לא נכון'} – המילה נשארת בחזרה ${s} ותחזור מחר, ${s===WNR&&w.kp?'עם אותו משפט ותשובות אחרות':'עם שאלה אחרת'}`):(WS.re||[]).includes(wK(w))&&WS.res.ok?`✓ נכון – המילה עוברת · עכשיו חזרה ${s}${w.kn?'':` מתוך ${WNR}`} · הבאה ${wWhen(w.due)}`:(()=>{const s0=WS.res.st0;/* say which review she just did and where the word went (her question: "how is this review 2?") */return s0!=null&&s0>=1&&s0!==s?`✓ חזרה ${s0} הושלמה – המילה עברה ${s>=WMAST?'ל־🏆 נלמדה':`לחזרה ${s} · הבאה ${wWhen(w.due)}`}`:s0===s?`✓ נכון עם רמז – המילה נשארת בחזרה ${s} · הבאה ${wWhen(w.due)}`:`עכשיו: חזרה ${s}${w.kn?'':` מתוך ${WNR}`} · הבאה ${wWhen(w.due)}`})()):`${w.kn?`חזרה ${s} (${s<3?'ראשונה':'שנייה'} מתוך 2)`:`חזרה ${s} מתוך ${WNR} (${WPN[s]} אחרי הלמידה)`} · ${WPATHN[s]}${o.free?'':wFb(w,s)}${o.free?'':` · ${WPATH[s]==='en2he'?'נכון בלי רמז':'נכון'} ← ${wNextSt(w,s)<WMAST?`חזרה ${wNextSt(w,s)} (בעוד ${WPN[wNextSt(w,s)]})`:'🏆 נלמדה'}`}`;
  else if(pw&&WS.res&&(WS.res.rec||WS.res.ok!=null)&&!WS.res.pend){const R=WS.res;
    now=R.ok?(lrOf(w)<5?`✓ נכון – המילה עוברת לסבב ${lrOf(w)} · ${WLRN[lrOf(w)-1][0]}`:`✓ נכון – המילה סיימה את הלמידה ועוברת לחזרה 1 (${wWhen(w.due)})`)
      :`✗ המילה תחזור שוב בסוף סבב ${lr}, עם ${lr===2?'שאלה אחרת':'שאלה אחרת'} – עוברים לסבב הבא רק כשכל המילים של הסבב נכונות`}
  else if(pw&&WS.res&&WS.res.pend)now=`סבב ${lr} מתוך 4 · ⏳ בודקת את התשובה…`;
  else if(w)now=`סבב ${lr} מתוך 4 · ${WLRN[lr-1][0]}${lrNext(w,lr)<5?` ← אם נכון: סבב ${lrNext(w,lr)} · ${WLRN[lrNext(w,lr)-1][0]}`:' ← אם נכון: חזרה 1'} · אם לא: שוב בסוף הסבב`;
  else now=`סבב ${o.cur} · ${WLRN[(o.cur||1)-1][0]}`;
  /* a word that did its earlier rounds before this session says when (her question: "why did it skip round 1?") */
  let bef='';if(pw&&lr>1&&!WS.res&&!o.free){const L=(w.log||[]).filter(r=>r&&r[2]===1&&r[0]<(WS.t0||0));if(L.length&&lrOf(w)===lr&&!(w.log||[]).some(r=>r&&r[0]>=(WS.t0||0)))bef=`✓ את ${lr===2?'סבב 1':`סבבים 1–${lr-1}`} כבר עשית במילה הזו (${wDate(L[L.length-1][0])}), לכן ממשיכים מסבב ${lr}`}
  if(o.free)now='תרגול חופשי – לא משנה את המסלול · '+now;
  const oth=w&&res&&inRev?Object.values(AMS.w).filter(x=>x!==w&&wK(x)!==wK(w)&&String(x.e).toLowerCase()===String(w.e).toLowerCase()&&x.st>=1):[];
  return `<div class="am-mpath"><div class="am-trk">${w&&w.kn&&inRev?'':`<div class="g g1"><b>למידה${o.counts?' · מילים בכל סבב':''}</b><div class="am-path">${rd}</div></div>`}${!o.free&&!inRev&&!(w&&s>=WMAST)?'':`<div class="g g2"><b>חזרות</b><div class="am-path">${rv}</div></div>`}</div>
    <p>${now}<span style="white-space:nowrap"> · <button class="link small-link" data-path="1">🛤 המסלול</button></span>${w&&inRev&&!o.free?`<span style="white-space:nowrap"> · <button class="link small-link" data-rpl="${esc(wK(w))}">📜 החזרות של המילה</button></span>`:''}</p>${bef?`<p class="am-bef">${bef}</p>`:''}${oth.length?`<p class="hint" style="margin:2px 0 0">כאן תרגלת את הפירוש <b>${esc(w.h)}</b>. ${oth.length>1?'לפירושים האחרים':'לפירוש האחר'} של <bdi>${esc(w.e)}</bdi> יש חזרות נפרדות: ${oth.map(x=>`${esc(x.h)} – ${x.st>=WMAST?'כבר נלמד 🏆':'בחזרה '+x.st}`).join(' · ')}</p>`:''}</div>`}
const wMiniPath=w=>wTrack(w,{});
/* reviews come by day (from 05:00), so later reviews are named by day: מחר / בעוד יומיים / בעוד n ימים */const wWhen=t=>{const d=t-amNow();if(d<=0)return 'עכשיו';const nm=wNextMorning();if(t<nm){if(d<36e5)return 'בעוד '+Math.max(1,Math.round(d/6e4))+' דק׳';return 'היום'}const n=1+Math.floor((t-nm)/DAY);return n===1?'מחר':n===2?'בעוד יומיים':'בעוד '+n+' ימים'};
const wDate=t=>{const d=new Date(t);return d.getDate()+'.'+(d.getMonth()+1)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
/* Dec 14 (her request – Claude can't reach her saved data from its workspace): one file with everything saved on this device (no Gemini keys), shared / downloaded, to attach to the chat */
async function dataExport(){const o={v:1,t:new Date().toISOString(),ua:navigator.userAgent,ls:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^dict/.test(k)||/GemKey|gk/i.test(k))continue;o.ls[k]=localStorage.getItem(k)}
  try{if(o.ls.dictAm){const a=JSON.parse(o.ls.dictAm);delete a.gk;o.ls.dictAm=JSON.stringify(a)}}catch(e){}
  const name='dictionary-data-'+dayKey()+'.json',blob=new Blob([JSON.stringify(o)],{type:'application/json'}),f=new File([blob],name,{type:'application/json'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);amToast('📤 הקובץ ירד – צרפי אותו לשיחה עם Claude')}
function amMyWords(){if(!AMD)return amLoading();if(S.wf==='done')S.wf='mast';const f=S.wf||'due',all=Object.values(AMS.w);
  const F={due:['לחזרה',w=>wIsDue(w)],rev:['בחזרות',w=>wInRev(w)&&!w.kn],kn:['⭐ ידעת וחזרו',w=>w.kn&&w.st>=1],learn:['בלמידה',w=>w.st>=1&&w.st<WMAST&&lrOf(w)<5],hard:['קשות',wHard],mast:['סיימו 🏆',wMastered],knew:['ידעת במיון',wKnewSort],wait:['מחכות',w=>w.st===0]};
  const L=all.filter(F[f][1]).sort((a,b)=>f==='learn'||f==='due'?a.due-b.due:(b.t||0)-(a.t||0));
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amp','התקדמות')}
    <div class="am-title"><span class="gi g-w">📒</span><div><h2>המילים שלי</h2><p>${all.length} מילים · לחצי על מילה לראות את היומן וההמלצה שלה</p></div></div>
    <div class="am-tabs">${Object.entries(F).map(([k,[t,fn]])=>`<button data-wf="${k}" aria-pressed="${k===f}">${t} <small>${all.filter(fn).length}</small></button>`).join('')}</div>
    ${(f==='rev'||f==='mast'||f==='knew')?(()=>{const O=all.map(w=>[w,wReplayOff(w)]).filter(x=>x[1]);return O.length?`<div class="am-box"><h4>⚠️ ${O.length} ${O.length>1?'מילים רשומות':'מילה רשומה'} בחזרה שלא מתאימה ליומן</h4><ul class="am-wl">${O.map(([w,o])=>`<li><button data-wk="${esc(wK(w))}"><span class="e" dir="ltr">${esc(w.e)}</span><span class="h">${esc(w.h||'')}</span><span class="m">רשומה ${o.now>=WMAST?'🏆':'חזרה '+o.now} · לפי היומן ${o.log>=WMAST?'🏆':'חזרה '+o.log}</span></button></li>`).join('')}</ul><button class="btn secondary" id="rplAll">לתקן את כולן לפי היומן</button></div>`:`<p class="hint" style="margin:0">✓ בדקתי את היומן של כל מילה – כל המילים רשומות בחזרה הנכונה.</p>`})():''}
    ${f==='kn'?'<p class="hint" style="margin:0">מילים שסימנת ✓ במילון וחזרו לחיזוק, כי הן נפוצות בשאלות וקשות. יש להן רק חזרה 1 וחזרה 3. מילים נוספות יגיעו רק אחרי שתסיימי את כל אלה.</p>':''}${(f==='rev'||f==='kn')&&L.length?`<p class="hint" style="margin:0">${L.filter(wInRev).length} מילים בחזרות כרגע${L.filter(wIsDue).length?' · '+L.filter(wIsDue).length+' מחכות לחזרה היום':''}</p>`+(f==='kn'?KNREV.concat(WMAST):RVI).map(i=>{const G=L.filter(w=>w.st===i);return G.length?`<h4 class="am-rvh">${i>=WMAST?'🏆 סיימו':`חזרה ${i} · ${esc(WREV[i]?WREV[i][1]:'')}`} <small>${G.length}</small></h4><ul class="am-wl">${G.map(w=>`<li><button data-wk="${esc(wK(w))}"><span class="e" dir="ltr">${esc(w.e)}</span><span class="h">${esc(w.h||'')}</span><span class="m">${w.st>=WMAST?'✓ סיימה':wIsDue(w)?'לחזרה היום':'הבאה '+wWhen(w.due)}</span></button></li>`).join('')}</ul>`:''}).join(''):L.length?`<ul class="am-wl">${L.map(w=>{const a=wAcc(w);return `<li><button data-wk="${esc(wK(w))}"><span class="e" dir="ltr">${esc(w.e)}</span><span class="h">${esc(w.h||'')}</span><span class="m">${w.kn?'⭐ ':''}${w.st>=WMAST?'✓ נלמדה':w.st?`חזרה ${w.st} · ${wWhen(w.due)}`:'מחכה'}${a!=null?` · ${Math.round(a*100)}%`:''}</span></button></li>`}).join('')}</ul>`:`<p class="am-empty">${{kn:'עוד אין מילים כאלה. בכל יום נכנסות 10.',rev:'עוד אין מילים בחזרות – מילה נכנסת לחזרות אחרי 4 סבבי הלמידה.',due:'אין מילים לחזרה עכשיו 🎉',learn:'עוד אין מילים בלמידה – התחילי ב"מילים חדשות".',hard:'אין מילים קשות כרגע 💪',done:'עוד אין מילים שנלמדו עד הסוף.',wait:'אין מילים שמחכות. מילים שתוסיפי מהשאלות יופיעו כאן.'}[f]}</p>`}
    <div class="am-box"><h4>כמה מילים חדשות ביום?</h4>${EXB('קובע כמה מילים ייכנסו כל יום ל"מילים חדשות". יותר מילים = יותר חזרות בימים הבאים.')}<div class="seg"><button data-nd="0" aria-pressed="${AMS.na!==0}">אוטומטי</button>${[5,8,12,16].map(n=>`<button data-nd="${n}" aria-pressed="${AMS.na===0&&(AMS.n||8)===n}">${n}</button>`).join('')}</div><p class="hint" style="margin:0">אוטומטי = לפי לוח הזמנים: 13 ביום רגיל, 16 ביום ארוך. <a class="small-link" data-go="amsch">📅 לוח הזמנים</a></p></div>
  </div>`;
  amBindNav();
  app.querySelectorAll('[data-wf]').forEach(b=>b.onclick=()=>{S.wf=b.dataset.wf;persist();draw()});
  {const T=app.querySelector('.am-tabs'),on=T&&T.querySelector('[aria-pressed="true"]');if(on){const r=on.getBoundingClientRect(),t=T.getBoundingClientRect();T.scrollLeft+=(r.left+r.width/2)-(t.left+t.width/2)}}
  const ra=$('rplAll');if(ra)ra.onclick=()=>{let n=0;for(const w of Object.values(AMS.w))if(wReplayOff(w)){wReplayFix(wK(w));n++}amToast('✓ תוקנו '+n+' מילים לפי היומן');draw()};
  app.querySelectorAll('[data-nd]').forEach(b=>b.onclick=()=>{const n=+b.dataset.nd;if(n){AMS.n=n;AMS.na=0}else AMS.na=1;amSave();draw()});
  app.querySelectorAll('a[data-go]').forEach(b=>b.onclick=()=>go({screen:b.dataset.go}));
  app.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>go({screen:'amwd',wk:b.dataset.wk}))}
/* advice for one word, from its history */
function wRec(w){const L=w.log||[],a=wAcc(w),bad=w.bad||0,hints=L.filter(r=>r[3]).length,out=[];
  const by=t=>{const x=L.filter(r=>r[1]===t);return x.length?x.reduce((s,r)=>s+r[2],0)/x.length:null};
  if(w.st===0)return [['🌱','עוד לא התחלת','לחצי "ללמוד עכשיו": אסוציאציה ושליפה. 3 דקות.']];
  if(w.st>=WMAST)return [['🏆','המילה נלמדה','עברה את כל החזרות. אם תפגשי אותה בשאלה ותתלבטי – החזירי אותה ללמידה.']];
  if(wHard(w)){out.push(['🧩','המילה קשה לך',`טעית בה ${bad} פעמים. הזיכרון לא "נאחז" – צריך עוגן חזק יותר.`]);
    out.push(['✨','אסוציאציה חדשה',w.as?'האסוציאציה הנוכחית לא עובדת. בקשי חדשה, מוזרה ומצחיקה יותר – ודמייני אותה 5 שניות.':'אין לה אסוציאציה עדיין – זה הדבר הראשון לעשות.']);
    out.push(['✍️','משפט אישי','למילה קשה כדאי לכתוב משפט קצר על משהו שקרה לך ("✍️ לכתוב משפט" למטה).'])}
  const he2en=by('he2en'),en2he=by('en2he');
  if(he2en!=null&&en2he!=null&&en2he-he2en>=.4)out.push(['↔️','מזהה אבל לא שולפת','כשאת רואה את המילה – את מבינה, אבל קשה לך להוציא אותה מהראש. תרגלי עברית ← אנגלית: "תרגול עכשיו".']);
  if(he2en!=null&&en2he!=null&&he2en-en2he>=.4)out.push(['↔️','שולפת אבל לא מבינה בהקשר','קראי את המשפטים לדוגמה בקול (🔊) ונסי לתרגם אותם.']);
  if(hints>=2)out.push(['💡','נשענת על רמזים',`השתמשת ברמז ${hints} פעמים. בפעם הבאה חכי 5 שניות ונסי לבד לפני שמבקשת רמז.`]);
  if(!out.length)out.push(['✅',a!=null&&a>=.8?'הולך מצוין':'בדרך הנכונה',`החזרה הבאה ${wWhen(w.due)}. אין צורך לעשות יותר – החזרה בזמן היא מה שמקבע.`]);
  return out}
function amWordPage(){if(!AMD)return amLoading();const w=AMS.w[S.wk];if(!w){go({screen:'amwm'});return}
  const cd=wCard(w),x=cd?EXTRA[cd.xid||cd.id]||{}:{},a=wAcc(w),L=(w.log||[]).slice().reverse();
  const RV=wRevs(w),steps=RV.map(i=>`חזרה ${i}<br>${w.kn&&i===1?'היום':WPN[i]}`);
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('amwm','המילים שלי')}
    <div class="am-wordhead"><div class="w" dir="ltr">${SAYB(w.e)}<span>${esc(w.e)}</span></div><div class="m">${esc(w.h||'')}</div>${w.kn?`<p class="hint center am-knn" style="margin:0">${KNT}. סימנת אותה ✓ במילון, ולכן יש לה רק חזרה 1 וחזרה 3.</p>`:''}
      <div class="am-track">${steps.map((t,i)=>`<span class="${w.st>RV[i]?'done':w.st===RV[i]?'on':''}"><i></i>${t}</span>`).join('')}<span class="${w.st>=WMAST?'on done':''}"><i></i>🏆</span></div>
      <p class="hint center" style="margin:0">${w.st>=WMAST?'נלמדה ✓':w.st?`${wRevLbl(w.st)} · ${wWhen(w.due)}`:'עוד לא התחלת ללמוד'} · ✓ ${w.ok||0} · ✗ ${w.bad||0}${a!=null?' · '+Math.round(a*100)+'% הצלחה':''}</p></div>
    <button class="link small-link" id="wdPath" style="align-self:center">🛤 איך עובד המסלול של מילה?</button>
    <div class="am-box"><h4>🎯 ההמלצה שלי בשבילך</h4>${wRec(w).map(([i,t,dd])=>`<div class="am-rec"><span>${i}</span><div><b>${t}</b><p>${dd}</p></div></div>`).join('')}</div>
    <div class="am-cta" style="position:static"><button class="btn" id="wdGo">${w.st===0?'🌱 ללמוד עכשיו':'🧠 תרגול עכשיו'}</button></div>
    ${EXB(w.st===0?'מתחיל את הלמידה של המילה: אסוציאציה, משפט שלך ושליפה.':'שליפה אחת עכשיו מהזיכרון, מחוץ לתור. תשובה נכונה מעבירה את המילה לחזרה הבאה.')}
    ${wMethodBox(w)}
    <div class="am-box"><h4>💡 האסוציאציה שלי</h4>${w.as?`<p>${bdiEsc(w.as)}</p>`:'<p class="hint" style="margin:0">אין עדיין.</p>'}${x.tip&&x.tip!==w.as?`<p class="hint">מהמילון: ${bdiEsc(x.tip)}</p>`:''}<button class="btn secondary" id="wdAs">✨ להחליף אסוציאציה</button>${EXB('פותח את מסך האסוציאציות: לבחור אחרת מהמילון, לבקש 3 חדשות מג׳מיני, או לכתוב לבד.')}</div>
    <div class="am-box"><h4>✍️ משפט משלי (לא חובה)</h4>${(w.mys||(w.my?[w.my]:[])).map(t=>`<p dir="ltr" style="text-align:left;font-family:var(--en)">${SAYB(t,'sm inl')}${esc(t)}</p>`).join('')}<button class="btn secondary" id="wdSent">${(w.mys||[]).length||w.my?'➕ עוד משפט':'✍️ לכתוב משפט עם המילה'}</button>${EXB('לא חובה. משפט אישי עוזר במיוחד למילים קשות. ג׳מיני בודק אותו, והוא ישמש בתרגילי ההשלמה.')}</div>
    ${w.c?`<div class="am-box"><h4>📍 איפה פגשתי אותה</h4><p dir="ltr" style="text-align:left;font-family:var(--en)">${SAYB(w.c,'sm inl')}${esc(w.c)}</p></div>`:''}
    ${w.st>=1&&lrOf(w)>=5?`<div class="am-box"><h4>📜 החזרות שהמילה עברה</h4>${wReplayHtml(w)}</div>`:''}
    <div class="am-box"><h4>🗓 היומן של המילה</h4>${L.length?`<ul class="am-log">${L.map(r=>`<li class="${r[2]>=1?'ok':r[2]>0?'mid':'bad'}"><span>${r[2]>=1?'✓':r[2]>0?'≈':'✗'}</span><b>${WTASKN[r[1]]||r[1]}</b><small>${r[3]?'עם רמז · ':''}${wDate(r[0])}</small></li>`).join('')}</ul>`:'<p class="hint" style="margin:0">עוד אין תרגולים.</p>'}</div>
    <div class="am-row2"><button class="am-pill" id="wdReset">↺ ללמוד מחדש מההתחלה</button>${w.st<WMAST?`<button class="am-pill" id="wdKnow">✓ אני יודעת אותה</button>`:''}</div>
    ${EXB('↺ <b>ללמוד מחדש</b> – המילה חוזרת ל"מחכות" ותילמד שוב מההתחלה (היומן נשמר). · ✓ <b>אני יודעת אותה</b> – מסמנת שנלמדה (🏆) ומסמנת ✓ במילון.')}
  </div>`;
  amBindNav();
  $('wdPath').onclick=()=>go({screen:'ampath',pfrom:'amwd'});
  $('wdGo').onclick=()=>{const k=wK(w);WS={mode:w.st===0?'new':'one',list:[k],i:0,step:w.st===0?'meet':'recall',hint:0,from:'amwd',ok:0,bad:0};wSave();go({screen:'amwl'})};
  $('wdAs').onclick=()=>{const k=wK(w);WS={mode:'new',list:[k],i:0,step:'meet',hint:0,from:'amwd',assocOnly:1};wSave();go({screen:'amwl'})};
  $('wdSent').onclick=()=>{WS={mode:'one',list:[wK(w)],i:0,step:'write',hint:0,from:'amwd',sentOnly:1,draft:''};wSave();go({screen:'amwl'})};
  $('wdReset').onclick=()=>{delete w.kn;delete w.kx;w.st=0;w.due=0;w.t=amNow();amSave();draw()};
  const kn=$('wdKnow');if(kn)kn.onclick=()=>{wLog(w,'known',1,0);wMaster(w);w.t=amNow();amSave();draw()}}
function wSave(){if(JVR)return;try{LS.set('dictAmWs',JSON.stringify(WS));amSessPut('ws',WS)}catch(e){}}
try{WS=JSON.parse(LS.get('dictAmWs')||'null')}catch(e){}
/* a round saved on this device before sessions were synced (or never sent) is sent now, so the other devices see it */
setTimeout(()=>{try{if(WS&&!((AMS.ss||{}).ws&&AMS.ss.ws[0]))amSessPut('ws',WS);if(AQ&&!((AMS.ss||{}).aq&&AMS.ss.aq[0]))amSessPut('aq',AQ)}catch(e){}},0);
function wStart(mode,keys,cnt,today){
  if(mode==='collect'){const L=(keys||[]).filter(k=>AMS.w[k]&&AMS.w[k].st===0);if(!L.length)return;WS={mode:'new',perWord:1,list:L,i:0,step:'tr',hint:0,from:S.screen,ok:0,bad:0,collect:1,t0:amNow()};if(JRGO){WS.jr=JRGO;WS.from='am';JRGO=null}wSave();go({screen:'amwl'});return}
  if(mode==='rev'){let d=today?wDueR('rev2',cnt||0):wDue(cnt||0);if(!d.length)return;/* today's words last */d=d.filter(w=>!wLrnToday(w)).concat(d.filter(wLrnToday));WS={mode,t0:amNow(),list:d.map(w=>wK(w)),i:0,step:'recall',hint:0,from:S.screen==='am'?'am':'amw',ok:0,bad:0}}
  else{const n=cnt||Math.max(0,wNPer()-wNewToday());if(!n)return;const q=wQueue(n);if(!q.length)return;
    q.forEach(w=>{if(w.fresh){const x=wAdd(w.e,w.h,w.c,w.src,w.k);}});q.splice(0,q.length,...q.filter(w=>AMS.w[wK(w)]));if(!q.length)return;WS={mode,perWord:1,t0:amNow(),list:q.map(w=>wK(w)),i:0,step:'tr',hint:0,from:S.screen==='am'?'am':'amw',ok:0,bad:0}}
  if(JRGO){WS.jr=JRGO;WS.from='am';JRGO=null}
  wSave();go({screen:'amwl'})}
/* which active task a review of stage st gets */
/* the fixed path of a word. Learning: 1 הכרות → 2 שליפה (he→en) → 3 בחירה במשפט (end of the round).
   Reviews by stage (Nov 6, her request – no stage where she writes the English word): 1 (20 min) Hebrew sentence – choose the English word ·
   2 (1 day) translate an English sentence · 3 (3 days) another English sentence – choose from 4 · 4 (7 days) the meaning in Hebrew ·
   5 (14 days) translate an English sentence · 6 (30 days) another English sentence – choose from 4 → learned. No warm-up before a review. */
const WPATH_ALL=[null,'hecl','mc','en2he','tr','mc','tr'],WPATH=WKEEP.map(i=>WPATH_ALL[i]);
const WPATHN=WREV.map(r=>r?r[1]:'');
/* a choosing task for the word (never writing it in English): Hebrew sentence → English sentence → its meaning in Hebrew */
/* a Hebrew-sentence task stays Hebrew – never switched to an English sentence (Nov 16, her request) */
/* after a mistake the same question never comes again (Nov 16, her request): a Hebrew sentence she missed is skipped (w.used 'he:…'),
   when no other Hebrew sentence can be had the task becomes the meaning in Hebrew; a missed "meaning in Hebrew" (w.e2hBad) becomes a sentence task */
/* no Hebrew sentence → an English sentence to choose in (her request, Nov 25), not "הפירוש בעברית" */
const wPick=(w,he)=>he?(wHeOk(w)?'hecl':(wRevNow(w)||wCtx(w)||wOther(w))?'mc':'en2he'):(wCtx(w)||wOther(w))?'mc':wHeOk(w)?'hecl':'en2he';
/* Jan 1 (her request): a mistake in the LAST review (4) keeps its sentence – tomorrow the same sentence comes again, only the options are drawn anew.
   w.kp = the task it was asked in (an English sentence, or the Hebrew one it fell back to) */
const wKeepS=w=>!!(WS&&WS.mode==='rev'&&!WS.perWord&&w&&w.st===WNR);
function wKeepSent(w,task){const R=WS.res||{},cu=WS.cur&&WS.cur.k===wK(w)?WS.cur:null;
  if(task==='mc'){const en=R.en||cu&&cu.en||w.rv&&w.rv.en;if(!en)return false;const o=w.rv&&w.rv.en===en?w.rv:cu&&cu.en===en?cu:{};
    w.rv={st:WNR,en,he:o.he||R.he||'',src:o.src||R.src||'dict',lab:o.lab||R.lab||''};w.used=(w.used||[]).filter(x=>x!==en);w.kp='mc';return true}
  if(task==='hecl'&&R.he){w.rvh={he:R.he,en:R.en||'',src:R.src==='dict'||!R.src?'bank':R.src,lab:R.lab||'',g:1};w.used=(w.used||[]).filter(x=>x!=='he:'+R.he&&x!==R.en);w.kp='hecl';return true}
  return false}
/* a missed question: its sentence goes to w.used, its options are drawn again */
function wMiss(w){w=wLive(w);const k=wK(w),t=WS&&WS.res&&WS.res.task||wTaskNow(w);
  if(t==='hecl'&&!wKeepS(w)){const s=wHeSent(w);if(s&&!(w.used||[]).includes('he:'+s))w.used=(w.used||[]).concat('he:'+s).slice(-24)}
  if(t==='en2he')w.e2hBad=(WS&&WS.t0)||1;/* only for the redo at the end of THIS round (was kept forever and turned every later review 3 into an English sentence) */
  if(WS&&WS.opts)delete WS.opts[k];if(WS&&WS.gopts)delete WS.gopts[k]}
const wE2hBadNow=w=>!!(w.e2hBad&&WS&&(WS.t0?w.e2hBad===WS.t0:w.e2hBad!==1)&&(WS.re||[]).includes(wK(w)));
function wTask(w){let t=WPATH[w.st]||'mc';if(w.kp==='hecl'&&w.st===WNR&&w.rvh&&w.rvh.he&&wHeOk(w))return 'hecl';
  if(t==='en2he'&&wE2hBadNow(w))t=wPick(w,0)==='en2he'?'en2he':wPick(w,0);
  if(t==='hecl')t=wPick(w,1);
  else if(t==='mc')t=wPick(w,0);
  return t}
const wCtx=w=>{const c=wCard(w);return [w.my,w.c,c&&c.s].find(x=>x&&blankOut(x,w.e))||''};
const wTaskNow0=w=>WS&&WS.step==='first'?wPick(w,1):WS&&WS.mode==='r2'&&WS.phase==='e2h'?'en2he':WS&&WS.mode==='r2'&&WS.phase==='he'?wPick(w,1):WS&&WS.mode==='r2'?wPick(w,0):wTask(w);
/* Dec 9: an English-sentence task whose word has no fresh sentence (RVERR – only sentences she already had are left) becomes a Hebrew sentence, else the meaning in Hebrew */
const wTaskNow=w=>{const sd=typeof wgSd==='function'&&wgSd(w);if(sd)return sd.task;const t=wTaskNow0(w);if(t==='mc'&&w&&!(WS&&WS.res)&&RVERR[wK(w)]&&wRevNow(w)){const L=wLive(w),tg=(wSM(w)||{}).tag;if(!(L.rv&&L.rv.st===tg&&L.rv.en))return wHeOk(w)&&!(WS&&WS.phase==='he')?'hecl':'en2he'}return t};
/* the Hebrew translation of the word's example sentence, with the meaning taken out */
function heBlank(tr,h){if(!tr||!h)return '';const vs=String(h).replace(/\(.*?\)/g,'').split(/[,;/·]/).map(x=>x.trim().replace(/[-־]$/,'')).filter(x=>x.length>1).sort((a,b)=>b.length-a.length);
  const E=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  for(const v of vs){for(const pat of [E(v),v.length>3?E(v.slice(0,-1))+'[א-ת]{0,3}':null]){if(!pat)continue;
    const m=new RegExp('(^|[^א-ת])([ובכלהמש]{0,2})('+pat+')(?![א-ת])').exec(tr);if(m){const at=m.index+m[1].length+m[2].length;return tr.slice(0,at)+'_____'+tr.slice(at+m[3].length)}}}return ''}
function wHeSent(w){const c=wCard(w);if(!c||!c.s)return '';const x=EXTRA[c.xid||c.id]||{};
  /* trm = the translation with the word(s) for this meaning marked [[…]] (Nov 16: every card whose translation can't be blanked automatically) */
  if(x.trm&&/\[\[[^\]]+\]\]/.test(x.trm))return x.trm.replace(/\[\[[^\]]+\]\]/g,'_____');return heBlank(x.tr,w.h)}
/* a Hebrew sentence with gaps → html: '?' gaps before answering; after, each gap gets its part of the English word ("both... and" → both / and) */
function heGapHtml(he,e,fill){const n=(String(he).match(/_{4,}/g)||[]).length,ps=String(e).split(/\s*(?:\.\.\.|…)\s*/).map(x=>x.trim()).filter(Boolean);let i=0;
  /* a space between the English word and a Hebrew letter glued to the gap ("חוץ מ___טום" → "חוץ מ but טום", her screenshot) */
  const L=/[\u0590-\u05FFA-Za-z0-9]/;
  return esc(he).replace(/_{4,}/g,(m,o,str)=>{const k=i++;if(!fill)return '<span class="am-gap">&nbsp;?&nbsp;</span>';const t=n>1&&ps.length===n?ps[k]:k?'…':e;
    return (L.test(str[o-1]||'')?' ':'')+'<bdi class="am-fill">'+esc(t)+'</bdi>'+(L.test(str[o+m.length]||'')?' ':'')})}
/* a Hebrew sentence with the word's place empty, for "משפט בעברית" (Nov 16, her report: review 1 sometimes showed an English sentence –
   the card's translated example often doesn't contain the meaning word as written, so the task fell back to an English one).
   Order: the card's example → an exam sentence whose book translation has the meaning → a sentence Gemini writes (the Hebrew word
   for the meaning marked) – kept in w.rvh until the review is graded. Returns {he,en,src,lab} | null (being made) | false (none). */
const HEP={},HEERR={},HEWHY={},HEBG={},GENWHY={};
/* an exam sentence with the word in this meaning (book translation checked for a word with several meanings), easiest first */
/* sentences the word already had (to keep the next one really different – her request: not similar to the previous one) */
function wSeenEn(w){const c=wCard(w),o=[...(w.used||[]).filter(x=>!String(x).startsWith('he:')),...(w.trs||[]).map(t=>t&&t.en),c&&c.s,w.rv&&w.rv.en,w.rvh&&w.rvh.en,w.trc&&w.trc.en];return [...new Set(o.filter(Boolean).map(String))]}
const sToks=(t,w)=>{const f=new Set(wForms(String(w.e).toLowerCase()));return new Set(String(t).toLowerCase().match(/[a-z]+/g)?.filter(x=>x.length>2&&!STOP.has(x)&&!f.has(x))||[])};
function sSim(a,b,w){const A=sToks(a,w),B=sToks(b,w);if(!A.size||!B.size)return false;let n=0;A.forEach(x=>{if(B.has(x))n++});const mn=Math.min(A.size,B.size);return n/(A.size+B.size-n)>=.3||(mn>=2&&n/mn>=.5)}
const wTooSim=(w,t)=>wSeenEn(w).some(o=>o!==t&&sSim(o,t,w));
function wHePick(w){const used=new Set([...(w.used||[]),...(w.heTried||[])]),c=wCard(w),dd=dictFind(w.e),multi=dd&&dd.h.length>1,mt=heToks(w.h);
  return (sPoolX()||[]).filter(p=>QSRC[p.src]&&!used.has(p.t)&&!(c&&p.t===c.s)&&!wTooSim(w,p.t)&&wHas(p.t,w)&&(!multi||(p.he&&pSense(w,p.he))||pPosOk(w,p.t))).sort((a,b)=>a.lvl-b.lvl||a.t.length-b.t.length)[0]||null}
/* Dec 7 (her request – making sentences took too long): the dictionary's own example sentences of OTHER cards that hold this word in this meaning
   (their Hebrew translation contains the meaning, so it can be blanked) – ready at once, no Gemini; used before asking Gemini for a new sentence */
const DSC={};
function dSents(w){if(window.DSOFF)return [];const k=wK(w)+'|'+w.h;if(DSC[k])return DSC[k];const own=wCard(w),out=[],seen=new Set();
  for(const c of DW){if(!c||c===own||!c.s||seen.has(c.s))continue;const x=EXTRA[c.xid||c.id]||{};if(!x.tr)continue;
    if(!wHas(c.s,w)||wProper(c.s,w))continue;const hb=heBlank(x.tr,w.h);if(!hb)continue;seen.add(c.s);out.push({t:c.s,he:x.tr,heb:hb,id:c.id,src:'dict',lab:'',lvl:sLvl(c.s,'dict')})}
  return DSC[k]=out}
const wHeOk=w=>{const s=wHeSent(w),c=wCard(w);return !!((s&&!(w.used||[]).includes('he:'+s)&&!wCardSeen(w)&&!heSeenEn(w,c&&c.s))||(w.rvh&&w.rvh.he&&!heSeenEn(w,w.rvh.en))||((sbOf(w)||{}).h||[]).some(x=>!(w.used||[]).includes(x[1])&&!heSeenEn(w,x[1]))||dSents(w).some(p=>!(w.used||[]).includes(p.t)&&!heSeenEn(w,p.t))||(GKEY()&&(!HEERR[wK(w)]||HEBG[wK(w)])))};
/* the Hebrew sentence of the task. Only the card's own translated example is blanked directly; any other sentence is translated by Gemini,
   which marks the exact Hebrew word(s) for this English word – an exam sentence first (Gemini also says whether the word has this meaning
   there), else a new easy sentence. Returns {he,en,src,lab} | null (being made) | false (none). */
/* the gap of a Hebrew sentence stands where the word stands in the English one, when Hebrew allows it (her request: "I often go to the gym"
   → "אני ___ הולכת לחדר כושר", not "אני הולכת לחדר כושר ___"). Positions are compared as a share of the sentence; a far-off gap is
   rewritten once by Gemini (only the order, the same words), cached on this device in dictHeOrd; without Gemini / on failure the original stays. */
let HEORD={};try{HEORD=JSON.parse(localStorage.getItem('dictHeOrd')||'{}')||{}}catch(e){}const HEORDP={},HEORDS=pObj('heord',HEORD,'dictHeOrd',800);
function heGapPos(he){const t=String(he).trim().split(/\s+/);const i=t.findIndex(x=>/_{4,}/.test(x));return i<0||t.length<2?-1:i/(t.length-1)}
function enWordPos(en,w){const t=String(en).toLowerCase().split(/\s+/).map(x=>x.replace(/[^a-z'-]/g,''));const f=new Set(wForms(String(w.e).toLowerCase().split(/\s+/)[0]));const i=t.findIndex(x=>f.has(x));return i<0||t.length<2?-1:i/(t.length-1)}
/* a Hebrew sentence with a gap is wrong when the meaning being asked is still written outside the gap (Nov 25, her screenshot: "הלקוח הצעיר יטיל ספק ___ הסופי" for question = להטיל ספק – the gap was put on another word) */
const HESTOP=new Set(['של','את','עם','על','אל','כמו','לא','גם','או','זה','זו','יותר','מאוד','משהו','מישהו','דבר','כל','אחד','אחת','אשר','שלא','להיות','היה','היא','הוא','יש','אין']);
function heGapOk(w,s){if(!s||!w||!w.h)return true;const M=[...heToks(w.h)].filter(t=>t.length>=3&&!HESTOP.has(t));if(!M.length)return true;
  const T=[...heToks(String(s).replace(/_{3,}[א-ת]*/g,' '))];return !M.some(m=>T.some(t=>t===m||(t.length>=4&&m.length>=4&&t.slice(1)===m.slice(1))))}
function heOrdered(s,en,w,key){if(!s||!en||(s.match(/_{4,}/g)||[]).length!==1)return s;const a=heGapPos(s),b=enWordPos(en,w);if(a<0||b<0||Math.abs(a-b)<.35)return s;
  /* Dec 24: on screen the sentence shows at once as it is (and stays so); the word order is improved only ahead of time */const kO=wK(w)+'|'+key,onS=WS&&WS.list&&WS.list[WS.i]===wK(w)&&S.screen==='amwl';if(onS&&WS.heRaw===kO)return s;
  if(HEORD[key]!==undefined)return HEORD[key]&&heGapOk(w,HEORD[key])?HEORD[key]:s;if(!GKEY()||window.WGB)return s;if(onS){WS.heRaw=kO;return s}if(HEORDP[key])return null;HEORDP[key]=1;
  const pr=`English sentence: "${en}"\nIts Hebrew translation, with a gap (_____) where the Hebrew for "${w.e}" (${w.h}) goes: "${s}"\nIn the English the word "${w.e}" stands in a different place in the sentence than the gap in the Hebrew. Rewrite the Hebrew so the gap stands in the same place as "${w.e}" in the English – ONLY if that is correct, natural Hebrew; change only the word order, keep the same words, keep exactly one _____ (with any letter that is glued to it, like ב / ל / ה). If Hebrew word order doesn't allow it, return the sentence unchanged.\nJSON: {"he":"..."}\n${AIHE}`;
  Promise.race([aiRun('','',null,{prompt:pr,temp:.2}),new Promise(r=>setTimeout(()=>r(null),12000))]).then(r=>{const h=r&&r.j&&String(r.j.he||'').trim();
    const ok=h&&(h.match(/_{4,}/g)||[]).length===1&&Math.abs(h.replace(/_+/g,'').length-s.replace(/_+/g,'').length)<=6&&heGapOk(w,h.replace(/_{4,}/,'_____'));
    if(ok||r&&r.j){HEORD[key]=ok?h.replace(/_{4,}/,'_____'):'';HEORDS.save();}
    else HEORD[key]='';delete HEORDP[key];if(S.screen==='amwl')amRedrawKeep()}).catch(()=>{HEORD[key]='';delete HEORDP[key];if(S.screen==='amwl')amRedrawKeep()});return null}
/* the card's own Hebrew sentence is its example sentence in Hebrew – once that English sentence was shown (the translation round, an earlier Hebrew task) it is a repeat, so Gemini makes a new one; the card's sentence stays only as the fallback when Gemini can't (Nov 25, her report) */
const wCardSeen=w=>{const c=wCard(w),e=c&&c.s;if(!e)return false;return (w.trs||[]).some(t=>t&&t.en===e)||(w.used||[]).includes(e)||(w.trc&&w.trc.en===e)||(w.log||[]).some(l=>l&&l[1]==='hecl')};
/* a meaning that is only prefix phrases (than = מ-, that = ש-): the brackets must hold exactly that phrase – "[[ממני]]" hid "me" too (Dec 2, her screenshot "אחי מבוגר ___.") */
function hePrefOk(w,b){const ph=String(w.h||'').replace(/\(.*?\)/g,' ').split(/[,/;·]+/).map(x=>x.trim()).filter(Boolean);
  if(!ph.length||!ph.every(x=>/[-־]$/.test(x)))return true;const B=String(b).trim();return ph.some(x=>x.replace(/[-־]$/,'').trim()===B)}
/* the English sentences she already saw for this word (Dec 8, her request: a Hebrew sentence is never the translation of one of them) */
function wEnShown(w){return [...(w.used||[]).map(String).filter(x=>!x.startsWith('he:')),...(w.trs||[]).map(t=>t&&t.en),w.rv&&w.rv.en,w.trc&&w.trc.en].filter(Boolean)}
const heSeenEn=(w,en)=>!!en&&wEnShown(w).some(o=>o===en||sSim(o,en,w));
function heFail(k,fg){HEERR[k]=1;if(!fg)HEBG[k]=1;const g=GENWHY[k],RJ=HEWHY[k+'|rj']||{},top=Object.entries(RJ).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,2);
  HEWHY[k]=g&&!['rejected','verify'].includes(g)?aiWhyText(g):top.length?'ג׳מיני כתב משפטים, אבל הם לא עברו את הבדיקות ('+top.join(', ')+')':g==='verify'?'ג׳מיני כתב משפטים, אבל הבדיקה מצאה שהם לא טבעיים או לא בפירוש הנכון':'ג׳מיני לא ענה'}
function wHeRev(w){{const sd=typeof wgSd==='function'&&wgSd(w);if(sd&&sd.he)return sd}const s=wHeSent(w),c=wCard(w);if(s&&!(w.used||[]).includes('he:'+s)&&!wCardSeen(w)&&!heSeenEn(w,c&&c.s)&&(heGapOk(w,s)||HEERR[wK(w)]||!GKEY())){const o=heOrdered(s,c&&c.s||'',w,'c:'+(c&&c.id));if(o===null)return null;return {he:o,en:c&&c.s||'',src:'dict'}}
  w=wLive(w);/* Dec 2 (her request): Hebrew-sentence tasks never use exam-question sentences (those stay for English sentences) – a stored one is dropped */
  if(w.rvh&&w.rvh.he&&(!heGapOk(w,w.rvh.he)||MOJI.test(w.rvh.he)||(!(WS&&WS.res)&&heSeenEn(w,w.rvh.en))||(w.rvh.src&&w.rvh.src!=='ai'&&w.rvh.src!=='dict2'&&w.rvh.src!=='bank')))delete w.rvh;if(WS&&WS.cur&&WS.cur.k===wK(w)&&WS.cur.he&&MOJI.test(WS.cur.he))WS.cur=null;if(w.rvh&&w.rvh.he)return w.rvh;const k=wK(w);
  {const B=sbOf(w),U=w.used||[];if(B&&B.h)for(const x of B.h){const m=/\[\[([^\]]+)\]\]/.exec(x[0]||'');if(!m)continue;const he=x[0].replace(m[0],'_____').trim();
    if(U.includes('he:'+he)||U.includes(x[1])||heSeenEn(w,x[1])||wTooSim(w,x[1])||!heGapOk(w,he))continue;const L=wLive(w);L.rvh={he,en:x[1],src:'bank',lab:'',g:1};L.t=amNow();amSave();return L.rvh}}
  /* another card's example sentence in this meaning, blanked – at once (Dec 7) */
  {const U=w.used||[],D=dSents(w).filter(p=>!U.includes(p.t)&&!wTooSim(w,p.t)&&!heSeenEn(w,p.t)&&heGapOk(w,p.heb)&&(p.heb.match(/_{4,}/g)||[]).length===1);
    if(D.length){const p=D.slice().sort((a,b)=>a.t.length-b.t.length)[0],o=heOrdered(p.heb,p.t,w,'c:'+p.id);if(o===null)return null;const L=wLive(w);L.rvh={he:o,en:p.t,src:'dict2',lab:'',g:1};L.t=amNow();amSave();return L.rvh}}
  /* a failure while preparing ahead (another word on screen, background quota gate) doesn't lock the word: when it is on screen it tries once more */
  if(HEERR[k]&&HEBG[k]&&WS&&WS.list&&WS.list[WS.i]===k&&!BQ){delete HEERR[k];delete HEBG[k]}
  if(window.WGB)return false;if(HEERR[k]||!GKEY())return false;if(HEP[k])return null;HEP[k]=1;const fg0=!!(WS&&WS.list&&WS.list[WS.i]===k&&!BQ);
  const P=wHePick(w),mark=`In the Hebrew translation wrap the Hebrew word(s) that translate "${w.e}" in double square brackets, e.g. [[מילה]] – exactly once, and nothing else in brackets. The brackets must hold the words that mean "${w.h}" (the whole expression, e.g. a verb with its noun), and that meaning must not appear anywhere outside the brackets. Put them in the same place in the sentence as "${w.e}" stands in the English, whenever that is correct, natural Hebrew. Bracket ONLY the translation of the word – never a pronoun or noun joined to it: when the meaning is a prefix letter (like מ- / ל- / ש-), bracket just that letter before a separate noun (e.g. הבית שלי גדול [[מ]]הבית שלך), and don't use a form where it is merged with a pronoun (ממני / לך / שלו), because hiding it would hide the pronoun too. The sentence with the bracketed words hidden must still say everything the English says – when a Hebrew verb carries its subject (e.g. הסקנו = we inferred), write the subject as its own word (אנחנו [[הסקנו]]), so nothing is lost when the word is hidden.`;
  const mkIn=P=>`Here is an English sentence: "${P.t}"\nDoes the word "${w.e}" in it have exactly this meaning: "${w.h}" (Hebrew)?${wSense(w)} Then translate the sentence into natural Hebrew. ${mark}\nJSON: {"fits":true or false,"he":"the Hebrew translation with [[...]]"}\n${AIHE}`;
  const seen=wSeenEn(w).slice(-8),pNew=`Write ONE short, easy English sentence (CEFR A2–B1, 6–14 words, everyday situation) that uses the English word "${w.e}" in exactly this meaning: "${w.h}" (Hebrew)${wSense(w)} – and its natural Hebrew translation. The sentence must sound natural and realistic – something a native speaker would really say about a real situation (e.g. NOT "put our travel bags in this case" – bags don't go inside a case). Never use a fixed expression in which the word has another meaning (e.g. "in this case" = במקרה הזה, when the meaning is a box). ${mark}${seen.length?`\nIt must be COMPLETELY different from these sentences – another situation, other people, another place, other words (not a variation of them): ${JSON.stringify(seen)}`:''}\nJSON: {"en":"the English sentence","he":"the Hebrew translation with [[...]]"}\n${AIHE}`;
  const ask=pr=>Promise.race([aiRun('','',null,{prompt:pr,temp:.6}),new Promise(r=>setTimeout(()=>r(null),25000))]);
  /* Dec 9 (her question "why can't Gemini make a Hebrew sentence?"): every rejected candidate records why, shown on the page when it fails */
  const RJ=HEWHY[wK(w)+'|rj']={};const rj=c=>{RJ[c]=(RJ[c]||0)+1;return false};
  const takeOk=(he,en)=>{const m=/\[\[([^\]]+)\]\]/.exec(he||'');if(!m)return rj('בלי סימון של המילה');if(!hePrefOk(w,m[1]))return rj('הסימון לא מדויק');if(MOJI.test(he))return rj('אותיות משובשות');if(!en||!wHas(en,w))return rj('המילה לא במשפט');if(wTooSim(w,en)||heSeenEn(w,en))return rj('דומה למשפט שכבר היה');if(!senseOk(w,he,m[1]))return rj('פירוש אחר של המילה');if(!heGapOk(w,he.replace(m[0],'_____')))return rj('הפירוש נשאר מחוץ לחסר');if(/\[\[/.test(he.replace(m[0],'')))return rj('יותר מחסר אחד');return true};
  const take=(he,en,src,lab)=>{const m=/\[\[([^\]]+)\]\]/.exec(he||'');if(!takeOk(he,en))return false;const L=wLive(w);L.rvh={he:he.replace(m[0],'_____').trim(),en,src,lab:lab||'',g:1};L.t=amNow();amSave();return true};
  const done=()=>{delete HEP[k];if(S.screen==='amwl'&&wOnScr(k))amRedrawKeep()};
  (async()=>{try{
    const ver=async(he,en)=>sentVerify(w,en,String(he||'').replace(/\[\[|\]\]/g,''));
    /* up to 3 exam sentences, then up to 3 new ones (more tries, so a review keeps its Hebrew-sentence task instead of falling back) */
    for(let b=0,Q=null&&P;b<3&&Q;b++,Q=wHePick(w)){const r=await ask(mkIn(Q)),j=r&&r.j;if(j&&j.fits!==false&&await ver(j.he,Q.t)&&take(String(j.he||''),Q.t,Q.src,Q.lab))return done();const L=wLive(w);L.heTried=(L.heTried||[]).concat(Q.t).slice(-12)}
    const c=await genChecked(w,bad=>bad.length?pNew+`\nThese sentences were rejected as unnatural or ambiguous – write different ones: ${JSON.stringify(bad)}`:pNew,j=>{const en=String(j.en||'').trim(),he=String(j.he||'');return takeOk(he,en)?{en,he}:null});
    if(c&&take(c.he,c.en,'ai'))return done();heFail(k,fg0);done()}catch(e){heFail(k,fg0);done()}})();
  return null}
/* another English sentence with the word: from the exam questions, passages and books (not the one she learned with) */
let SPOOL=null;
function sPool(){if(SPOOL||!AMD)return SPOOL;const out=[],add=t=>{t=String(t||'').replace(/\s+/g,' ').trim();if(t.length>20&&t.length<230)out.push(t)};
  Object.values(AMD.q).forEach(q=>{if(q.t==='sc')add(q.q.replace(/_{3,}/g,q.o[q.a-1]));else if(q.t==='rs'){add(q.q);q.o.forEach(add)}});
  Object.values(AMD.x).forEach(T=>(T.l.filter(Boolean).join(' ').match(/[^.!?]+[.!?]+/g)||[]).forEach(add));
  (AMD.rd||[]).forEach(T=>T.en.forEach(p=>(p.match(/[^.!?]+[.!?]+/g)||[]).forEach(add)));
  Object.values(AMD.lists||{}).forEach(L=>L.forEach(x=>add(x.s)));return SPOOL=[...new Set(out)]}
/* every sentence with its source and level; exam-question sentences carry their book translation */
let SPOOLX=null;const QSRC={sc:'השלמת משפטים',rs:'ניסוח מחדש',rc:'הבנת הנקרא'};
function sLvl(t,src){const ws=t.split(/\s+/),n=ws.length,L=ws.reduce((a,x)=>a+x.replace(/[^A-Za-z]/g,'').length,0)/Math.max(1,n);
  return n<=12&&L<=5.4&&src!=='rc'?1:(n>=20||L>=6.2)?3:2}
function sPoolX(){if(SPOOLX||!AMD)return SPOOLX;const out=[],seen=new Set(),set={};(AMD.s||[]).forEach(x=>(x.ids||[]).forEach(id=>set[id]=x));
  const add=(t,src,he,lab)=>{t=String(t||'').replace(/\s+/g,' ').trim();if(t.length<=20||t.length>=260||seen.has(t))return;seen.add(t);out.push({t,src,he:String(he||'').replace(/\s*\([^)]*\)/g,'').trim(),lab,lvl:sLvl(t,src)})};
  const labOf=(id,src,opt)=>{const x=set[id],n=String(id).split('-').pop();return QSRC[src]+(x&&x.u?(x.b?` · פרק ${x.u} בספר החזרות`:` · יחידה ${x.u}`):'')+(/^\d+$/.test(n)?` · שאלה ${n}`:'')};
  Object.entries(AMD.q).forEach(([id,q])=>{if(q.nt)return;
    if(q.t==='sc'&&Array.isArray(q.o)&&q.a)add(q.q.replace(/_{3,}/g,q.o[q.a-1]),'sc',q.he,labOf(id,'sc'));
    else if(q.t==='rs'){add(q.q,'rs',q.he,labOf(id,'rs'));if(Array.isArray(q.o)&&q.a)add(q.o[q.a-1],'rs',(q.oh||[])[q.a-1],labOf(id,'rs',1))}});
  Object.entries(AMD.x).forEach(([id,T])=>(T.l.filter(Boolean).join(' ').match(/[^.!?]+[.!?]+/g)||[]).forEach(t=>add(t,'rc','',QSRC.rc+(set[id]&&set[id].u?' · יחידה '+set[id].u:/^b(\d+)-/.test(id)?' · פרק '+id.match(/^b(\d+)-/)[1]+' בספר החזרות':'')+(/^\d+$/.test(String(id).split('-').pop())?' · קטע '+String(id).split('-').pop():''))));
  (AMD.rd||[]).forEach(T=>T.en.forEach(p=>(p.match(/[^.!?]+[.!?]+/g)||[]).forEach(t=>add(t,'rd','','קטע '+T.n))));
  Object.values(AMD.lists||{}).forEach(L=>L.forEach(x=>add(x.s,'list','','')));return SPOOLX=out}
/* the word only inside a name ("the Guide Horse Foundation"): capitalised in mid-sentence while the word itself is lower-case (Dec 2, her screenshot) */
const wProper=(t,w)=>{const e=String(w.e||'');if(!/^[a-z]/.test(e))return false;const re=new RegExp('\\b'+e.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ed|d|ing|ly)?\\b','gi');let m,n=0,pr=0;
  while((m=re.exec(t))){n++;const pre=t.slice(0,m.index).trimEnd();if(/^[A-Z]/.test(m[0])&&pre&&!/[.!?:"“”(–-]$/.test(pre))pr++}return n>0&&pr===n};
const wHas=(t,w)=>!!blankOut(t,w.e)&&(/\s/.test(w.e)?(()=>{const sp=wLongSpans(t,w.e),r=new RegExp('\\b'+w.e.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ed|d|ing|ly)?\\b','gi');let m;while((m=r.exec(t)))if(!wInLong(sp,m.index,m[0].length))return true;return false})():(String(t).match(/[A-Za-z']+/g)||[]).some(x=>wFormMatch(x.replace(/'s$/,''),w.e)&&(x.toLowerCase()===w.e.toLowerCase()||wForms(w.e.toLowerCase()).has(x.toLowerCase())||IRR[x.toLowerCase()]===w.e.toLowerCase())));
/* the sentence of a review: chosen once per review (kept in w.rv until it is graded), never one she already had */
const RVP={},RVERR={};
/* Dec 20: a stored sentence where the word isn't really there (rat in "rated") is dropped too */
const wBadSense=(w,r)=>!!(r&&r.en&&!wHas(r.en,w))||!!(r&&QSRC[r.src]&&((dictFind(w.e)||{h:[]}).h.length>1)&&!pSense(w,r.he)&&!pPosOk(w,r.en||r.t||''));
/* Dec 20 (her request – "shorten making sentences"): a bank of sentences written ahead and checked (src/sbank/*.json → AMD.sb[card id] =
   {e:[[en,he,lv]…], h:[[he with [[gap]], en]…]}) – used before the dictionary's other examples and before Gemini, so a sentence shows at once */
function sbOf(w){if(window.DSOFF||window.SBOFF)return null;const c=wCard(w);return (c&&AMD&&AMD.sb&&AMD.sb[c.id])||null}
function sbEn(w,used,lv){const B=sbOf(w);if(!B||!B.e)return null;const ok=B.e.filter(x=>x&&x[0]&&!used.has(x[0])&&!wTooSim(w,x[0])&&wHas(x[0],w));if(!ok.length)return null;
  const pick=ok.filter(x=>(x[2]||1)===lv);const a=pick.length?pick:lv>=2?ok.filter(x=>(x[2]||1)>=2):ok.filter(x=>(x[2]||1)===1);return a.length?a[0]:(lv===1?null:ok[0])}
function wRevSent(w){w=wLive(w);const sm=wSM(w)||{tag:w.st,lv:WLV[w.st]||1},tg=sm.tag;const cu=WS&&WS.cur;if(cu&&cu.k===wK(w)&&cu.st===tg&&cu.en&&(WS.res||!(wProper(cu.en,w)||((wSM(w)||{}).lv===1&&QSRC[cu.src]&&sLvl(cu.en,cu.src)===3)||((wSM(w)||{}).lv>=3&&cu.src!=='ai'&&cu.src!=='bank'&&cu.en!==(wCard(w)||{}).s&&sLvl(cu.en,cu.src)===1)||wBadSense(w,cu)))){if(!w.rv||w.rv.en!==cu.en){w.rv={st:cu.st,en:cu.en,he:cu.he||'',src:cu.src,lab:cu.lab}}return w.rv}
  /* a stored sentence that doesn't fit (the word inside a name, or a hard exam sentence in an easy review) is dropped before answering */
  if(w.rv&&w.rv.st===tg&&w.rv.en&&!(WS&&WS.res)&&(wProper(w.rv.en,w)||(sm.lv===1&&QSRC[w.rv.src]&&sLvl(w.rv.en,w.rv.src)===3)||(sm.lv>=3&&w.rv.src!=='ai'&&w.rv.src!=='bank'&&w.rv.en!==(wCard(w)||{}).s&&sLvl(w.rv.en,w.rv.src)===1)||wBadSense(w,w.rv))){w.used=[...(w.used||[]),w.rv.en].slice(-24);delete w.rv;if(WS&&WS.cur&&WS.cur.k===wK(w))WS.cur=null;amSave()}
  if(w.rv&&w.rv.st===tg&&w.rv.en){if(WS&&WS.list&&WS.list[WS.i]===wK(w)&&!WS.res)WS.cur=Object.assign({k:wK(w)},w.rv);return w.rv}const k=wK(w),lv=sm.lv;if(RVP[k]||RVERR[k])return null;
  const c=wCard(w),used=new Set([...(w.used||[]),...(w.trs||[]).map(t=>t.en),c&&c.s].filter(Boolean)),dd=dictFind(w.e),multi=dd&&dd.h.length>1,mt=heToks(w.h),P=(sPoolX()||[]).filter(p=>!used.has(p.t)&&!wTooSim(w,p.t)&&wHas(p.t,w)&&!wProper(p.t,w)&&(!multi||(p.he&&pSense(w,p.he))||pPosOk(w,p.t)));
  const ex=P.filter(p=>QSRC[p.src]),at=l=>ex.filter(p=>p.lvl===l),rnd=a=>a[Math.floor(Math.random()*Math.min(a.length,6))];
  const order=lv===1?[at(1)]:lv===2?[at(2),at(1)]:[at(3),at(2)];
  /* Nov 30 (her request): a hard review with no exam sentence gets an easy sentence like review 2 – never a made-up hard one */
  /* Dec 16 (her request – "too easy for review 4"): review 4 without an exam sentence gets a MEDIUM sentence (was easy, Nov 30) */
  const gl=lv>=3?2:lv;
  const set=p=>{const L=wLive(w);L.rv={st:tg,en:p.t,he:p.he||'',src:p.src,lab:p.lab||''};L.t=amNow();if(WS&&WS.list&&WS.list[WS.i]===k){WS.cur=Object.assign({k},L.rv);wSave()}if(p.he)TRC[p.t.toLowerCase()]={h:p.he,src:'הספר'};amSave();
    if(!p.he){amTrans(p.t).then(r=>{const L2=wLive(w);if(L2.rv&&L2.rv.en===p.t&&!L2.rv.he){L2.rv.he=r&&r.h||'';amSave();if(S.screen==='amwl')amRedrawKeep()}})}return L.rv};
  /* Dec 29: learning round 1 should be quick – a short easy sentence first (the bank, a short exam sentence, a short dictionary example), only then a longer one */
  if(tg==='L1'){const sh=t=>t.split(/\s+/).length<=9,b=sbEn(w,used,1);if(b)return set({t:b[0],he:b[1]||'',src:'bank',lab:''});const e1=at(1).filter(p=>sh(p.t));if(e1.length)return set(rnd(e1));
    const d1=dSents(w).filter(p=>p.lvl===1&&sh(p.t)&&!used.has(p.t)&&!wTooSim(w,p.t));if(d1.length)return set(rnd(d1))}
  for(const a of order)if(a.length)return set(lv===1?rnd(a.slice().sort((x,y)=>x.t.length-y.t.length)):rnd(shuffle(a.slice())));
  {const b=sbEn(w,used,gl);if(b)return set({t:b[0],he:b[1]||'',src:'bank',lab:''})}
  /* no exam sentence: another card's example in this meaning (easy, checked by its Hebrew translation) – at once, before asking Gemini (Dec 7) */
  {const D=dSents(w).filter(p=>!used.has(p.t)&&!wTooSim(w,p.t)&&(gl<2||p.lvl>=2)),a=D.filter(p=>p.lvl===1);if(D.length)return set(rnd((a.length?a:D).slice().sort((x,y)=>x.t.length-y.t.length)))}
  const any=()=>{/* Dec 3 (her request): an easy review gets an easy sentence even here – level 1 only, else the card's example, else the shortest */const a=P.filter(p=>gl===1?p.lvl===1:Math.abs(p.lvl-gl)<=1);if(a.length)return set(rnd(shuffle(a.slice())));const cs=c&&c.s&&wHas(c.s,w)&&!used.has(c.s)&&!wProper(c.s,w)?{t:c.s,src:'dict',he:(EXTRA[c.xid||c.id]||{}).tr||''}:null;if(gl===1&&cs)return set(cs);if(P.length)return set(P.slice().sort((x,y)=>x.t.length-y.t.length)[0]);if(cs)return set(cs);/* Dec 9 (her screenshot – a sentence she already had came back): the card's example only when she never had it; otherwise the task falls back instead (wTaskNow) */if(c&&c.s&&wHas(c.s,w)&&![...(w.used||[]),...(w.trs||[]).map(t=>t&&t.en)].includes(c.s))return set({t:c.s,src:'dict',he:(EXTRA[c.xid||c.id]||{}).tr||''});RVERR[k]='לא נמצא משפט חדש למילה הזו.';return null};
  if(window.WGB)return null;/* building the widget's questions: only what is ready at once */
  if(!GKEY())return any();
  RVP[k]=1;(async()=>{const c=await genChecked(w,bad=>promptTrSent(w,[...new Set([...used,...wSeenEn(w),...bad])].slice(-10),gl)+(bad.length?`\nThese were rejected as unnatural or ambiguous – write different ones: ${JSON.stringify(bad)}`:''),
    j=>{const en=String(j.en||'').trim();return en&&j.he&&wHas(en,w)&&!used.has(en)&&!wTooSim(w,en)&&senseOk(w,String(j.he),j.w_he)?{en,he:String(j.he).trim()}:null});
    if(c)return set({t:c.en,he:c.he,src:'ai'});any()})().catch(()=>any()).then(()=>{delete RVP[k];if(S.screen==='amwl'&&wOnScr(k))amRedrawKeep()});return null}
/* the sentence with the missing word put back and marked */
function mcFilled(full,blank){const i=blank.search(/_{4,}/);if(i<0)return tapEn(full);const m=/_{4,}/.exec(blank),tail=blank.slice(i+m[0].length),j=full.length-tail.length;
  return tapEn(full.slice(0,i))+`<b class="am-fill">${esc(full.slice(i,j))}</b>`+tapEn(full.slice(j))}
/* which sentence slot a word is on now: a review (its review number, sentence level by WLV) or a learning round (easy sentences) */
const wSM=w=>{if(!WS||!w)return null;{const R=WS.res;/* answered: the slot of the review she answered (the grade may have moved the word – even to 🏆), so the sentence stays */if(WS.mode==='rev'&&WS.step==='recall'&&R&&R.st0!=null&&WS.list&&WS.list[WS.i]===wK(w))return {tag:R.st0,lv:WLV[R.st0]||1}}if(WS.mode==='rev'&&WS.step==='recall'&&w.st>=1&&w.st<WMAST)return {tag:w.st,lv:WLV[w.st]||1};
  if(WS.perWord&&WS.mode==='new'&&WS.step==='tr')return {tag:'L1',lv:1};if(WS.perWord&&WS.mode==='r2'&&WS.phase==='mc')return {tag:'L4',lv:1};/* Dec 9 (her request): round 3 falling back to an English sentence gets a fresh one – it used to take the card's example, the sentence she had just translated in round 1 */if(WS.perWord&&WS.mode==='r2'&&WS.phase==='he')return {tag:'L3',lv:1};return null};
const wRevNow=w=>!!wSM(w);
let SPXL=null,SPXW=0;const srcLabOf=t=>{const e=t&&(t.en||t.t);if(!e)return t.lab;if(!sPoolX()){/* questions not loaded yet (a reload straight into a round): load them and draw again, so the number shows */if(!SPXW){SPXW=1;amLoad().then(()=>{if(String(S.screen).startsWith('am'))amRedrawKeep()}).catch(()=>{})}return t.lab}if(!SPXL){SPXL={};SPOOLX.forEach(p=>SPXL[p.t]=p.lab)}return SPXL[String(e).replace(/\s+/g,' ').trim()]||t.lab};
function srcLab(t){return t&&QSRC[t.src]?`<p class="am-srcl">📘 מתוך שאלות האמירנט · ${esc(srcLabOf(t)||QSRC[t.src])}</p>`:t&&t.src==='rd'?`<p class="am-srcl">📖 מתוך הספר יסודות אנגלית${srcLabOf(t)?' · '+esc(srcLabOf(t)):''}</p>`:''}
const WOC={};
function wOther(w){const k=wK(w);if(k in WOC)return WOC[k];const P=sPool();if(!P)return '';const own=[w.my,w.c,(wCard(w)||{}).s].filter(Boolean);
  const c=P.filter(t=>!own.includes(t)&&blankOut(t,w.e)&&new RegExp('\\b'+w.e.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ed|d|ing|ly)?\\b','i').test(t)).sort((a,b)=>a.length-b.length).slice(0,6);
  return WOC[k]=c.length?c[Math.floor(Math.random()*c.length)]:''}
/* 4 options: the word + 3 others, first from the same round, then her other words, then the dictionary */
let WE2H=null;const wE2H=()=>WE2H||(WE2H=DW.reduce((o,c)=>{const k=c.e.toLowerCase();(o[k]=o[k]||[]).push(c.h[0]);return o},{}));
/* the meaning of each answer option after answering (her request, Nov 30) – the word's card meaning, other options by the dictionary; open state kept on this device */
let WOTR=false;try{WOTR=localStorage.getItem('dictWOtr')==='1'}catch(x){}
function wOptMean(o,w){if(String(o).toLowerCase()===String(w.e).toLowerCase())return w.h||'';const d=dictFind(o);return d?d.h.slice(0,3).join(' · '):''}
/* the wrong options must not fit the sentence too (Dec 1, her screenshot: rat / rodent – both fit "keeps a white ___"): Gemini checks the options
   against the sentence on screen; an option that also fits is banned for this word and replaced (up to 3 checks); the options show only after the check
   (or after 12 s); checked sentences are kept on this device (OPTV) */
let OPTV={};try{OPTV=JSON.parse(localStorage.getItem('dictOptV')||'{}')||{}}catch(e){}const OPTP={},OPTVS=pObj('optv',OPTV,'dictOptV',600);
const optKey=(w,sent)=>wK(w)+'|'+sent;
const OPTERR={};
function optOk(w,sent){return !GKEY()||!sent||!!OPTERR[optKey(w,sent)]||OPTV[optKey(w,sent)]===(WS.opts&&WS.opts[wK(w)]||[]).join('|')}
async function optCheck(w,sent,isHe,enS){const k=wK(w),key=optKey(w,sent),onScr=()=>WS&&WS.list&&WS.list[WS.i]===k&&S.screen==='amwl';if(OPTP[key]||optOk(w,sent)||onScr())return;OPTP[key]=1;const t0=Date.now();
  let fail=0;const done=()=>{if(!WS||onScr()){delete OPTP[key];return}if(fail)OPTERR[key]=1;else OPTV[key]=(WS.opts[k]||[]).join('|');OPTVS.save();delete OPTP[key];wSave()};
  const tm=setTimeout(()=>{if(OPTP[key])done()},6000);/* Dec 20 (her report – making the options took long): at most 6 s (was 12); a wrong answer that fits is still counted right afterwards (wAltCheck) */
  for(let n=0;n<2;n++){const O0=wOpts(w),wrong0=O0.filter(o=>o!==w.e),extra=wOpts(w,8).filter(o=>!wrong0.some(x=>x.toLowerCase()===o.toLowerCase())).slice(0,4),wrong=wrong0.concat(extra),O=[w.e,...wrong];/* Dec 20: spare options are checked in the same request, so a fitting option is replaced without asking again */
    /* Dec 9 (her request – no "my answer fits too" button; never two sensible answers): an English sentence is judged BLIND – the options in random order,
       without saying which is the answer – so the model doesn't lean towards the answer; every option that makes a correct, sensible sentence is reported */
    const en0=enS||(WS.shown&&WS.shown.k===k?WS.shown.en:'')||'',LB=wOptLab(w,en0),back={};O.forEach(o=>back[LB(o).toLowerCase()]=o.toLowerCase());
    const mix=O.map(LB).sort(()=>Math.random()-.5);
    /* Dec 16 (her screenshot: "הרופא המוכשר חייב ___ ניתוח" with perform and conduct – both fit): a Hebrew sentence is judged blind too, on both sides –
       the English original with the gap (would the option make a natural sentence there?) and the Hebrew sentence (could the option be the hidden Hebrew word?) */
    const pr=isHe?heBlindPr(sent,enS?blankOut(enS,w.e):'',mix)
      :`Sentence with a gap: «${sent}»\nOptions: ${JSON.stringify(mix)}.\nYou do NOT know which option the teacher intended. Put EACH option into the gap and read the whole sentence. List every option that gives a grammatical, natural and sensible English sentence that a native speaker could really say – even if it means something different (e.g. "She didn't ___ her plans": mention, change, share, cancel all work; perform does not sound natural). Synonyms, a more general / more specific word (rodent for rat), nouns of the same family (illness / infection / disease) and connectors that work (once / when / however) all count. When you are not sure an option works – list it.\nAlso list in "gram" every option that is NOT grammatically correct in the gap (wrong part of speech, wrong form, needs another preposition) – on the exam all options fit the sentence grammatically and only one fits the meaning.\nJSON: {"fit":["..."],"gram":["..."]}`;
    let r=null;try{r=await Promise.race([aiRun('','',null,{prompt:pr,temp:.1,hedge:2500}),new Promise(z=>setTimeout(()=>z(null),5500))])}catch(e){}
    if(!OPTP[key])return clearTimeout(tm);if(!WS||onScr()){delete OPTP[key];return clearTimeout(tm)}/* she is already on this word – its options stay */
    const arr=r&&r.j&&(Array.isArray(r.j.fit)?r.j.fit:Array.isArray(r.j.also_fit)?r.j.also_fit:null),gr=r&&r.j&&Array.isArray(r.j.gram)?r.j.gram:[],bad=arr?arr.concat(gr).map(x=>String(x).toLowerCase().trim()).map(x=>back[x]||x).filter(x=>wrong.some(o=>o.toLowerCase()===x)):null;
    if(!bad){if(!n)fail=1;break}
    if(bad.length){WS.optBan=WS.optBan||{};WS.optBan[k]=[...new Set((WS.optBan[k]||[]).concat(bad))]}
    const good=wrong.filter(o=>!bad.includes(o.toLowerCase()));if(good.length>=3){if(wrong0.some(o=>bad.includes(o.toLowerCase())))WS.opts[k]=shuffle([w.e,...good.slice(0,3)]);break}
    delete WS.opts[k];if(Date.now()-t0>5000)break}
  clearTimeout(tm);done()}
/* in a Hebrew sentence she sees only Hebrew, so a wrong option with the same Hebrew meaning as the answer fits too (Dec 2, her screenshot:
   "זה הבית ___ קניתי" – which and who are both אשר / ש-): such options are banned for this word and drawn again, before any Gemini check */
const hePh=h=>String(h||'').replace(/\(.*?\)/g,' ').split(/[,/;·]+/).map(x=>x.replace(/[^א-ת\-־]+/g,'').replace(/־/g,'-')).filter(Boolean);
function heBlindPr(he,enGap,opts){return `A vocabulary question for a Hebrew-speaking student. She sees ONLY this Hebrew sentence with a gap and chooses the English word for the hidden Hebrew word: «${he}»${enGap?`\nThe same sentence in English, with the gap: «${enGap}»`:''}\nOptions (random order): ${JSON.stringify(opts)}.\nYou do NOT know which option the teacher intended. For EACH option check two things: (a)${enGap?' put it into the English gap – is it a grammatical, natural sentence a native speaker could say (e.g. "The doctor must ___ the surgery": perform, conduct, do all work)?':' –'} (b) translate it to Hebrew and put that into the Hebrew gap – is it grammatical and sensible? List EVERY option for which (a) or (b) works – synonyms, a more general / more specific word, nouns of the same family, words with the same Hebrew translation (who / which / that = אשר / ש-). When you are not sure – list it.\nAlso list in "gram" every option that is NOT grammatically correct in the English gap (wrong part of speech or form) – all options must fit the sentence grammatically and only one the meaning.\nJSON: {"fit":["..."],"gram":["..."]}`}
function heClash(w,e){const A=heToks(w.h),P=new Set(hePh(w.h));
  return (wE2H()[String(e).toLowerCase()]||[]).some(h=>hePh(h).some(x=>P.has(x))||[...heToks(h)].some(t=>A.has(t)))}
function heClashFix(w){const k=wK(w);for(let n=0;n<4;n++){const O=wOpts(w),bad=O.filter(o=>o!==w.e&&heClash(w,o)).map(o=>o.toLowerCase());if(!bad.length)return;
  WS.optBan=WS.optBan||{};WS.optBan[k]=[...new Set((WS.optBan[k]||[]).concat(bad))];delete WS.opts[k]}}
const SUBC=new Set(['once','when','whenever','while','whilst','after','before','until','till','since','as','as soon as','as long as','if','unless','because','although','though','even though','even if','however','whatever','whoever','wherever','whereas','so that','in case','provided','providing','now that','by the time','where','whether','why','how','what','who','which','that','lest']);
function wOpts(w,nx){WS.opts=WS.opts||{};const k=wK(w);if(!nx&&WS.opts[k])return WS.opts[k];const me=w.e.toLowerCase(),pick=[],seen=new Set([me]);
  /* every option is the same part of speech as the answer, like in the exam (her request); other parts of speech only when there aren't enough */
  const ps=wPos(w.e,w.h),E2H=wE2H(),all=e=>(E2H[String(e).toLowerCase()]||[]),
    ok=(e,h,m)=>m===2||(m===1?wPos(e,h)===ps:wPos(e,h)===ps&&all(e).every(hh=>wPos(e,hh)===ps));/* m 0: every meaning of the word is that part of speech · 1: this meaning · 2: any */
  /* Dec 9 (her screenshot: "___ you paint this wall" – however and once both fit): when the answer opens a clause (once / when / however / although…),
     no other clause-opener is an option – any of them makes a correct sentence; such as / than / despite… are used instead */
  const sub=SUBC.has(me);
  /* Dec 24 (her request – no waiting for the options): words close in English (src/near.json, WordNet) are left out here, at once – synonyms / more general / more
     specific never (nearS), the same family (illness / infection) only when the group has nothing else (nearW) */
  const NR=AMD&&AMD.nr||{},nearS=new Set((NR.s||{})[me]||[]),nearW=new Set((NR.w||{})[me]||[]);let noW=1;
  const ban=(WS.optBan&&WS.optBan[k])||[];const NP=nx||3,tryAdd=(e,h,m)=>{const x=String(e||'').toLowerCase();if(pick.length<NP&&x&&!seen.has(x)&&!ban.includes(x)&&!nearS.has(x)&&!(noW&&nearW.has(x))&&!(sub&&SUBC.has(x))&&!x.includes(me)&&!me.includes(x)&&!/\d| - /.test(x)&&ok(e,h,m)){seen.add(x);pick.push(e)}};
  const c=wCard(w),lv=c?c.l:3,src=[shuffle(WS.list.map(x=>AMS.w[x]).filter(Boolean).map(x=>[x.e,x.h])),shuffle(Object.values(AMS.w).map(x=>[x.e,x.h])),shuffle(DW.filter(x=>Math.abs(x.l-lv)<=1).map(x=>[x.e,x.h[0]])),shuffle(DW.map(x=>[x.e,x.h[0]]))];
  /* Dec 2 (her request): options only from the current group (the round's / session's words) – a word from another group gives the answer away;
     other words only when the group is too small to give 3 */
  const grp=shuffle([...new Set([...(WS.all||[]),...(WS.list||[]),...(WS.pool||[])])].map(x=>AMS.w[x]).filter(Boolean).map(x=>[x.e,x.h]));
  for(const m of [0,1])grp.forEach(([e,h])=>tryAdd(e,h,m));noW=0;for(const m of [0,1,2])grp.forEach(([e,h])=>tryAdd(e,h,m));noW=1;
  /* Dec 20 (her question – in the reviews the options should be only words that are in the reviews now): a review session takes its own words, then the
     other words in the reviews (wInRev); her other workshop words / the dictionary only when even that gives fewer than 3. Spare options (nx) never go further. */
  const isRev=WS.mode==='rev'&&!WS.perWord;
  if(isRev){const rp=shuffle(Object.values(AMS.w).filter(wInRev).map(x=>[x.e,x.h]));for(const m of [0,1])rp.forEach(([e,h])=>tryAdd(e,h,m));noW=0;for(const m of [0,1,2])rp.forEach(([e,h])=>tryAdd(e,h,m));noW=1}
  if(!(isRev&&nx&&pick.length>=3))for(const m of [0,1,2])for(const L of (nx&&!isRev?src.slice(1,2):src.slice(1)))L.forEach(([e,h])=>tryAdd(e,h,m));
  noW=0;if(!nx&&pick.length<NP)for(const L of src.slice(1))L.forEach(([e,h])=>tryAdd(e,h,2));
  if(nx)return pick;return WS.opts[k]=shuffle([w.e,...pick])}
/* ================= learning new words – 4 rounds, each one for all the words before the next =================
   1 תרגום משפט (an easy English sentence with the new word – tap it for the meaning – translate, feedback, the right translation)
   2 הפירוש בעברית = the dictionary quiz itself on the round's cards (key 'JW…')   3 משפט בעברית (choose the English word)   4 משפט באנגלית (choose)
   Reviews start with round 1 too (a new sentence every time), then each word's task by its stage. */
const WPH=WLRN.map(r=>r[0]);/* the 4 learning rounds (סבב 1–4) – not the 6 reviews (חזרה 1–${WNR}) */
function wPathChips(n){return `<div class="am-path">${WPH.map((t,i)=>`<span class="${i<n?'done':i===n?'on':''}">סבב ${i+1} · ${t}${i<n?' ✓':''}</span>`).join('')}</div>`}
const wPhN=()=>!WS?0:WS.mode==='new'?0:WS.mode==='r2'?({dq:1,he:2,mc:3}[WS.phase]||3):0;
/* the sentence to translate: the card's example the first time, then a new easy sentence from Gemini each time (else another sentence + Google) */
const TRP={},TRERR={};
/* Dec 7 (her request – making sentences took too long): the whole round is prepared in the background from the moment it opens – each word's sentence (translation / English / Hebrew) and the check that only one option fits – one word after another, starting with the word on screen, so a word is usually ready before she gets to it */
let WPREP=0;const WPDONE=new Set();
const wPoll=async f=>{for(let n=0;n<70;n++){let r;try{r=f()}catch(e){return null}if(r!==null&&r!==undefined)return r;await new Promise(z=>setTimeout(z,500))}return null};
/* Dec 20 (her report – the sentence's translation took long after answering): the Hebrew translation with the word's meaning is made while she is still answering */
function trPre(w,s){try{if(!s||!w||!GKEY()||sbTr(s)||TRC['m|'+s.toLowerCase()])return;const c=wCard(w),x=c?EXTRA[c.xid||c.id]||{}:{};if(c&&x.tr&&s===c.s)return;const sh=sentHe(w,s);if(sh&&heHasMean(w,sh))return;trSentMean(s,w).catch(()=>{})}catch(e){}}
async function wPrep1(w){{const q=typeof wgOf==='function'&&wgOf(wK(w));if(q){if(q.t==='en'&&!q.he)trPre(w,q.en);return}/* ready, shared with the widget */}let task;try{task=wTaskNow(w)}catch(e){return}const k=wK(w);
  if(task==='tr'){const r=await wPoll(()=>{const v=trSent(w);return v||(TRERR[k]?false:null)});if(r&&r.en&&!r.he)trPre(w,r.en);return}
  if(task==='mc'&&wRevNow(w)){const r=await wPoll(()=>{const v=wRevSent(w);return v||(RVERR[k]?false:null)});if(r&&r.en)trPre(w,r.en);
    if(r&&r.en&&WS&&!(WS.list[WS.i]===k&&WS.res)){try{heClashFix(w);const s=blankOut(r.en,w.e);if(s)await optCheck(w,s,false,'')}catch(e){}}return}
  if(task==='hecl'){const r=await wPoll(()=>wHeRev(w));if(r&&r.he&&WS&&!(WS.list[WS.i]===k&&WS.res)){try{heClashFix(w);await optCheck(w,r.he,true,r.en||'')}catch(e){}}}}
async function wPrepAll(){if(WPREP||!GKEY()||!WS||!WS.list)return;WPREP=1;const t0=WS.t0;try{
  const bk=t0+'|'+(WS.mode||'')+'|'+(WS.phase||'')+'|'+(WS.step||'')+'|batch';let cnt=0;
  /* Dec 20: the word on screen and the next one are prepared first (sentence, options check, translation) – the batch for the rest waited behind the background queue and held them up */
  for(let g=0;g<200;g++){if(cnt===2&&!WPDONE.has(bk)){WPDONE.add(bk);await wBatchPrep()}if(!WS||WS.t0!==t0||!WS.list||S.screen!=='amwl')break;const L=WS.list;let w=null,key='';
    for(let j=WS.i;j<L.length;j++){const x=AMS.w[L[j]];if(!x||(j===WS.i&&WS.res))continue;let t='';try{t=wTaskNow(x)}catch(e){}const kk=t0+'|'+(WS.mode||'')+'|'+(WS.phase||'')+'|'+(WS.step||'')+'|'+L[j]+'|'+t+'|'+x.st;if(!WPDONE.has(kk)){w=x;key=kk;break}}
    if(!w)break;WPDONE.add(key);await wPrep1(w);cnt++;await new Promise(z=>setTimeout(z,250))}
  if(!WPDONE.has(bk)&&WS&&WS.t0===t0){WPDONE.add(bk);await wBatchPrep()}}finally{WPREP=0}}
function trSent(w){if(wRevNow(w))return wRevSent(w);if(w.trc&&w.trc.en)return w.trc;const k=wK(w),c=wCard(w),x=c?EXTRA[c.xid||c.id]||{}:{},used=(w.trs||[]).map(t=>t.en);
  if(TRP[k]||TRERR[k])return null;
  const fillHe=en=>{TRP[k]=1;amTrans(en).then(r=>{delete TRP[k];if(w.trc&&w.trc.en===en&&!w.trc.he){w.trc.he=r&&r.h||'';amSave()}if(S.screen==='amwl')amRedrawKeep()})};
  if(c&&c.s&&!used.includes(c.s)&&blankOut(c.s,w.e)){w.trc={en:c.s,he:x.tr||'',src:'dict'};amSave();if(!x.tr)fillHe(c.s);return w.trc}
  {const b=sbEn(w,new Set([...used,...(w.used||[])]),1);if(b&&blankOut(b[0],w.e)){w.trc={en:b[0],he:b[1]||'',src:'bank'};amSave();return w.trc}}
  /* then another card's example in this meaning – at once (Dec 7) */
  {const D=dSents(w).filter(p=>!used.includes(p.t)&&!wTooSim(w,p.t)&&blankOut(p.t,w.e));if(D.length){const p=D.slice().sort((a,b)=>a.t.length-b.t.length)[0];w.trc={en:p.t,he:p.he,src:'dict'};amSave();return w.trc}}
  const other=()=>{const P=(sPool()||[]).filter(t=>!used.includes(t)&&blankOut(t,w.e)).sort((a,b)=>a.length-b.length).slice(0,5);const en=P.length?P[Math.floor(Math.random()*P.length)]:(c&&c.s&&blankOut(c.s,w.e)?c.s:'');
    if(!en){TRERR[k]='לא נמצא משפט למילה הזו.';return}const he=en===(c&&c.s)?(x.tr||''):'';w.trc={en,he,src:'pool'};amSave();
    if(!he)fillHe(en)};
  if(!GKEY()){other();return w.trc||null}
  TRP[k]=1;(async()=>{const c=await genChecked(w,bad=>promptTrSent(w,[...used,...bad].slice(-10)),
    j=>{const en=String(j.en||'').trim();return en&&j.he&&blankOut(en,w.e)&&!used.includes(en)&&senseOk(w,String(j.he),j.w_he)?{en,he:String(j.he).trim()}:null});
    if(c){w.trc={en:c.en,he:c.he,src:'ai'};amSave();return}other()})().catch(()=>other()).then(()=>{delete TRP[k];if(S.screen==='amwl'&&wOnScr(k))amRedrawKeep()});return null}
/* the sentence with the new word as a button (tap = its meaning), other words tappable as everywhere */
/* the meaning written in her translation counts even if the smart check said otherwise (her report: "even" = זוגי, she wrote זוגי and got ✗) */
/* a spelling slip in the reference translation, fixed by the check (only a small change is taken) */
function trRefFix(j,he){const f=String(j&&j.reference_fixed||'').trim();if(!f||!he||f===he)return '';return Math.abs(f.length-he.length)<=4&&lev(f,he)<=4?f:''}
function trMeanFix(j,w,v){if(!j||j.ok)return;const H=' '+String(v||'').replace(/[^\u05D0-\u05EA ]+/g,' ')+' ';
  const toks=String(w.h||'').replace(/\([^)]*\)/g,' ').split(/[,/;·]+|\s+/).map(t=>t.replace(/[^\u05D0-\u05EA]/g,'')).filter(t=>t.length>=3);
  /* a prefix may make another word (כ+אשר = כאשר = when, Dec 2 her screenshot): short meaning words (3 letters) take only ו/ה, longer ones any prefix letters */
  const hit=toks.find(t=>new RegExp('[ ](?:'+(t.length<=3?'[וה]?':'[והבלמשכ]{0,2}')+')'+t+'[ ]').test(H));if(!hit)return;
  j.ok=true;j.word_ok=true;j.feedback='✓ תרגמת את המילה נכון ("'+hit+'").'+(j.feedback?'\n'+j.feedback:'')}
/* the word in the sentence: its own forms first (even ≠ every), then a stem of 4+ letters */
function trHtml(en,w,open){const esc2=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),lw=w.e.toLowerCase();
  let m=new RegExp('\\b(?:'+[...wForms(lw)].sort((a,b)=>b.length-a.length).map(esc2).join('|')+')\\b','i').exec(en);
  if(!m&&lw.length>=6)m=new RegExp('\\b'+esc2(lw.slice(0,lw.length-2))+'[a-z]*','i').exec(en);if(!m)return tapEn(en);const i=m.index,L=m[0].length;
  return tapEn(en.slice(0,i))+`<button class="am-nw" id="trW">${esc(en.slice(i,i+L))}</button>`+tapEn(en.slice(i+L))+(open?`<span class="am-nwm">${esc(en.slice(i,i+L))} = <b>${esc(w.h)}</b></span>`:'')}
/* a word's round-1 result: it enters the spaced path (learning) or is logged (review) */
function wTrDone(w,ok){w=wLive(w);if(WS.res&&WS.res.rec)return;if(w.rv&&WS.mode==='new'){w.used=(w.used||[]).filter(x=>x!==w.rv.en).concat(w.rv.en).slice(-24);delete w.rv}WS.res.ok=ok;WS.res.rec=1;const t=w.trc;if(t&&!WS.res.en){WS.res.en=t.en;WS.res.he=WS.res.he||t.he}if(t){w.trs=(w.trs||[]).concat({en:t.en,ok:ok?1:0,t:amNow()}).slice(-12);delete w.trc}
  if(WS.mode==='new'){WS.step='first';wAfter(w,ok);WS.step='tr';if(ok)w.lr=Math.max(w.lr!=null?w.lr:1,2);else wRequeue(w);amSave()}else if(WS.step==='recall')wAfter(w,ok);else{wLog(w,'tr',ok?1:0,0);w.t=amNow();amSave()}}
const TRLIVE={};
/* one look for "לא יודעת" everywhere (her request, Dec 7): a plain secondary button, only these words */
const IDKB=id=>`<button class="btn secondary am-idk" id="${id}">לא יודעת</button>`;
/* the hint of the translation step: her association, else the card's dictionary tip – the meaning cut out (Dec 3) */
function trHintTxt(w){const c=wCard(w),src=w.as||(c&&(EXTRA[c.xid||c.id]||{}).tip)||'';const t=hintNoMean(src,w.e,[w.h]);return t&&t.replace(/[…\s]/g,'').length>3?t:''}
/* every meaning of the word in the bottom word card (Dec 9, her request): the meaning being learned marked, the others listed */
function wAllMeans(w,e0,h0){const e=String(e0||w.e||'').toLowerCase().trim(),cur=String(h0||w.h||'');let L=(DIX[e]||[]).map(c=>c.h.join(' / '));
  const c=wCard(w);if(c&&c.others)c.others.forEach(m=>{if(!L.includes(m))L.push(m)});L=[...new Set(L.filter(Boolean))];if(L.length<2)return '';
  const isCur=m=>m===cur||m.split(' / ').includes(cur)||cur.split(' / ').includes(m);
  return `<div class="am-allm"><small>כל הפירושים של המילה</small><ol>${L.map(m=>`<li class="${isCur(m)?'on':''}">${esc(m)}${isCur(m)?' <span>← לומדים עכשיו</span>':''}</li>`).join('')}</ol></div>`}
/* Dec 29–30 (her requests – round 1 was hard and slow): the word in an easy English sentence, she types what it means from the context (only the word, not the sentence);
   a known wording is graded at once, anything else by Gemini while the meaning is already on screen (before Dec 30 she picked out of 3 – such stored answers still show their options);
   the sentence's translation shows only after answering, like in the reviews. Writing the whole translation is still there as a small link (WS.trw = the word). */
const wGuessOn=w=>WS&&WS.mode==='new'&&WS.step==='tr'&&(WS.res?WS.res.task==='gs':WS.trw!==wK(w));
function wGuessPage(w,h){const k=wK(w),res=WS.res,t=res?{en:res.en,he:res.he||'',src:res.src,lab:res.lab}:trSent(w);
  if(!JVR&&WS.i>=0)setTimeout(()=>{for(let j=1;j<=3;j++){const nx=WS&&WS.list&&AMS.w[WS.list[WS.i+j]];if(nx)try{trSent(nx)}catch(e){}}},300);
  if(!t){h+=`<div class="am-card"><p class="hint center" style="margin:0">${TRERR[k]||RVERR[k]?esc(TRERR[k]||RVERR[k]):'⏳ מכינה משפט עם המילה…'}</p></div>${TRERR[k]||RVERR[k]?'<div class="am-cta"><button class="btn" id="trSkip">המשך ←</button></div>':''}`;return h+'</div>'}
  if(!w.as){const c=wCard(w),tip=c&&(EXTRA[c.xid||c.id]||{}).tip;if(tip&&!JVR){w.as=tip;w.asSeen=[tip];amSave()}}
  WS.shown={k,task:'tr',en:t.en,he:t.he||''};
  h+=`<div class="am-card"><p class="hint center" style="margin:0">מה הפירוש של המילה המודגשת, לפי המשפט?</p>
    <div class="ctx am-trs" dir="ltr">${SAYB(t.en,'sm inl')}${trHtml(t.en,w,0)}</div>${srcLab(t)}${res?wTrHtml(t.en,null,'',w):''}</div>`;
  if(res&&res.gopts&&res.gopts.length)h+=`<div class="am-opts am-gs">${res.gopts.map(o=>`<button class="am-opt${o===w.h?' right':o===res.typed?' wrong':''}" data-gs="1" aria-disabled="true"><span>${esc(o)}</span></button>`).join('')}</div>`;
  if(!res&&WS.e2hOther)h+=`<div class="am-box"><p style="margin:0">${WS.e2hOther}</p></div>`;
  if(!res){const ht=trHintTxt(w);
    h+=`<input class="am-in" id="gsIn" dir="rtl" autocomplete="off" placeholder="הפירוש בעברית" aria-label="הפירוש בעברית" value="${esc(WS.draft||'')}">${WS.hint&&ht?`<div class="am-hints"><div class="am-hint">💡 ${bdiEsc(ht)}</div></div>`:''}<div class="am-nav"><button class="btn secondary" id="trHint" ${WS.hint||!ht?'disabled':''}>💡 רמז</button><button class="btn" id="gsGo">בדיקה</button></div>${IDKB('trIdk')}
    <button class="link small-link" id="gsTr" style="align-self:center">✍️ לתרגם את כל המשפט במקום</button>`;return h+'</div>'}
  if(res.pend&&!JVR&&!GSLIVE[k])setTimeout(()=>wGuessCheck(w,res.typed,res.en),0);
  if(!(res.gopts&&res.gopts.length)&&!res.idk)h+=`<p class="mine"><span>מה שכתבת:</span> ${esc(res.typed||'')}</p>`;
  if(res.pend)h+=`<p class="hint center" style="margin:0">⏳ בודקת את התשובה…</p>`;
  else if(res.self)h+=`<p class="center" style="margin:0">הבדיקה לא ענתה עכשיו. התשובה שלך נכונה?</p><div class="am-nav"><button class="btn" id="gsY">✓ כן</button><button class="btn secondary" id="gsN">✗ לא</button></div>`;
  else h+=`<p class="am-fb ${res.ok?'ok':'bad'}">${res.no?'התשובה נכונה, וסימנת "לא יודעת"':res.ok?'נכון! ✓':res.idk?'זה הפירוש – עכשיו את מכירה אותה':'לא נורא – זה הפירוש:'}</p>${gsFbHtml(w,res)}`;
  if(res.fbP&&!JVR&&!GSLIVE['n|'+k])setTimeout(()=>gsNotes(w,res.typed,res.en,res.he),0);
  h+=`
    <div class="am-card"><div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div><div class="am-mean"><b>${esc(w.h)}</b></div>${wAllMeans(w)}
    ${w.as?`<p class="am-as1">💡 ${bdiEsc(w.as)}</p>`:WSGEN[k]?'<p class="hint" style="margin:0">⏳ ממציאה אסוציאציה…</p>':''}${WSGERR[k]?`<p class="hint" style="margin:0">${esc(WSGERR[k])}</p>`:''}
    <div class="am-row2">${GKEY()?`<button class="am-pill" id="wGen1" ${WSGEN[k]?'disabled':''}>✨ אסוציאציה ${w.as?'אחרת':'למילה'}</button>`:''}${(w.asSeen||[]).length>1?'<button class="am-pill" id="wPrevAs">↩ הקודמת</button>':''}</div></div>`;
  if(WS.res&&WS.res.snap&&!WS.res.badS&&!WS.res.badChk)h+='<button class="link small-link am-badsent" id="wBadS" style="align-self:center">⚠️ המשפט לא הגיוני או לא נכון – לבדוק ולתקן</button>';
  return h+(res.pend||res.self?'':'<div class="am-cta"><button class="btn" id="wOn">המילה הבאה ←</button></div>')+'</div>'}
/* the typed meaning: known wording → at once; another meaning of the word → she tries again; else Gemini, in the sentence's context */
function wGuessDone(w,v){const t=wRevNow(w)?(WS.cur&&WS.cur.k===wK(w)?WS.cur:wLive(w).rv):w.trc,sh=WS.shown||{},T=t&&t.en?t:sh;if(WS.res||!T.en)return;
  const j={ok:false};let ok=null;
  if(!v)ok=false;else if(heMatch(v,w.h))ok=true;else if(wOtherMeanings(w).some(m=>heMatch(v,m))){WS.e2hOther=`<b>${esc(v)}</b> הוא פירוש נכון של <bdi>${esc(w.e)}</bdi>, אבל לא במשפט הזה. נסי שוב.`;WS.draft='';wSave();return amRedrawKeep()}
  else{trMeanFix(j,w,v);if(j.ok)ok=true}
  WS.e2hOther='';WS.res={task:'gs',typed:v||'',en:T.en,he:T.he||'',src:T.src,lab:T.lab};if(!v)WS.res.idk=1;
  if(ok==null){if(GKEY())WS.res.pend=1;else WS.res.self=1;wSave();draw();window.scrollTo(0,0);return}
  wGuessGrade(w,ok)}
/* Gemini's notes after answering (Dec 31, her request – "there used to be Gemini's feedback here"): an answer graded at once gets them a few seconds later, without holding the next word;
   none when she wrote exactly the dictionary's wording (nothing to say) or didn't know */
function gsExact(w,v){const a=heNorm(v);return [w.h].concat(String(w.h).split(/[·;,/()]| או /)).some(m=>heNorm(m)===a)}
/* she wrote a translation of the sentence, not only the word → the notes are about the whole translation */
function gsIsSent(w,v){const M=heNorm(w.h).split(' '),V=heNorm(v).split(' ').filter(Boolean);return V.length>=4&&V.filter(x=>!M.some(m=>m===x||x.length>3&&x.slice(1)===m)).length>=2}
const gsPromptE=(w,v,en)=>promptE2H(w,v,wOtherMeanings(w))+`\nShe saw the word in this sentence and worked out its meaning from the context: "${en}". An answer that carries the same idea in this sentence is "right", also in another form or a looser everyday wording. The feedback talks to her (second person, feminine): 1–2 short sentences – for "right" say if her wording is exact or only close, and what the word says in this sentence; don't invent mistakes.`;
function gsFbHtml(w,res){const f=res.ai&&res.ai.feedback;
  return `<div id="gsFb" class="gs-fb">${f?`<div class="am-box ${res.ok?'good':'why'}"><p style="margin:0">${bdiEsc(f)}</p></div>${askBox('gs|'+wK(w)+'|'+res.en,`Task: she typed the Hebrew meaning of the highlighted word in an English sentence. The learned word: "${w.e}" = "${w.h}".\nEnglish sentence: ${res.en}\nCorrect Hebrew translation: ${res.he||''}\nHer answer: ${res.typed||''}\nVerdict: ${res.ok?'correct':'wrong'}\nFeedback she got: ${f}`)}`
    :JVR?'':res.fbP?'<p class="hint center am-gsw" style="margin:0">⏳ ההערות של ג׳מיני יופיעו כאן – אפשר כבר להמשיך</p>':res.fbE?`<p class="hint center am-gsw" style="margin:0">ההערות של ג׳מיני לא הגיעו (${esc(res.fbE)}). <button class="link small-link" data-gsre="1">🔄 לנסות שוב</button></p>`:''}</div>`}
function gsPaint(w){const b=$('gsFb');if(b&&S.screen==='amwl'&&WS&&WS.view==null&&WS.res&&WS.res.task==='gs'&&WS.list[WS.i]===wK(w))b.outerHTML=gsFbHtml(w,WS.res)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gsre]');if(!b||!WS||!WS.res)return;const w=AMS.w[WS.list[WS.i]];if(!w)return;delete WS.res.fbE;WS.res.fbP=1;wSave();gsPaint(w);gsNotes(w,WS.res.typed,WS.res.en,WS.res.he)});
async function gsNotes(w,v,en,he){const k=wK(w),lk='n|'+k;if(GSLIVE[lk])return;GSLIVE[lk]=1;const sent=gsIsSent(w,v);let q=null;
  try{if(sent&&!he){const x=await trSentMean(en,w);he=x&&x.he||(typeof x==='string'?x:'')}}catch(e){}
  try{q=await aiTry({prompt:sent?promptTr(w,en,typeof he==='string'?he:'',v):gsPromptE(w,v,en),temp:.2})}catch(e){}
  delete GSLIVE[lk];const f=q&&q.j&&String(q.j.feedback||'').trim(),same=x=>x&&x.task==='gs'&&x.typed===v&&x.en===en;if(!WS)return;
  const set=x=>{delete x.fbP;if(f){x.ai={ok:!!x.ok,feedback:f};delete x.fbE}else x.fbE=aiWhyText(q&&q.why||'timeout')};
  if(WS.list&&WS.list[WS.i]===k&&same(WS.res)){set(WS.res);wSave();return gsPaint(w)}
  /* she is already on another word: the notes wait for her in "→ למילה הקודמת" and in the finished step */
  if(!f)return;const it=(WS.hist||[]).filter(x=>x.k===k&&same(x.res)).pop();if(it){set(it.res);delete it.hid;wSave()}
  const jr=WS.jr;if(jr){let n=0;[(JV[jr]||{}).L,((AMS.jv||{})[jr]||{}).L].forEach(L=>(L||[]).forEach(x=>{if(x.k===k&&same(x.res)){x.res.ai={ok:!!x.res.ok,feedback:f};x.h='';n++}}));if(n){JVS.save();amSave()}}}
function wGuessGrade(w,ok,fb){const R=WS&&WS.res;if(!R||R.rec)return;delete R.pend;delete R.self;if(fb)R.ai={ok,feedback:fb};else if(GKEY()&&R.typed&&!R.idk&&!gsExact(w,R.typed))R.fbP=1;
  wTrDone(w,ok);WS.res.at=Date.now();wSave();if(S.screen==='amwl')amRedrawKeep()}
const GSLIVE={};
async function wGuessCheck(w,v,en){const k=wK(w);if(GSLIVE[k])return;GSLIVE[k]=1;let r=null;
  const sent=gsIsSent(w,v),prompt=sent?promptTr(w,en,(WS.res&&WS.res.he)||'',v):gsPromptE(w,v,en),good=()=>r&&r.j&&(sent?typeof (r.j.word_ok==null?r.j.ok:r.j.word_ok)==='boolean':r.j.verdict);
  try{for(let a=0;a<2;a++){r=await aiRun('','',null,{prompt,temp:.1,cap:10000,hedge:2500});if(good()||r&&['quota','key','rate'].includes(r.why))break}}catch(e){}
  delete GSLIVE[k];const R=WS&&WS.res;if(!R||!R.pend||R.task!=='gs'||WS.list[WS.i]!==k||R.typed!==v)return;
  if(!good()){delete R.pend;R.self=1;wSave();if(S.screen==='amwl')amRedrawKeep();return}
  if(sent){r.j.ok=r.j.word_ok==null?r.j.ok:r.j.word_ok;trMeanFix(r.j,w,v)}const ok=sent?!!r.j.ok:r.j.verdict==='right';wGuessGrade(wLive(w),ok,String(r.j.feedback||''))}
function wTrPage(w,h){if(wGuessOn(w))return wGuessPage(w,h);if(WS.res&&WS.res.rec&&WS.res.en&&!WS.res.he&&!WS.res.heP&&!WS.res.heErr&&!WS.res.pend&&!(w.rv&&w.rv.en===WS.res.en&&w.rv.he)&&!(w.trc&&w.trc.en===WS.res.en&&w.trc.he)){const k0=wK(w),e0=WS.res.en;WS.res.heP=1;setTimeout(()=>trFillHe(w,k0,e0),0)}if(WS.res&&WS.res.pend&&!TRLIVE[wK(w)]&&!WS.res.ai&&!WS.res.rec&&!(WS.res.until>Date.now())){if(GKEY()){TRLIVE[wK(w)]=1;trCheck(w,WS.res.typed,{en:WS.res.en,he:WS.res.he},wK(w))}else{WS.res.pend=0;WS.res.err='אין בדיקה חכמה – השווי לתרגום הנכון וסמני בעצמך.'}}
  const k=wK(w),res=WS.res,t=res&&res.en?{en:res.en,he:res.he||(w.rv&&w.rv.en===res.en&&w.rv.he)||(w.trc&&w.trc.he)||'',src:res.src,lab:res.lab}:trSent(w);
  /* the next sentences are made ahead, so there is no wait between words */
  if(WS.step==='tr')setTimeout(()=>{for(let j=1;j<=3;j++){const nx=AMS.w[WS.list[WS.i+j]];if(nx)try{trSent(nx)}catch(e){}}},300);
  else setTimeout(()=>{for(let j=1;j<=3;j++){const nx=AMS.w[WS.list[WS.i+j]];if(nx&&['tr','mc'].includes(wTask(nx)))try{wRevNow(nx)?wRevSent(nx):trSent(nx)}catch(e){}}},300);
  if(!t){h+=`<div class="am-card"><p class="hint center" style="margin:0">${TRERR[k]||RVERR[k]?esc(TRERR[k]||RVERR[k]):'⏳ מכינה משפט עם המילה…'}</p></div>${TRERR[k]||RVERR[k]?'<div class="am-cta"><button class="btn" id="trSkip">המשך ←</button></div>':''}`;return h+'</div>'}
  WS.shown={k,task:'tr',en:t.en,he:t.he||''};
  h+=`<div class="am-card"><p class="hint center" style="margin:0">תרגמי את המשפט לעברית. ${WS.mode==='new'?'המילה החדשה':'המילה'} מודגשת – את הפירוש שלה תראי אחרי שתכתבי; את שאר המילים אפשר ללחוץ ולתרגם.</p>
    <div class="ctx am-trs" dir="ltr">${SAYB(t.en,'sm inl')}${trHtml(t.en,w,WS.nwOpen||res)}</div>${srcLab(t)}</div>`;
  if(!res){h+=`<textarea class="am-in" id="trIn" rows="2" placeholder="התרגום שלי לעברית" dir="rtl">${esc(WS.draft||'')}</textarea>
    ${WS.busy?'<p class="hint center">⏳ בודקת את התרגום…</p>':''}${(()=>{const ht=trHintTxt(w);return (WS.hint&&ht?`<div class="am-hints"><div class="am-hint">💡 ${bdiEsc(ht)}</div></div>`:'')+`<div class="am-nav"><button class="btn secondary" id="trHint" ${WS.hint||!ht?'disabled':''}>💡 רמז</button><button class="btn" id="trChk" ${WS.busy?'disabled':''}>בדיקה</button></div>${IDKB('trIdk')}`})()}
    `;return h+'</div>'}/* no "I already know it" skip in learning (her request – the sorting quiz before learning does that) */
  const ai=res.ai;
  if(ai)h+=`<p class="am-fb ${ai.ok?'ok':'bad'}">${ai.ok?'נכון! ✓':res.idk?'לא ידעת – הנה התרגום הנכון':'לא נכון – המילה לא תורגמה בפירוש הנכון'}</p>${ai.feedback&&!res.idk?`<div class="am-box ${ai.ok?'good':'why'}"><p style="margin:0">${bdiEsc(ai.feedback)}</p></div>`:''}${ai.loc&&res.pend&&TRLIVE[k]?'<p class="hint center" style="margin:0">⏳ הערות על שאר המשפט יופיעו כאן – אפשר כבר להמשיך</p>':''}${askBox('tr|'+k+'|'+t.en,`Task: translate the English sentence into Hebrew. The learned word: "${w.e}" = "${w.h}".\nEnglish sentence: ${t.en}\nCorrect Hebrew translation: ${t.he||''}\nHer translation: ${res.typed||''}\nVerdict: ${ai.ok?'correct':'wrong'}\nFeedback she got: ${ai.feedback||''}`)}`;
  else if(res.pend)h+=`<p class="hint center" style="margin:0">⏳ ${res.wait?esc(res.wait)+(res.until?` · בעוד <b data-left="${res.until}">${Math.max(0,Math.ceil((res.until-Date.now())/1000))}</b> שנ׳`:''):'בודקת את התרגום שלך…'}</p>`;
  else if(res.err)h+=`<p class="hint center" style="margin:0">${esc(res.err)}</p>`;
  h+=`<div class="am-box"><h4>התרגום הנכון</h4><p style="margin:0">${t.he?esc(t.he):res.heErr?'לא הצלחתי לתרגם את המשפט. <button class="link small-link" id="trHeRe">🔄 לנסות שוב</button>':'⏳ מתרגמת…'}</p>${res.idk?'':`<p class="hint" style="margin:6px 0 0">התרגום שלך: ${esc(res.typed||'')}</p>`}</div>`;
  if(!res.rec&&!res.pend&&!ai)h+=GKEY()?`<div class="am-cta"><button class="btn" id="trRetry">🔄 לבדוק שוב</button></div><button class="link small-link" id="trLater" style="align-self:center">להמשיך בלי בדיקה${WS.mode==='new'?'':' (המילה תחזור שוב)'}</button>`:`<p class="center" style="margin:0">התרגום שלך נכון?</p><div class="am-nav"><button class="btn" id="trY">✓ כן</button><button class="btn secondary" id="trN">✗ לא</button></div>`;
  h+=`<div class="am-card"><div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div><div class="am-mean"><b>${esc(w.h)}</b></div>${wAllMeans(w)}
    ${w.as?`<p class="am-as1">💡 ${bdiEsc(w.as)}</p>`:WSGEN[k]?'<p class="hint" style="margin:0">⏳ ממציאה אסוציאציה…</p>':''}${WSGERR[k]?`<p class="hint" style="margin:0">${esc(WSGERR[k])}</p>`:''}
    <div class="am-row2">${GKEY()?`<button class="am-pill" id="wGen1" ${WSGEN[k]?'disabled':''}>✨ אסוציאציה ${w.as?'אחרת':'למילה'}</button>`:''}${(w.asSeen||[]).length>1?'<button class="am-pill" id="wPrevAs">↩ הקודמת</button>':''}</div></div>`;
  if(res.rec)h+=`${WS.res&&WS.res.snap&&!WS.res.badS&&!WS.res.badChk?`<button class="link small-link am-badsent" id="wBadS" style="align-self:center">⚠️ המשפט לא הגיוני או לא נכון – לבדוק ולתקן</button>`:''}<div class="am-cta"><button class="btn" id="wOn">${WS.i+1<WS.list.length?'המילה הבאה ←':WS.mode==='new'?'לסבב 2 – הפירוש בעברית ←':'המשך ←'}</button></div>`;
  return h+'</div>'}
/* round 2: the dictionary quiz on the round's cards */
const wDqKey=()=>'JW'+String(WS.t2||WS.t0||'').slice(-9);
/* a word missed in round 2 comes back in a second quiz at the end of the round – with another sentence (an exam sentence with its book translation) */
function wAltCard(w){const c=wCard(w);if(!c||!w.dqm)return c;const used=new Set([...(w.used||[]),c.s]),dd=dictFind(w.e),multi=dd&&dd.h.length>1,mt=heToks(w.h);
  const P=(sPoolX()||[]).filter(p=>QSRC[p.src]&&p.he&&!used.has(p.t)&&wHas(p.t,w)&&(!multi||pSense(w,p.he))).sort((a,b)=>a.lvl-b.lvl||a.t.length-b.t.length);
  const p=P[0];if(!p)return c;const L=wLive(w);L.used=(L.used||[]).concat(p.t).slice(-24);
  EXTRA['dq:'+c.id]=Object.assign({},EXTRA[c.xid||c.id]||{},{tr:p.he});return Object.assign({},c,{s:p.t,xid:'dq:'+c.id})}
const wDqCards=()=>shuffle(WS.list.map(k=>AMS.w[k]&&wAltCard(AMS.w[k])).filter(Boolean));
function wDqStart(){const key=wDqKey(),m=S.mode;S.mode='read';try{if(SESS[key]&&SESS[key].kind==='quiz')resumeQuiz(key);else{const L=wDqCards();if(!L.length){WS.phase='he';WS.i=0;wSave();return draw()}startQuiz(L,'מילים חדשות · הפירוש בעברית','amwl',key)}}finally{S.mode=m}}
/* called by the dictionary quiz when it ends: the learning round goes on with round 3 */
function jwQuizDone(){if(!Q||!/^JW/.test(String(Q.key||''))||!WS||WS.phase!=='dq'||wDqKey()!==Q.key)return false;
  const M=Q.marks||{},miss=[];
  WS.list.forEach(k=>{const w=AMS.w[k];if(!w)return;const c=wCard(w);if(lrOf(w)!==2)return;if(c&&M[c.id]==='n'){w.lr=2;w.dqm=(w.dqm||0)+1;miss.push(k)}else{w.lr=3;delete w.dqm}w.t=w.pt=amNow()});amSave();
  /* words marked "לא ידעתי" stay in round 2 – round 2 starts again with them (another sentence on each card) */
  wRoundNext(2);return true}
/* the words of this learning (all rounds) and how many wait in each round */
const wAllK=()=>WS?(WS.all||(WS.jr&&jrBlock(WS.jr)&&Array.isArray(jrBlock(WS.jr).ws)?jrBlock(WS.jr).ws:WS.list)):[];
/* the word on screen counts in the next round as soon as she answers (her request: the round counts update with every answer) */
const wInRound=(k,r)=>{const w=AMS.w[k];if(!w||w.st>=WMAST)return false;const c=wCard(w);if(c&&isY(c)&&!wLearning(w))return false;
  return lrOf(w)===r};
/* round 2 = the dictionary quiz: each card answered there moves its word on to round 3 at once */
function jwWordDone(c){if(!c||!WS||!WS.list||!Q||!/^JW/.test(String(Q.key||'')))return;
  const k=WS.list.find(x=>{const w=AMS.w[x];const cc=w&&wCard(w);return cc&&cc.id===c.id});const w=k&&AMS.w[k];if(w&&lrOf(w)===2){if((Q.marks||{})[c.id]==='n'){w.dqm=(w.dqm||0)+1}else{w.lr=3;delete w.dqm}w.t=w.pt=amNow();amSave()}}
/* the numbers under the rounds inside a round = the whole day's words, the same as on the new-words page (Dec 31, her report: 11 there, 4 here); the group being learned is said beside the count */
const wDayK=()=>{const x=WS&&WS.jr&&jrBlock(WS.jr);return x&&x.k==='new'&&Array.isArray(x.ws)?(so=>[...new Set(x.ws.filter(k=>!so.has(k)).concat(wAllK()))])(new Set(jsToSort(x))):wAllK()};
const wRoundCounts=keys=>[1,2,3,4].map(r=>(keys||wAllK()).filter(k=>wInRound(k,r)).length);
/* Dec 31 (her message – "it used to be fixed, nothing is clear"): no groups of 4 any more. Fixed order again: sorting → round 1 for all the day's words → round 2 for all → 3 → 4 */
const jnGrp=x=>jnReady(x);
/* start one learning round on the words waiting in it (keeps the learning's other fields) */
function wDayJoin(){if(!JVR&&WS&&WS.perWord&&WS.round&&!WS.res&&WS.view==null&&WS.i<(WS.list||[]).length){const ad=wDayIn(WS.jr,WS.round).filter(k=>!WS.list.slice(WS.i).includes(k));if(ad.length){WS.list=WS.list.concat(ad);WS.all=[...new Set((WS.all||[]).concat(ad))];wSave()}}}
/* the day's words that wait in a round (words not sorted yet are left out) */
const wDayIn=(jr,r)=>{const x=jr&&jrBlock(jr);if(!x||x.k!=='new'||!Array.isArray(x.ws))return [];const so=new Set(jsToSort(x));return x.ws.filter(k=>wInRound(k,r)&&!so.has(k))};
/* pick = she tapped this round herself: it stays open although an earlier round still has words */
function wRound(r,keys,base,pick){base=base||{};keys=[...new Set((keys||[]).filter(k=>wInRound(k,r)).concat(wDayIn(base.jr,r)))];if(!keys.length)return false;
  if(base.all)base=Object.assign({},base,{all:[...new Set(base.all.concat(keys))]});
  WS={jr:base.jr,from:base.from||'amnw',t0:base.t0||amNow(),all:base.all||keys,pool:base.pool,ok:base.ok||0,bad:base.bad||0,counted:base.counted||[],hist:base.hist||[],hn:base.hn||0,collect:base.collect,
    perWord:1,pick:pick?1:0,round:r,list:keys,i:0,hint:0,res:null,cur:null,view:null,mode:r===1?'new':'r2',step:r===1?'tr':'recall',phase:{2:'e2h',3:'he',4:'mc'}[r],t2:r===2?amNow():base.t2};
  /* round 2 = "הפירוש בעברית" written and checked by Gemini, like review 3 (Nov 25, her request – no ידעתי / לא ידעתי) */
  wSave();go({screen:'amwl'});draw();window.scrollTo(0,0);return true}
const wDqPageGo=()=>{go({screen:'amwl'});draw();return true};
/* after a round: the next round that has words waiting, else back to the page of the day's words */
function wRoundNext(r){const all=wAllK(),base=WS;if(wRound(r,all,base,base&&base.pick))return;/* always the earliest round that still has words (the group's or the day's started ones) */for(let n=1;n<=4;n++)if(wRound(n,all,base))return;
  const jr=WS&&WS.jr,x=jr&&jrBlock(jr);if(!x||x.k!=='new'||!jnPend(x).length){WS.i=WS.list.length;wSave();return wDone()}
  /* some words still wait in an earlier round – back to the day's words page, where each round shows its count */
  WS=null;wSave();go({screen:'amnw',jb:jr});const lf=jsToSort(x).length;amToast(lf?`✓ סיימת את כל הסבבים! נשארו ${lf} מילים למיון`:'✓ סיימת את הסבב')}
/* switch round (tap on a round in the path): the word on screen stays in its round */
function wRoundSwitch(r){const all=wAllK();if(WS&&WS.round===r&&WS.i<WS.list.length){go({screen:'amwl'});return draw()}if(wRound(r,all,WS,1))return;const jx=WS&&WS.jr&&jrBlock(WS.jr),so=new Set(jx&&jx.k==='new'?jsToSort(jx):[]),dk=wDayK().filter(k=>wInRound(k,r)&&!so.has(k));if(!dk.length||!wRound(r,dk,Object.assign({},WS,{all:dk}),1))amToast('אין מילים שמחכות בסבב הזה')}
/* an open learning from before rounds were per word: give its words their round */
function wRoundMigrate(){if(!WS||!WS.perWord||WS.round!=null)return;const L=WS.list||[];WS.all=WS.all||L.slice();
  const setLr=(k,v)=>{const w=AMS.w[k];if(w&&w.lr==null){w.lr=v;w.t=amNow()}};
  if(WS.mode==='new'){WS.round=1;L.forEach(k=>{const w=AMS.w[k];setLr(k,w&&w.st===0?1:2)})}
  else if(WS.phase==='dq'){WS.round=2;L.forEach(k=>setLr(k,2))}
  else if(WS.phase==='he'){WS.round=3;L.forEach((k,i)=>setLr(k,i<WS.i?4:3))}
  else{WS.round=4;L.forEach((k,i)=>setLr(k,i<WS.i?5:4))}amSave();wSave()}
function wDqPage(){const key=wDqKey(),open=SESS[key]&&SESS[key].kind==='quiz',n=WS.list.length;
  app.innerHTML=`<div class="screen qz am-scr"><div class="nav"><button class="back" id="bk">יציאה</button><span class="nav-ic">${HOME}</span></div>
    ${wTrack(null,{counts:wRoundCounts(wDayK()),cur:2})}
    <div class="am-card"><h3 class="center" style="margin:0">סבב 2 – הפירוש בעברית</h3><p class="center" style="margin:0">כל אחת מ־${n} המילים בנפרד: כותבים את הפירוש בעברית, בודקים ומציגים אפשרויות – בדיוק כמו בבוחן במילון. בסוף כל מילה מסמנים ידעתי / לא ידעתי.</p></div>
    <div class="am-cta"><button class="btn" id="dqGo">${open?'▶ להמשיך':'▶ להתחיל'}</button></div>
    <button class="link" id="dqSkip" style="align-self:center">לדלג לסבב 3 – משפט בעברית</button></div>`;
  $('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();$('dqGo').onclick=wDqStart;
  $('dqSkip').onclick=()=>{WS.list.forEach(k=>{const w=AMS.w[k];if(w){w.lr=Math.max(lrOf(w),3);w.t=w.pt=amNow()}});amSave();wRoundNext(2)};
  app.querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>wRoundSwitch(+b.dataset.round))}
/* going back to words already done in this round: each one is shown as it was answered (read only) */
/* the planned question was replaced (no fitting sentence) – kept with the answer, so it shows again in "→ למילה הקודמת" (her request) */
const fbNote=(pl,task,why)=>`<div class="am-fbnote">💬 כאן אמור היה להיות <b>${esc(WTN[pl])}</b>, אבל ${pl==='en2he'?'טעית בשאלה הזו קודם בסבב הזה, אז הפעם שאלה אחרת':pl==='hecl'?'לא הצלחתי להכין משפט בעברית למילה הזו':'אין משפט מתאים למילה הזו'} – לכן ${esc(WTN[task]||'שאלה אחרת')}.${why?`<br><small>הסיבה: ${esc(why)}</small>`:''}</div>`;
/* "→ למילה הקודמת" works on every page of a round, also while a sentence is still being made */
/* ================= looking back at a finished step of the journey (Dec 24, her request) =================
   Every tile can be opened, also a finished one: words / reviews → screen amjv, every question she answered in that step (as the page looked, numbers on top,
   ← → between them, read only); questions → the step's questions with her answers in the usual question page. Each answered word of a journey step is kept in
   JV[step id] = {t, L:[{k,h,res,task,st,t,lt}]} (this device, IndexedDB 'jvlog', last JVCAP steps) and its page in IndexedDB 'jvh:<h>'; answers made on another
   device (or before this was in place) are listed from the words' log (word + result only). */
const JV={},JVCAP=30,JVS=pObj('jvlog',JV,null),JVSN={};
/* Dec 25 (her request – "take me back exactly to the screen of the question after I answered"): the answered page is drawn again by the round's own page
   from the stored answer (sentence, options as shown, what she chose, feedback), when the page itself isn't on this device */
var JVR=false;const JVSYNC=200;
function jvCap(o){const ks=Object.keys(o).sort((a,b)=>o[a].t-o[b].t);let n=ks.reduce((a,k)=>a+o[k].L.length,0);while(ks.length>1&&n>JVSYNC){const k=ks.shift();n-=o[k].L.length;delete o[k]}}
const jvMode=()=>({mode:WS.mode,step:WS.step,phase:WS.phase,round:WS.round,perWord:WS.perWord,hint:WS.hint||0});
function jvReal(e){const w=AMS.w[e.k],r=e.res||{},t=r.task||e.task;if(!w||e.log)return '';
  const op=Array.isArray(r.opts)&&r.opts.length;if(!(t==='mc'?r.en&&op:t==='hecl'?r.he&&op:t==='gs'?r.en&&r.ok!=null&&(r.typed||r.idk||r.gopts):t==='tr'?r.en&&r.he:t==='en2he'?r.ok!=null&&(r.typed||r.idk):false))return '';
  const W0=WS,sc=S.screen,to=window.setTimeout;JVR=true;window.setTimeout=()=>0;
  try{WS=Object.assign({mode:'rev',step:t==='tr'||t==='gs'?'tr':'recall',hint:0},e.m||{},{list:[e.k],i:0,hist:[],t0:1,res:Object.assign(JSON.parse(JSON.stringify(r)),{rec:1,task:t})});
    if(WS.perWord&&WS.nv&&WS.round)WS.round={1:3,2:4,3:1,4:2}[WS.round];if(WS.mode==='rev')WS.step='recall';S.screen='amwl';amWordLearn0();return wSnap()}
  catch(x){console.warn('answered page',x);return ''}finally{WS=W0;S.screen=sc;window.setTimeout=to;JVR=false}}
/* an answer from before the archive: its sentence is found among the word's used sentences when it was the word's last answer */
function jvOldSent(w,g){const L=w.log||[],T=w.trs||[],U=w.used||[],gap=h=>String(h).replace(/\[\[.*?\]\]/g,'_____');
  if(g[1]==='first'){const t=T[T.length-1];return L.filter(r=>r[1]==='first').length===1&&t&&t.en?{en:t.en,he:t.he||''}:null}
  if(!L.length||L[L.length-1][0]!==g[0]||!U.length)return null;const u=U[U.length-1],he=u.startsWith('he:');
  if(g[1]==='mc'||g[1]==='r2'&&lrOf(w)>=5)return he?null:{en:u,he:'',task:'mc'};
  if(g[1]!=='hecl')return null;if(he){const c=wCard(w);return {he:u.slice(3),en:c&&c.s||''}}
  for(const B of Object.values(AMD&&AMD.sb||{})){const x=(B.h||[]).find(x=>x&&x[1]===u);if(x)return {he:gap(x[0]),en:u}}return null}
function jvAdd(k,r,snap,h){const id=WS&&WS.jr;if(!id||!jrBlock(id))return;const w=AMS.w[k]||{},lg=w.log||[],lt=lg.length?lg[lg.length-1][0]:0,A=JV[id]=JV[id]||{t:0,L:[]};
  const res={};['ok','typed','opts','gopts','he','en','src','lab','ai','fb','also','alsoWhy','altR','idk','no','st0','task','pl','plw','skip'].forEach(f=>{if(r[f]!=null)res[f]=JSON.parse(JSON.stringify(r[f]))});
  A.t=Date.now();const e={k,h:snap?h:'',res,task:r.task,st:w.st,t:A.t,lt,m:jvMode()};A.L.push(e);
  /* also synced (without the page itself – it is drawn again from the answer, jvReal), so it opens the same on every device */
  AMS.jv=AMS.jv||{};const Y=AMS.jv[id]=AMS.jv[id]||{t:0,L:[]};Y.t=A.t;Y.L.push(Object.assign({},e,{h:''}));jvCap(AMS.jv);if(snap)IDB.set('jvh:'+h,snap);
  const ks=Object.keys(JV).sort((a,b)=>JV[a].t-JV[b].t);while(ks.length>JVCAP){const o=ks.shift();JV[o].L.forEach(x=>x.h&&IDB.del('jvh:'+x.h));delete JV[o]}
  JVS.save()}
function jvList(x){const D=jrDayOf(x),L0=((JV[x.id]||{}).L||[]),h0=new Set(L0.map(e=>e.k+'|'+e.t)),L=L0.concat((((AMS.jv||{})[x.id]||{}).L||[]).filter(e=>!h0.has(e.k+'|'+e.t))).filter(e=>AMS.w[e.k]),have=new Set(L.map(e=>e.k+'|'+e.lt)),out=L.slice();
  /* pages kept for "→ למילה הקודמת" (their id starts with the time) fill in answers made before the archive existed */
  const old=Object.keys(whh()).map(h=>[parseInt(h.slice(0,8),36),h]).filter(a=>a[0]>1.7e12&&!L.some(e=>e.h===a[1])).sort((a,b)=>a[0]-b[0]),rows=[];
  Object.entries(AMS.w).forEach(([k,w])=>(w&&w.log||[]).forEach(g=>{if(g&&dayKey(g[0])===D)rows.push([g[0],k,g])}));rows.sort((a,b)=>a[0]-b[0]);
  const r2=(k,t)=>rows.some(a=>a[1]===k&&a[0]<=t&&a[2][1]==='r2');
  const has2=((AMS.jp||{})[String(x.id).split('|')[0]]||{b:[]}).b.some(y=>y.k==='rev2');
  rows.forEach(([t,k,g],i)=>{if(have.has(k+'|'+t))return;const lrn=g[1]==='first'||g[1]==='r2';
    if(x.k==='new'?!(lrn&&(x.ws||[]).includes(k)):(lrn||g[4]==null||!WTN[g[1]]||(has2&&(x.k==='rev2')!==(g[4]===1&&r2(k,t)))))return;
    const nx=rows[i+1]?rows[i+1][0]:Infinity,sn=old.find(a=>a[0]>=t&&a[0]<nx),task=g[1]==='first'?'tr':g[1];
    const os=sn?null:jvOldSent(AMS.w[k],g);out.push(Object.assign({k,h:'',old:sn?sn[1]:'',log:sn?0:1,task,st:(AMS.w[k]||{}).st,t,lt:t,res:Object.assign({ok:g[2]>0,task,st0:g[4]},os||{})}))});
  return out.sort((a,b)=>a.t-b.t)}
const jvTitle=x=>'✓ '+(x.more?'עוד מילים':JBx(x)[1]);
/* the step's questions: its own set, else the questions of its type answered that day */
function jvQids(x){const D=jrDayOf(x),on=id=>{const l=amLast(id);return l&&dayKey(l[3]||0)===D};const S1=(x.qs||[]).filter(id=>AMD.q[id]);if(S1.some(id=>amLast(id)))return S1;
  return Object.keys(AMS.a||{}).filter(id=>AMD.q[id]&&(!x.qt||AMD.q[id].t===x.qt)&&on(id)).sort((a,b)=>amLast(a)[3]-amLast(b)[3])}
/* a question step left in the middle is kept aside while she looks at another one */
function jvKeep(){if(AQ&&AQ.jr&&!AQ.fin&&AQ.i<AQ.ids.length)LS.set('dictAmQK',JSON.stringify(AQ))}
function jvUnkeep(x){try{const k=JSON.parse(LS.get('dictAmQK')||'null');if(k&&k.jr===x.id&&k.ids&&k.i<k.ids.length&&!k.fin){AQ=k;LS.set('dictAmQK','null');amSaveQ()}}catch(e){}}
function jvOpen(x){if(x.k==='meth'||x.k==='brk')return go({screen:'amjb',jb:x.id});
  if(x.k==='q'||x.k==='sim'){const ids=jvQids(x);if(!ids.length)return amToast('לא נשמרו שאלות בשלב הזה');jvKeep();JRGO=null;amStartUnit({ids},(x.qt?AMTN[x.qt]:'שאלות')+' · מה שעניתי','am',x.qt||'mix');AQ.i=0;AQ.vw=1;amSaveQ();draw();window.scrollTo(0,0);return}
  if(!jvList(x).length){if(x.k==='new'&&Array.isArray(x.ws)&&x.ws.length)return go({screen:'amnw',jb:x.id});return amToast(x.skip?'לא היו מילים בשלב הזה היום, אז אין מה להציג':'לא נשמרו שאלות בשלב הזה')}
  go({screen:'amjv',jv:x.id,jvi:0})}
function jvNav(H,v){return `<div class="am-qnav"><div class="aq-row"><button class="aq-a" data-jvm="-1" ${v?'':'disabled'} aria-label="הקודמת">←</button><div class="am-qnums">${H.map((e,i)=>`<button data-jvq="${i}" class="${i===v?'on':(e.res||{}).ok&&!(e.res||{}).no?'ok':'bad'}">${i+1}</button>`).join('')}</div><button class="aq-a" data-jvm="1" ${v+1<H.length?'':'disabled'} aria-label="הבאה">→</button></div></div>`}
function jvNavBind(v){app.querySelectorAll('[data-jvq]').forEach(b=>b.onclick=()=>go({jvi:+b.dataset.jvq}));app.querySelectorAll('[data-jvm]').forEach(b=>b.onclick=()=>go({jvi:v+ +b.dataset.jvm}));
  const on=app.querySelector('.am-qnums .on');if(on){const bx=on.parentElement;bx.scrollLeft+=on.getBoundingClientRect().left-bx.getBoundingClientRect().left-bx.clientWidth/2+on.offsetWidth/2}}
function amStepView(){if(!AMD)return amLoading();const wg=S.jv==='wg',x=wg?null:jrBlock(S.jv);if(!x&&!wg)return go({screen:'am'});const H=wg?wgAns():jvList(x);if(!H.length)return go({screen:wg?'wgt':'am'});
  const v=Math.max(0,Math.min(S.jvi||0,H.length-1)),it=H[v],h=it.h;
  if(h&&JVSN[h]===undefined){JVSN[h]=null;IDB.get('jvh:'+h).then(s=>{JVSN[h]=s||'';if(S.screen==='amjv')amRedrawKeep()})}
  if(h&&JVSN[h]===null){app.innerHTML=`<div class="screen qz am-scr"><div class="nav"><button class="back" id="bk">המסע</button><span class="nav-ic">${HOME}</span></div></div>`;$('bk').onclick=()=>go({screen:'am'});return}
  wHistPage({H,v,snap:h?JVSN[h]:it.old?whh()[it.old]:'',title:wg?'📱 מה שעניתי בווידגט':jvTitle(x),back:wg?'wgt':'am'})}
/* Jan 1 (her screenshot "60/60" when she had really answered more, of 110): the session keeps its last 60 answers (it is synced, so it stays small);
   the earlier ones of this round come from the step's archive (JV / AMS.jv, answered since the round began), and the counter shows the real place */
function wHistAll(){const H=WS&&WS.hist||[];if(!WS||H.length<60||!WS.jr||!WS.t0||!H[0].hid)return H;const t1=parseInt(H[0].hid.slice(0,8),36);if(!(t1>1.6e12))return H;
  const seen=new Set(),L=[];[JV,AMS.jv||{}].forEach(A=>((A[WS.jr]||{}).L||[]).forEach(e=>{const u=e.k+'|'+e.t;if(e.t>=WS.t0&&e.t<t1&&AMS.w[e.k]&&!seen.has(u)){seen.add(u);L.push(e)}}));
  return L.sort((a,b)=>a.t-b.t).concat(H)}
function wHistCnt(v,n){const rev=WS.mode==='rev'&&!WS.perWord,N=Math.max(n,WS.hn||0,rev?WS.i||0:0),all=rev?Math.max(N,(WS.list||[]).length):N;return `${N-n+v+1}/${all}`}
function wPrevBind(){const pv=$('wPrev');if(pv&&!pv.onclick)pv.onclick=()=>{WS.view=wHistAll().length-1;wSave();draw();window.scrollTo(0,0)}}
function wHistPage(J){const H=J?J.H:wHistAll(),v=Math.max(0,Math.min(J?J.v:WS.view,H.length-1)),it=H[v],w=it&&AMS.w[it.k];if(J&&(!it||!w))return go({screen:'am'});if(!it||!w){WS.view=null;wSave();return draw()}
  const r=it.res||{},t=r.task||it.task||'',nm=t==='tr'?'תרגום משפט':WTN[t]||WTASKN[t]||'';
  const snap=(J?J.snap:it.hid&&whh()[it.hid])||jvReal(it);
  let h=`<div class="screen qz am-scr">
    <div class="nav"><button class="back" id="bk">${J?(J.back==='wgt'?'ווידגט':'המסע'):'יציאה'}</button><span class="nav-ic">${HOME}</span></div>
    <div class="am-bar"><span class="am-chip t">${J?esc(J.title):'↩ מילה שכבר עשית'}</span><span>${J?`${v+1}/${H.length}`:wHistCnt(v,H.length)}</span></div>${J?jvNav(H,v):''}`;
  const fbn=r.pl&&WTN[r.pl]&&r.pl!==t&&!(snap&&/am-fbnote/.test(snap))?fbNote(r.pl,t,r.plw):'';h+=fbn;
  if(snap){h+=`<div class="am-histsnap">${snap}</div>${it.st?`<p class="hint center" style="margin:0">איפה המילה עכשיו: ${esc(wRevLbl(it.st))}</p>`:''}`}
  else{h+=`<div class="am-card"><div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div><div class="m">${esc(w.h)}</div>${wAllMeans(w)}
      <p class="hint center" style="margin:0">${esc(nm)}${it.st?` · עכשיו ${wRevLbl(it.st)}`:''}</p></div>`;
  if(t==='hecl'&&r.he)h+=`<div class="am-card"><div class="m" style="font-weight:600;line-height:1.6">${heGapHtml(r.he,w.e,1)}</div></div>`;
  if(r.en&&t!=='hecl'){const b=blankOut(r.en,w.e);h+=`<div class="am-card"><div class="ctx" dir="ltr" style="font-size:1.05rem;color:var(--ink)">${SAYB(r.en,'sm inl')}${t==='tr'?tapEn(r.en):mcFilled(r.en,b||r.en)}</div>${srcLab(r)}${it.log&&t!=='tr'?wTrHtml(r.en,null,'',w):''}</div>`}
  if(r.ai)h+=`<p class="am-fb ${r.ai.ok?'ok':'bad'}">${r.ai.ok?'נכון ✓':'לא נכון – המילה לא תורגמה בפירוש הנכון'}</p>${r.ai.feedback?`<div class="am-box ${r.ai.ok?'good':'why'}"><p style="margin:0">${bdiEsc(r.ai.feedback)}</p></div>`:''}`;
  else if(r.ok!=null)h+=`<p class="am-fb ${r.ok?'ok':'bad'}">${r.skip?'דילגת בלי בדיקה':r.ok?'נכון ✓':'טעית'}</p>`;
  if(t==='tr'&&r.he)h+=`<div class="am-box"><h4>התרגום הנכון</h4><p style="margin:0">${esc(r.he)}</p></div>`;
  if(Array.isArray(r.opts)&&r.opts.length&&(t==='mc'||t==='hecl')){const OL=wOptLab(w,r.en||'');h+=`<div class="am-opts am-histsnap">${r.opts.map(o=>`<button class="am-opt${o===w.e||r.also&&o===r.typed?' right':o===r.typed?' wrong':''}" data-wmc="${esc(o)}" aria-disabled="true"><span>${esc(OL(o))}</span><i class="am-osay" data-amsay="${esc(OL(o))}" role="button" aria-label="השמעה">${SPK}</i></button>`).join('')}</div>`;
    if(r.altR&&r.altR.why)h+=`<div class="am-altn">🔎 למה <bdi dir="ltr">${esc(r.altR.v)}</bdi> לא מתאימה: ${bdiEsc(r.altR.why)}</div>`}
  if(it.log)h+='<p class="hint center" style="margin:0">'+(r.en||r.he?'השאלה הזו נענתה לפני שהאתר התחיל לשמור את המסך המלא – האפשרויות ומה שבחרת לא נשמרו.':'השאלה הזו נענתה לפני שהאתר התחיל לשמור את המסך המלא – נשארו רק המילה והתוצאה.')+'</p>';
  if(r.typed)h+=`<p class="hint center" style="margin:0">${t==='tr'?'התרגום שלך':'בחרת / כתבת'}: <bdi>${esc(r.typed)}</bdi></p>`}
  /* the "sentence not logical" report works here too (the copy inside the snapshot is hidden) – the sentence never comes back for this word */
  const bsEn=r.en||'',bsHe=t==='hecl'?r.he||'':'';if((bsEn||bsHe)&&['hecl','mc','cloze','cloze2','tr','gs'].includes(t))h+=r.badS?`<p class="hint center" style="margin:0">⚠️ סימנת שהמשפט לא תקין – הוא לא יחזור</p>`:`<button class="link small-link" id="hBad" style="align-self:center">⚠️ המשפט לא הגיוני או לא נכון</button>`;
  h+=`<div class="am-nav">${v>0?'<button class="btn secondary" id="hPrev">→ הקודמת</button>':''}${v<H.length-1?'<button class="btn secondary" id="hNext">הבאה ←</button>':''}</div>
    <div class="am-cta"><button class="btn" id="hBack">${J?(J.back==='wgt'?'חזרה לעמוד הווידגט':'חזרה למסע'):'חזרה למילה הנוכחית'}</button></div></div>`;
  app.innerHTML=h;$('bk').onclick=()=>{if(J)return go({screen:J.back||'am'});WS.view=null;wSave();go({screen:WS.from||'amw'})};
  if(J)jvNavBind(v);
  const mv=d=>{if(J)return go({jvi:v+d});WS.view=v+d;wSave();draw();window.scrollTo(0,0)};
  const p=$('hPrev');if(p)p.onclick=()=>mv(-1);const n=$('hNext');if(n)n.onclick=()=>mv(1);
  $('hBack').onclick=()=>{if(J)return go({screen:J.back||'am'});WS.view=null;wSave();draw();window.scrollTo(0,0)};
  const hb=$('hBad');if(hb)hb.onclick=()=>{const W=AMS.w[it.k];if(!W)return;const ens=bsEn?[bsEn]:[],hes=bsHe?['he:'+bsHe]:[];
    W.used=(W.used||[]).filter(x=>!ens.includes(x)&&!hes.includes(x)).concat(ens,hes).slice(-30);if(bsEn)W.bads=(W.bads||[]).concat(bsEn).slice(-12);
    if(W.rv&&W.rv.en===bsEn)delete W.rv;if(W.rvh&&W.rvh.he===bsHe)delete W.rvh;W.t=amNow();r.badS=1;amSave();if(J)JVS.save();else wSave();amToast('תודה – המשפט הזה לא יחזור למילה הזו');draw()};
  app.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{if(!J)wSave();go({screen:'ampath',pfrom:J?'amjv':'amwl'})});wHistBind(w,r,J)}
/* Dec 20 (her request – "on the previous word every button stays active"): the buttons inside the answered page's snapshot work again –
   translation open / close (made with the word's meaning when missing), its "לתקן" (delegated), options and the highlighted word open
   their meaning popup (never a new answer), the example sentence button, speakers, the path / reviews links, questions about the feedback */
function wHistBind(w,r,J){const sn=app.querySelector('.am-histsnap')||(J&&app.querySelector('.screen'));if(!sn)return;
  sn.querySelectorAll('.am-altn').forEach(e=>{if(e.textContent.trim().startsWith('⏳'))e.remove()});
  sn.querySelectorAll('[data-wtr]').forEach(b=>b.onclick=()=>{const s=b.dataset.wtr;WTRO[s]=WTRO[s]===false;const sp=b.nextElementSibling;b.textContent=WTRO[s]?'הסתרת התרגום':'תרגום לעברית';if(sp)sp.hidden=!WTRO[s];
    if(WTRO[s]&&sp&&(!sp.textContent.trim()||/מתרגמת/.test(sp.textContent))){sp.textContent='⏳ מתרגמת…';trSentMean(s,AMS.w[b.dataset.wtrk]||w).then(x=>{if(sp.isConnected){sp.textContent=x&&x.h?x.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,x)}})}});
  /* a translation that hadn't arrived when the page was kept is fetched now */
  sn.querySelectorAll('[data-wtr]').forEach(b=>{const sp=b.nextElementSibling,s=b.dataset.wtr;if(!sp||sp.hidden||!/^(⏳|לא הצלחתי|$)/.test(sp.textContent.trim()))return;sp.textContent='⏳ מתרגמת…';
    trSentMean(s,AMS.w[b.dataset.wtrk]||w).then(x=>{if(sp.isConnected){sp.textContent=x&&x.h?x.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,x)}})});
  sn.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const sp=b.nextElementSibling;if(!sp)return;sp.hidden=!sp.hidden;b.textContent=sp.hidden?'תרגום לעברית':'הסתרת התרגום'});
  sn.querySelectorAll('[data-wmc]').forEach(b=>b.onclick=ev=>{if(ev.target.closest('[data-amsay]'))return;ev.preventDefault();amPop(b.dataset.wmc,'','',r.en||'')});
  sn.querySelectorAll('.am-nw').forEach(b=>b.onclick=ev=>{ev.preventDefault();amPop(w.e,'','',r.en||'')});
  /* Dec 21 (her report: in learning, going back to the previous word not every button worked): the association buttons work too, and the box
     shows the word's current association (the snapshot keeps the one she saw then) */
  const as1=sn.querySelector('.am-as1'),k=wK(w);
  if(as1&&w.as){const cur=(as1.textContent.trim().startsWith('💡')?'💡 ':'')+'';as1.innerHTML=cur+bdiEsc(w.as)}
  sn.querySelectorAll('[data-hid="wGen1"]').forEach(b=>{b.disabled=!!WSGEN[k];if(WSGEN[k])b.textContent='⏳ ממציאה אסוציאציה…';b.onclick=()=>{wGenAssoc(w);b.disabled=true;b.textContent='⏳ ממציאה אסוציאציה…'}});
  sn.querySelectorAll('[data-hid="wPrevAs"]').forEach(b=>b.onclick=()=>{const L=(w.asSeen||[]).filter(a=>a!==w.as);if(L.length){w.as=L[L.length-1];w.asSeen=(w.asSeen||[]).filter(a=>a!==w.as).concat(w.as);w.t=amNow();amSave();amRedrawKeep()}});
  if(WSGERR[k]&&as1)as1.insertAdjacentHTML('afterend',`<p class="hint" style="margin:0">${esc(WSGERR[k])}</p>`);
  sn.querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>{if(J)return;WS.view=null;wSave();wRoundSwitch(+b.dataset.round)});
  sn.querySelectorAll('[data-hid="trW"]').forEach(b=>b.onclick=ev=>{ev.preventDefault();amPop(w.e,'','',r.en||'');meanSay(w.e)});
  sn.querySelectorAll('[data-e2hs]').forEach(b=>b.onclick=()=>{const t=b.dataset.e2hs;if(!t)return;const d=document.createElement('div');d.className='sentence';d.innerHTML=`<button class="spk sm" data-amsay="${esc(t)}" aria-label="השמעת המשפט">${SPK}</button><div class="scol"><span dir="ltr">${highlight(t,w.e)}</span>${wTrHtml(t,null,'',w)}</div>`;b.replaceWith(d);wHistBind(w,r,J)});
}
/* a "בדיקת היום" session opened before Dec 9 may hold other due words – the ones not answered yet that didn't finish learning today are left to the morning review */
function wRev2Prune(){if(!WS||WS.mode!=='rev'||!WS.jr||WS.res||WS.p2)return;const x=jrBlock(WS.jr);if(!x||x.k!=='rev2')return;WS.p2=1;const head=WS.list.slice(0,WS.i),rest=WS.list.slice(WS.i).filter(k=>(WS.re||[]).includes(k)||wLrnToday(AMS.w[k]));if(rest.length!==WS.list.length-WS.i){WS.list=head.concat(rest);wSave()}}
function amWordLearn0(){if(WS&&WS.perWord&&WS.nv&&!JVR){WS=null;wSave();return go({screen:'am'})}if(!JVR)wRoundMigrate();
  /* an open round while the day's started words still wait in an earlier one → the earlier round first */
  if(!JVR&&WS&&WS.perWord&&WS.round>1&&!WS.pick&&!WS.res&&WS.view==null)for(let n=1;n<WS.round;n++)if(wDayIn(WS.jr,n).length)return void wRound(n,[],WS);
  /* a round opened with only some of the day's words (a group of 4 from before, or words sorted meanwhile) takes the others too */
  wDayJoin();
  try{wRev2Prune()}catch(e){}setTimeout(wAutoTick,60);setTimeout(()=>{try{wPrepAll()}catch(e){}},30);if(!WS||!WS.list||WS.i>=WS.list.length)return wDone();
  if(WS.view!=null&&(WS.hist||[]).length)return wHistPage();
  if(WS.mode==='r2'&&WS.phase==='dq'){WS.phase='e2h';WS.i=0;wSave()}
  const w=AMS.w[WS.list[WS.i]];if(!w){WS.i++;wSave();return draw()}
  /* a review (also an old / synced one) never shows a word that is still in the 4 learning rounds */
  if(WS.mode==='rev'&&!WS.perWord&&!WS.res&&lrOf(w)<5){WS.list.splice(WS.i,1);wSave();return draw()}
  /* …nor a learned word (e.g. one put back as learned by the Dec 14 repair) */
  if(WS.mode==='rev'&&!WS.perWord&&!WS.res&&w.st>=WMAST){WS.list.splice(WS.i,1);WS.re=(WS.re||[]).filter(k=>k!==wK(w));wSave();return draw()}
  try{wgSeed()}catch(e){console.warn('shared question',e)}
  const card=wCard(w),x=card?EXTRA[card.xid||card.id]||{}:{},ex=card?card.s:'';
  /* one meaning at a time: an entry that holds all the meanings joined ("a · b · c") learns its card's meaning */
  if(card&&card.h[0]&&w.h!==card.h[0]&&(String(w.k||'').startsWith('c:')||/ · /.test(w.h||''))){w.h=card.h[0];w.t=amNow();amSave()}
  /* a learning round started by the older version (meet → write) goes on in the new order: sentence translation first */
  if(WS.perWord&&WS.mode==='new'&&WS.step==='meet'){WS.step='tr';WS.res=null;wSave()}
  const ctx=w.c||ex||'';
  let h=`<div class="screen qz am-scr">
    <div class="nav"><button class="back" id="bk">יציאה</button><span class="nav-ic">${AUTOBTN()}${HOME}${INFOB()}</span></div>
    <div class="am-bar"><span class="am-chip t">${WS.step==='tr'?(WS.mode==='new'?'🌱 סבב 1 – '+(WS.trw&&WS.trw===WS.list[WS.i]?'תרגום משפט':WLRN[0][0]):'🌐 חזרה · תרגום משפט חדש'):WS.mode==='new'?'🌱 מילה חדשה':WS.mode==='r2'&&WS.perWord?(WS.phase==='e2h'?'✍️ סבב 2 – הפירוש בעברית':WS.phase==='he'?'🇮🇱 סבב 3 – משפט בעברית':'🔁 סבב 4 – משפט באנגלית'):WS.mode==='r2'?(WS.phase==='he'?'🇮🇱 משפט בעברית':'🔁 בחירה במשפט'):(WS.re||[]).includes(WS.list[WS.i])&&!(WS.res&&WS.res.redo===0)?'↩️ עוד פעם, כדי לחזק':'🧠 חזרה פעילה'}</span><span>${WS.i+1}/${WS.list.length}</span></div>
    <div class="am-prog"><i style="width:${WS.i/WS.list.length*100}%"></i></div>${(WS.hist||[]).length?'<button class="link small-link" id="wPrev" style="align-self:flex-start">→ למילה הקודמת</button>':''}`;
  h+=WS.perWord?wTrack(w,{counts:wRoundCounts(wDayK())}):wMiniPath(w);
  /* a review saved during the old warm-up (sentence translation for all words first) goes straight to the stage tasks */
  if(WS.mode==='rev'&&WS.step==='tr'){WS.step='recall';WS.i=0;WS.res=null;wSave()}
  const step=WS.step;
  if(step==='recall'&&WS.mode==='rev'&&(WS.res?(WS.res.task?WS.res.task==='tr':!!WS.res.en):wTask(w)==='tr')){app.innerHTML=wTrPage(w,h);$('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();wBind(w,x);wTrBind(w);return}
  if(step==='tr'){app.innerHTML=wTrPage(w,h);$('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();wBind(w,x);wTrBind(w);return}
  if(step==='meet'){
    if(!w.as&&x.tip){w.as=x.tip;w.asSeen=[x.tip];amSave()}
    const others=card&&card.others&&card.others.length;
    h+=WS.assocOnly?'':`<div class="am-path"><span class="on">1 · הכרות</span><span>2 · שליפה</span>${WS.perWord?'<span>3 · באנגלית</span><span>4 · בעברית</span>':'<span>3 · בחירה במשפט</span>'}</div>`;
    h+=`<div class="am-card"><p class="am-learn-k">המילה שלומדים עכשיו</p><div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div>
      <div class="am-mean"><small>${others?'הפירוש שלומדים עכשיו':'הפירוש'}</small><b>${esc(w.h)}</b></div>
      ${others?`<p class="am-oth">למילה <bdi dir="ltr">${esc(w.e)}</bdi> יש עוד ${others===1?'פירוש אחד':others+' פירושים'} – ${others===1?'הוא יילמד':'הם יילמדו'} בנפרד, לא עכשיו:<br>${card.others.map(esc).join(' · ')}</p>`:''}
      ${ctx?`<div class="ctx" data-ctx="${esc(ctx)}">${SAYB(ctx,'sm inl')}${tapEn(ctx)}</div>${x.tr&&ctx===ex?`<p class="hint" style="margin:0">${esc(x.tr)}</p>`:''}`:''}</div>
      <div class="am-step-box"><h4>💡 האסוציאציה</h4>
      ${w.as?`<p class="am-as1">${bdiEsc(w.as)}</p>`:WSGEN[wK(w)]?'':'<p class="hint" style="margin:0">אין עדיין אסוציאציה למילה הזו.</p>'}
      ${WSGEN[wK(w)]?'<p class="hint" style="margin:0">⏳ ממציאה אסוציאציה חדשה…</p>':''}${WSGERR[wK(w)]?`<p class="hint" style="margin:0">${esc(WSGERR[wK(w)])}</p>`:''}
      <p class="hint" style="margin:0">דמייני את התמונה 5 שניות – תמונה מוזרה וחיה = זיכרון חזק.</p>
      <div class="am-row2">${GKEY()?`<button class="am-pill" id="wGen1" ${WSGEN[wK(w)]?'disabled':''}>✨ אסוציאציה אחרת</button>`:''}${(w.asSeen||[]).length>1?'<button class="am-pill" id="wPrevAs">↩ הקודמת</button>':''}</div>
      </div>
      ${wMethodBox(w)}
      ${x.use?`<details class="am-box"><summary style="font-weight:800;cursor:pointer">📌 דגשים על המילה (לא חובה)</summary>${xuse(x.use)}</details>`:''}
      <div class="am-cta"><button class="btn" id="wNext">${WS.assocOnly?'שמירה ✓':'המשך ←'}</button></div>

      ${WS.assocOnly?'':EXB('אחרי שבוחרים אסוציאציה: <b>אחר כך</b> – בוחרים את המילה באנגלית במשפט. <b>ובסוף</b> – בסוף הסבב, אחרי כל המילים החדשות, עוד שליפה קצרה של כולן (השלמה במשפט).')}`}
  else if(step==='write'||(step==='recall'&&wTask(w)==='write')){
    const ck=WS.chk;
    h+=`<div class="am-card"><div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div><div class="m">${esc(w.h)}</div>${wAllMeans(w)}${w.as?`<div class="am-hint">💡 ${bdiEsc(w.as)}</div>`:''}</div>
      <div class="am-step-box"><h4>✍️ משפט משלך באנגלית (לא חובה)</h4><p>כתבי משפט על החיים שלך שמשתמש ב־<b><bdi>${esc(w.e)}</bdi></b> במשמעות «${esc(w.h)}». משפט אישי נזכר הכי טוב.${w.my&&step!=='write'?' (משפט חדש, לא זה שכתבת קודם)':''}</p>
      <textarea class="am-in en" id="wMy" placeholder="My sentence with ${esc(w.e)}…" spellcheck="true">${esc(WS.draft||'')}</textarea>
      ${ck?(ck.err?`<p class="hint">${esc(ck.err)}</p>`:`<div class="am-box ${ck.ok?'good':'why'}"><h4>${ck.ok?'✓ משפט נכון!':'כמעט – כדאי לתקן:'}</h4>${(ck.fixes||[]).map(f=>`<p>• ${bdiEsc(f)}</p>`).join('')}${!ck.ok&&ck.corrected?`<p><b>מתוקן:</b> <bdi>${esc(ck.corrected)}</bdi></p>`:''}${ck.hebrew?`<p>${esc(ck.hebrew)}</p>`:''}${ck.tip?`<p>💡 ${bdiEsc(ck.tip)}</p>`:''}</div>`):''}
      ${WS.busy?'<p class="hint">⏳ בודקת את המשפט…</p>':''}</div>
      <div class="am-nav"><button class="btn secondary" id="wChk" ${WS.busy?'disabled':''}>🔍 בדיקה</button><button class="btn" id="wSaveS">${ck&&!ck.ok&&ck.corrected?'לשמור את המתוקן':'שמירה והמשך'}</button></div>
      ${aiNeedKey()}`}
  else{ /* recall tasks */
    let task=(WS.res&&WS.res.task)||wTaskNow(w);const hint=WS.hint||0,res=WS.res;
    let heR=null;if(task==='hecl'){heR=res&&res.he?{he:res.he,en:res.en||'',src:res.src,lab:res.lab}:wHeRev(w);
      if(heR===null){h+=`<div class="am-card"><p class="hint center" style="margin:0">⏳ מכינה משפט בעברית עם המילה…</p></div>`;app.innerHTML=h+'</div>';$('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();return}
      if(heR===false){const kk=wK(w);
        h+=`<div class="am-card"><p class="center" style="margin:0;font-weight:700">לא הצלחתי להכין משפט בעברית למילה הזו</p><p class="hint center" style="margin:6px 0 0">${GKEY()?'הבדיקה החכמה לא ענתה עכשיו – אפשר לנסות שוב.':'אין חיבור לבדיקה החכמה (ג׳מיני).'}</p></div>
          <div class="am-cta"><button class="btn" id="heRetry">🔄 לנסות שוב</button></div>
`;
        app.innerHTML=h+'</div>';$('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();
        $('heRetry').onclick=()=>{delete HEERR[kk];draw()};
        return}}
    const rvS=task==='mc'&&wRevNow(w)?(res&&res.en?{en:res.en,src:res.src,lab:res.lab}:wRevSent(w)):null;
    if(task==='mc'&&wRevNow(w)&&!rvS){const kk=wK(w);setTimeout(()=>{for(let j=1;j<=3;j++){const nx=AMS.w[WS.list[WS.i+j]];if(nx&&['tr','mc'].includes(wTask(nx)))try{wRevSent(nx)}catch(e){}}},300);
      h+=`<div class="am-card"><p class="hint center" style="margin:0">${RVERR[kk]?esc(RVERR[kk]):'⏳ מכינה משפט עם המילה…'}</p></div>`;if(!RVERR[kk]){app.innerHTML=h+'</div>';$('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();return}}
    const mcF=task==='mc'?(rvS?rvS.en:res&&res.en?res.en:WS.mode==='r2'?(wCtx(w)||wOther(w)):(wOther(w)||wCtx(w))):'';
    const mcS=task==='mc'?blankOut(mcF,w.e):'',heS=task==='hecl'&&heR?heR.he:'';
    /* the sentence on screen – for "לבדוק ולתקן" also before answering (her request) */WS.shown=task==='mc'&&mcF?{k:wK(w),task,en:mcF}:task==='hecl'&&heR?{k:wK(w),task,en:heR.en||'',he:heR.he}:null;
    /* the question planned here was a Hebrew sentence (or another task) but the word has no fitting sentence – say so on the page (her request, Nov 25) */
    {const pl=WS.mode==='rev'?WPATH[res&&res.st0!=null?res.st0:w.st]:(WS.step==='first'||(WS.mode==='r2'&&WS.phase==='he'))?'hecl':null;
      if(pl&&pl!==task&&WTN[pl]){const hw=pl==='hecl'?(HEWHY[wK(w)]||(GKEY()?'':'אין חיבור לג׳מיני')||(wCardSeen(w)?'':'')):pl==='mc'&&RVERR[wK(w)]?(GENWHY[wK(w)]&&!['rejected','verify'].includes(GENWHY[wK(w)])?aiWhyText(GENWHY[wK(w)]):'המשפטים שמצאתי כבר היו אצלך'):'';if(res){res.pl=pl;res.task=res.task||task;if(hw)res.plw=hw}h+=fbNote(pl,task,hw||(res&&res.plw))}}
    if(task==='mc'||task==='hecl'){
      h+=`<div class="am-card"><p class="hint center" style="margin:0">${task==='hecl'?'איזו מילה באנגלית חסרה במשפט?':'איזו מילה משלימה את המשפט?'}</p>
        <div class="${task==='hecl'?'m':'ctx'}" data-task="${task}" ${task==='hecl'?'':'dir="ltr"'} style="font-size:1.15rem;color:var(--ink);line-height:1.6;${task==='hecl'?'font-weight:600':''}">${task==='hecl'?heGapHtml(heS,w.e,!!res):res?SAYB(mcF,'sm inl')+mcFilled(mcF,mcS):SAYB(mcS,'sm inl')+tapEn(mcS).replace(/_{4,}/,'<span class="am-gap">&nbsp;?&nbsp;</span>')}</div>${task==='mc'?srcLab(rvS):task==='hecl'?srcLab(heR):''}${task==='mc'&&res?wTrHtml(mcF,x,ex,w):''}</div>`;
      /* Dec 2 (her screenshot: which vs who in an English sentence): no two options with the same Hebrew meaning in any choice task */
      const sdq=!res&&wgSd(w);/* a shared question stays exactly as it is on the widget */if(!res&&!sdq&&(task==='hecl'||task==='mc'))heClashFix(w);
      if(!res&&!sdq)wFormFix(w,task==='hecl'?(heR&&heR.en||''):mcF);
      const O=res&&res.opts&&res.opts.length?res.opts:wOpts(w);
      /* Dec 24 (her request – "waiting for the answers is unbearable"): the options always show at once. The Gemini check runs only ahead, for the coming words
         (wPrepAll / optBatch); once a word is on screen its options never change, and a wrong choice that fits too is counted right afterwards (wAltCheck) */
      const OL=wOptLab(w,task==='hecl'?(heR&&heR.en||''):mcF);h+=`<div class="am-opts">${O.map(o=>`<button class="am-opt${res?(o===w.e||res.also&&o===res.typed?' right':o===res.typed?' wrong':''):''}" data-wmc="${esc(o)}" ${res?'aria-disabled="true"':''}><span>${esc(OL(o))}</span><i class="am-osay" data-amsay="${esc(OL(o))}" role="button" aria-label="השמעה">${SPK}</i></button>`).join('')}</div>`;
      /* Dec 16 (her request): right under the options – why the answer she chose doesn't fit; an answer that fits too counts as right */
      if(res&&['hecl','mc'].includes(task)){if(res.also)h+=`<div class="am-altn ok">✓ גם <bdi dir="ltr">${esc(OL(res.also))}</bdi> מתאימה למשפט – נחשב נכון${res.alsoWhy?` · ${bdiEsc(res.alsoWhy)}`:''}</div>`;
        else if(res.altP)h+=`<div class="am-altn">⏳ בודקת למה <bdi dir="ltr">${esc(res.typed)}</bdi> לא מתאימה…</div>`;
        else if(res.altR){const A=res.altR;h+=`<div class="am-altn">${A.err?`🔎 לא הצלחתי לבדוק למה <bdi dir="ltr">${esc(A.v)}</bdi> לא מתאימה – ${esc(A.err)} <button class="link small-link" id="wAltRe">🔄 לנסות שוב</button>`:`🔎 למה <bdi dir="ltr">${esc(A.v)}</bdi> לא מתאימה: ${A.why?bdiEsc(A.why):'היא לא נותנת משפט נכון והגיוני כאן.'}`}</div>`}}
      if(!res)h+=`${IDKB('wGive')}${EXB('לחצי על המילה שמתאימה למשפט. האפשרויות הן מילים אחרות שאת לומדת – כדי שתלמדי להבחין ביניהן.')}`}
    else if(task==='cloze2'){const s2=blankOut(wOther(w),w.e);h+=`<div class="am-card"><p class="hint center" style="margin:0">משפט חדש – איזו מילה חסרה? (${esc(w.h)})</p><div class="ctx" dir="ltr" style="font-size:1.15rem;color:var(--ink)">${SAYB(s2,'sm inl')}${tapEn(s2)}</div>${res?wTrHtml(wOther(w),x,ex,w):''}</div>`}
    else if(task==='en2he'){/* laid out like the dictionary quiz (her request): the word + speaker, the example sentence opens on tap
      (its translation only after answering), the other meanings; the card stays after answering */
      const so=WS.e2hS===wK(w)+'|'+WS.i;
      const sent=!ctx?'':so?`<div class="sentence"><button class="spk sm" data-amsay="${esc(ctx)}" aria-label="השמעת המשפט">${SPK}</button><div class="scol"><span dir="ltr">${highlight(ctx,w.e)}</span>${res&&!res.pend?wTrHtml(ctx,x,ex,w):''}</div></div>`:`<button class="link" id="e2hSent" data-e2hs="${esc(ctx)}" style="align-self:center">הצגת משפט לדוגמה</button>`;
      const om=wOtherMeanings(w);
      h+=`<div class="am-card e2h"><div class="word"><span class="w">${esc(w.e)}</span><button class="spk" data-amsay="${esc(w.e)}" aria-label="השמעת המילה">${SPK}</button></div>${sent}${othersBox(w,!res)}</div>`;}
    else if(task==='cloze'){const s=blankOut(wCtx(w),w.e);h+=`<div class="am-card"><p class="hint center" style="margin:0">איזו מילה חסרה? (${esc(w.h)})</p><div class="ctx" dir="ltr" style="font-size:1.15rem;color:var(--ink)">${s?SAYB(s,'sm inl')+tapEn(s):'_____'}</div>${s&&res?wTrHtml(wCtx(w),x,ex,w):''}</div>`}
    else h+=`<div class="am-card"><p class="hint center" style="margin:0">איך אומרים באנגלית?</p><div class="m" style="font-size:1.5rem">${esc(w.h)}</div></div>`;
    /* hint ladder */
    const hs=[];if(hint>=1&&w.as){const ht=hintNoMean(w.as,w.e,[w.h]);if(ht&&ht.replace(/[…\s]/g,'').length>3)hs.push('💡 '+bdiEsc(ht))}if(hint>=2&&task!=='en2he')hs.push('האות הראשונה: <bdi dir="ltr" style="font-family:var(--en);font-size:1.2rem;letter-spacing:3px">'+esc(w.e[0]+w.e.slice(1).replace(/[A-Za-z]/g,'_ '))+'</bdi>');
    if(hint>=3&&task==='he2en'){const s=blankOut(w.my||ctx,w.e);if(s)hs.push('<bdi style="font-family:var(--en)">'+esc(s)+'</bdi>')}
    if(hs.length)h+=`<div class="am-hints">${hs.map(x=>`<div class="am-hint">${x}</div>`).join('')}</div>`;
    if(!res&&task==='en2he'&&WS.e2hOther)h+=`<div class="am-box"><p style="margin:0">${WS.e2hOther/* built with esc() already – shown as HTML (was escaped twice: "<b>…</b>" showed as text) */}</p></div>`;
    if(!res&&task!=='mc'&&task!=='hecl'){h+=`<input class="am-in ${task==='en2he'?'':'en'}" id="wAns" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${task==='en2he'?'הפירוש בעברית':'כתבי את המילה באנגלית'}" value="${esc(WS.draft||'')}">
      <div class="am-nav"><button class="btn secondary" id="wHint" ${hint>=(task==='en2he'?1:3)||(task==='en2he'&&!w.as)?'disabled':''}>💡 רמז ${hint?'נוסף':''}</button><button class="btn" id="wGo">בדיקה</button></div>
      ${IDKB('wGive')}${EXB('<b>בדיקה</b> – בודק מה כתבת (טעות הקלדה קטנה נחשבת). <b>💡 רמז</b> – כל לחיצה נותנת רמז נוסף: האסוציאציה, האות הראשונה, המשפט שלך עם חור. רמז לא מקדם שלב. <b>לא זוכרת</b> – מראה את התשובה.')}`}
    else if(res){
      if(task==='hecl'){const c=wCard(w),full=(heR&&heR.en)||(c&&c.s);if(full)h+=`<div class="am-box"><p dir="ltr" style="margin:0;text-align:left;font-family:var(--en)">${SAYB(full,'sm inl')}${esc(full)}</p></div>`}
      if(res.pend){h+=`<p class="am-fb">⏳ בודקת את התשובה…</p>`;/* a check cut off by a reload starts again */if(task==='en2he'&&!E2HLIVE[wK(w)])setTimeout(()=>e2hCheck(w,res.typed),0)}else if(task==='en2he'&&!res.self)h+=e2hDone(w,res);else
      h+=`<p class="am-fb ${res.ok?'ok':'bad'}">${res.ok?(res.near?'כמעט מושלם ✓':'נכון! ✓'):res.self?'':res.no?'התשובה נכונה, וסימנת "לא יודעת"':'עוד לא – הנה התשובה:'}</p>
        <div class="am-card">${task==='en2he'?`<p class="hint center" style="margin:0">הפירוש</p>`:`<div class="w"><button class="spk" data-amsay="${esc(w.e)}">${SPK}</button><span>${esc(w.e)}</span></div>`}<div class="m">${esc(w.h)}</div>${task==="en2he"?"":wAllMeans(w)}${res.typed?`<p class="hint center" style="margin:0">כתבת: <bdi>${esc(res.typed)}</bdi></p>`:''}${res.fb?`<p style="margin:0">${bdiEsc(res.fb)}</p>`:''}${w.as&&task!=='en2he'?`<div class="am-hint">💡 ${bdiEsc(w.as)}</div>`:''}${w.my?`<div class="ctx">${SAYB(w.my,'sm inl')}✍️ ${esc(w.my)}</div>`:''}</div>`;
      if(!res.ok)h+=wMethodBox(w);
      if(res.pend){}else if(res.self)h+=`<p class="center" style="margin:0">הפירוש שכתבת נכון?</p><div class="am-nav"><button class="btn" id="wSelfY">✓ כן, התכוונתי לזה</button><button class="btn secondary" id="wSelfN">✗ לא</button></div>`;
      else if(false)h+=`<div class="am-step-box"><h4>כתבי את המילה פעם אחת כדי לחזק</h4><input class="am-in en" id="wCopy" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(w.e)}"></div>`;
      else{if(step==='first')h+=`<div class="am-box good"><h4>מה יקרה עכשיו עם המילה?</h4><p>✓ היא נכנסה ללמידה. המסלול שלה:</p><div class="am-next"><span>בסוף הסבב · בחירה במשפט</span><span>20 דק׳ · משפט בעברית</span><span>מחר · תרגום משפט</span><span>3 ימים · משפט חדש</span><span>שבוע · הפירוש בעברית</span><span>שבועיים · תרגום משפט</span><span>חודש · משפט חדש</span><span>🏆 נלמדה</span></div><p class="hint" style="margin:0">טעות מחזירה אותה קצת אחורה, כדי שתחזור מוקדם יותר.</p></div>`;
        /* Dec 9 (her screenshot: "The ___ weakened him" – illness and infection both fit): she can say her answer fits too */
        /* Dec 9 (her request): no "my answer fits too" button – a wrong choice is checked by itself (wAltCheck) */
        if(['hecl','mc','cloze','cloze2'].includes(task))h+=`${WS.res&&WS.res.snap&&!WS.res.badS&&!WS.res.badChk?`<button class="link small-link am-badsent" id="wBadS" style="align-self:center">⚠️ המשפט לא הגיוני או לא נכון – לבדוק ולתקן</button>`:''}`;h+=`<div class="am-cta"><button class="btn" id="wOn">${WS.i+1<WS.list.length||WS.again||WS.mode==='new'?'המילה הבאה ←':'סיום'}</button></div>`}}
    /* the next words' Hebrew sentences are made ahead */
    setTimeout(()=>{for(let j=1;j<=3;j++){const nx=WS&&WS.list&&AMS.w[WS.list[WS.i+j]];if(nx)try{if(wTaskNow(nx)==='hecl')wHeRev(nx)}catch(e){}}},400);
  }
  h+='</div>';app.innerHTML=h;
  $('bk').onclick=()=>{wSave();go({screen:WS.from||'amw'})};wPrevBind();
  wBind(w,x)}
/* "תרגום לעברית" under an English sentence in a review (same button as in the dictionary): the card's own translation when it is
   the example sentence, else translated when opened (Google → MyMemory → Gemini); stays open across redraws */
const WTRO={};
/* מצב רץ in learning rounds and reviews (Nov 16, her request – like the dictionary's, same switch AUTO / dictAuto):
   a new question reads what it shows in English without giving the answer away (the sentence to translate, the word whose meaning is asked);
   after answering it reads the word and its English sentence. Each state is read once (WAUTOK), not again on redraws. */
let WAUTOK='';
function wAutoTick(){const b=$('autoBtn');if(b&&!b._w){b._w=1;b.onclick=()=>sndPick(()=>{WAUTOK='';draw()})}
  if(SNDM==='mute'||S.screen!=='amwl'||!WS||!WS.list)return;const k=WS.list[WS.i],w=AMS.w[k];if(!w)return;const R=WS.res,ans=!!(R&&!R.pend&&(R.rec||R.ok!=null||R.self));
  const e2h=!!app.querySelector('.am-card.e2h');/* "הפירוש בעברית": the word plays as soon as the question shows, also in רגיל (Dec 2, her request) */
  if(!AUTO&&!ans&&!e2h)return;/* in רגיל the word still plays once its meaning shows (after answering) */
  const key=k+'|'+WS.step+'|'+(WS.round||WS.phase||'')+'|'+(ans?'a':'q');if(key===WAUTOK)return;
  /* "הפירוש בעברית": the word already played when the question showed – not again after answering (Dec 2, her request) */
  if(e2h&&ans){WAUTOK=key;return}
  let t='';const trs=app.querySelector('.am-trs [data-amsay]'),wd=app.querySelector('.am-card .w [data-amsay]');
  if(!ans){if(e2h)t=w.e;else if(trs)t=trs.dataset.amsay;else if(wd)t=wd.dataset.amsay}
  else{const en=R.en||(WS.cur&&WS.cur.en)||'';t=AUTO&&!trs?(w.e+(en?'. '+en:'')):w.e}
  if(!t&&!ans&&app.querySelector('[data-wmc],#wAns,#trIn')){WAUTOK=key;return}
  if(!t)return;WAUTOK=key;if(!UGEST){WAUTOPEND={t,key};return}try{amSay(t)}catch(e){}}
/* iPhone plays nothing by itself on a freshly loaded page (after a refresh) until the first tap: the sound that should have played
   is kept and played on that first tap (Dec 2, her report – after a refresh the word in "הפירוש בעברית" was silent) */
let UGEST=false,WAUTOPEND=null;
['touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(UGEST)return;UGEST=true;const p=WAUTOPEND;WAUTOPEND=null;
  if(!p||p.key!==WAUTOK||S.screen!=='amwl'||SNDM==='mute')return;const tg=e.target&&e.target.closest&&e.target.closest('.spk,[data-amsay],.am-osay,.ax-osp,#autoBtn');if(tg)return;try{amSay(p.t)}catch(x){}},true));
/* the Hebrew translation that came with a sentence (Gemini's own sentence, the book's translation of an exam sentence) –
   used before any machine translation (her screenshot: "an even parking space" → Google's "חניה אחיד" instead of זוגי) */
function sentHe(w,s){if(!s)return '';const L=s.toLowerCase(),m=o=>o&&o.en&&o.en.toLowerCase()===L&&o.he?o.he:'';
  let h=m(WS&&WS.res)||m(WS&&WS.cur);if(h)return h;if(w){w=AMS.w[wK(w)]||w;h=m(w.rv)||m(w.trc);if(h)return h}
  const P=sPoolX()||[],p=P.find(o=>o.t.toLowerCase()===L);return p&&p.he||''}
/* a sentence with the word being practised: translated by Gemini with the word's meaning given, so that word is translated in the right sense; Google only as a fallback */
/* the translation shows the word in the meaning she is learning (Dec 7, her screenshot: conducted – the translation used another word) */
function heHasMean(w,he){const T=String(he||''),m=heRaw(w.h).filter(t=>t.length>=3&&!HESTOP.has(t));return !m.length||m.some(t=>T.includes(t.length>=4?t.slice(0,-1):t))}
async function trSentMean(s,w){const k='m|'+s.toLowerCase();if(TRC[k])return TRC[k];
  if(w&&GKEY()){try{const r=await Promise.race([aiRun('','',null,{prompt:`Translate this English sentence into natural, grammatically correct Israeli Hebrew. In it the word "${w.e}" means "${w.h}" – translate it with that meaning, using the Hebrew word "${String(w.h).split(/[,/;·]/)[0].trim()}" (or a form of it) wherever it sounds natural.\nSentence: «${s}»\nJSON: {"he":"..."}\n${AIHE}`,temp:.1}),new Promise(r=>setTimeout(()=>r(null),20000))]);
    const h=r&&r.j&&String(r.j.he||'').trim();if(h&&/[\u05d0-\u05ea]/.test(h)&&!/[\u0600-\u06ff\u0590-\u05cf\ufb1d-\ufb4f]/.test(h))return TRC[k]={h,src:'ai'}}catch(x){}}
  return amTrans(s)}
/* the Hebrew of a bank sentence (written with it, so it is shown as is – never replaced by a Gemini translation) */
let SBTRM=null;function sbTr(s){if(!s||!AMD||!AMD.sb)return '';if(!SBTRM){SBTRM={};for(const B of Object.values(AMD.sb)){(B.e||[]).forEach(x=>{if(x&&x[0]&&x[1])SBTRM[x[0]]=x[1]})}}return SBTRM[s]||''}
function wTrHtml(s,x,ex,w){if(!s)return '';const sbt=sbTr(s),fx=TRC[s.toLowerCase()],mx=TRC['m|'+s.toLowerCase()],sh0=sbt||sentHe(w,s),sh=sh0&&w&&GKEY()&&!sbt&&!heHasMean(w,sh0)?'':sh0,t=fx&&fx.src==='תוקן'?fx.h:x&&x.tr&&s===ex?x.tr:(sh||(mx&&mx.h)||(w?'':((fx||{}).h||''))),op=WTRO[s]!==false;/* open by default after answering (her request) – she can hide it */
  return `<div class="center"><button class="trbtn" data-wtr="${esc(s)}"${w?` data-wtrk="${esc(wK(w))}"`:''}>${op?'הסתרת התרגום':'תרגום לעברית'}</button><span class="trans" ${op?'':'hidden'}>${op?(t?esc(t):'⏳ מתרגמת…'):esc(t)}</span>${op&&t&&GKEY()?`<button class="link small-link am-trfix" data-trfix="${esc(s)}">${TRFIXP[s]?'⏳ מתקנת את התרגום…':'⚠️ יש טעות בתרגום? לתקן'}</button>`:''}</div>`}
/* "⚠️ יש טעות בתרגום" (her report: a Gemini translation with a wrong verb form): Gemini checks and corrects the translation; the fix replaces it everywhere (TRC, the word's sentence, the answered page) */
const TRFIXP={};
/* a translation that arrived after the page was drawn gets its "⚠️ יש טעות בתרגום? לתקן" too (Dec 7, her request – it was missing in review 4) */
function trFixAdd(sp,r){const b=sp.previousElementSibling,s=b&&b.dataset.wtr;if(!s||!r||!r.h||!GKEY()||sp.parentElement.querySelector('.am-trfix'))return;sp.insertAdjacentHTML('afterend',`<button class="link small-link am-trfix" data-trfix="${esc(s)}">⚠️ יש טעות בתרגום? לתקן</button>`)}
function trFix(en,shown){const c=TRC[en.toLowerCase()]&&TRC[en.toLowerCase()].src==='תוקן'?TRC[en.toLowerCase()]:(TRC['m|'+en.toLowerCase()]||TRC[en.toLowerCase()]),cd=DW.find(d=>d.s===en),old=(c&&c.h)||(WS&&WS.res&&WS.res.en===en&&WS.res.he)||(cd&&(EXTRA[cd.xid||cd.id]||{}).tr)||(WS&&WS.list&&sentHe(AMS.w[WS.list[WS.i]],en))||String(shown||'').trim();/* Nov 30 (her report: the button did nothing): the translation shown on the page is enough */if(TRFIXP[en])return;if(!old||old.startsWith('⏳'))return amToast('אין עדיין תרגום לבדוק – נסי שוב בעוד רגע');TRFIXP[en]=1;if(S.screen.startsWith('am'))amRedrawKeep();
  const pr=`English sentence: "${en}"\nA Hebrew translation of it: "${old}"\nCheck the Hebrew translation very carefully: verb forms and conjugation, gender, prepositions, word choice, natural Israeli Hebrew. Return the correct, natural Hebrew translation (fix every mistake; if it is already fully correct, return it unchanged).\nJSON: {"he":"...","changed":true or false,"why":"if changed – a very short Hebrew note on what was wrong"}\n${AIHE}`;
  aiTry({prompt:pr,temp:.1},TRWAIT).then(r=>{delete TRFIXP[en];const j=r&&r.j,h=j&&String(j.he||'').trim();
    if(h){TRC[en.toLowerCase()]={h,src:'תוקן'};if(WS&&WS.res&&WS.res.en===en)WS.res.he=h;Object.values(AMS.w).forEach(w=>{for(const f of ['rv','trc'])if(w[f]&&w[f].en===en)w[f].he=h});amSave();if(WS)wSave();amToast(j.changed===false?'התרגום נבדק – הוא נכון':'✓ התרגום תוקן')}
    else TRFAIL(r&&r.why);if(S.screen.startsWith('am'))amRedrawKeep()}).catch(()=>{delete TRFIXP[en];TRFAIL()})}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-trfix]');if(b){const t=b.parentElement&&b.parentElement.querySelector('.trans');trFix(b.dataset.trfix,t&&t.textContent)}});
function wStageDots(w){return RVI.map(i=>w.st>i?'●':w.st===i?'◉':'○').join('')}
/* is there anything to choose from (the dictionary tip or Gemini ideas, or Gemini still working on them) */
/* one association at a time: ✨ asks Gemini for a new one (not like the earlier ones), ↩ goes back to the previous one */
const WSGEN={},WSGERR={};
function wGenAssoc(w){const k=wK(w);if(WSGEN[k])return;WSGEN[k]=1;delete WSGERR[k];const seen=(w.asSeen||[]).concat(w.as?[w.as]:[]).slice(-8);if(S.screen==='amwl')amRedrawKeep();
  aiRun('','',null,{prompt:promptAssoc(w,seen),temp:1}).then(r=>{delete WSGEN[k];const j=r&&r.j;
    const id=j&&(j.ideas||[]).find(i=>i&&i.scene&&!seen.includes(i.scene));
    w=wLive(w);if(id){const txt=String(id.scene).replace(/\s*\n+\s*/g,' ').trim()+(id.link?' ('+String(id.link).replace(/\s*\n+\s*/g,' ').trim()+')':'');
      w.as=txt;w.asSeen=(w.asSeen||[]).filter(a=>a!==txt).concat(txt).slice(-10);w.t=amNow();if(j.method_tip){AMAI['as|'+k]=Object.assign(AMAI['as|'+k]||{},{method_tip:j.method_tip});amAiSave()}amSave()}
    else WSGERR[k]=r&&r.why?aiWhyText(r.why):'לא הצלחתי ליצור אסוציאציה עכשיו – אפשר לנסות שוב.';
    if(S.screen==='amwl'||S.screen==='amwd')amRedrawKeep()})}
function wHasAssoc(w,x){const ai=AMAI['as|'+wK(w)];return !!((x&&x.tip)||(ai&&ai.ideas&&ai.ideas.length)||AIP['as|'+wK(w)])}
function wIdeas(w){const k='as|'+wK(w),ai=AMAI[k];let h='';
  if(ai&&ai.ideas)h+=ai.ideas.map(i=>`<button class="am-idea${w.as===i.scene?' on':''}" data-as="${esc(i.scene)}"><small>${esc(i.sound||'')}</small>${bdiEsc(i.scene)}${i.link?`<small>${bdiEsc(i.link)}</small>`:''}</button>`).join('');
  if(ai&&ai.err)h+=`<p class="hint">${esc(ai.err)}</p>`;
  h+=AIP[k]?'<p class="hint">⏳ ממציאה אסוציאציות…</p>':(GKEY()?`<button class="btn secondary" id="wGen">✨ ${ai&&ai.ideas?'עוד 3 אסוציאציות':'3 אסוציאציות ייחודיות'}</button>`:'');
  return h}
function wBind(w,x){
  app.querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>wRoundSwitch(+b.dataset.round));
  const pv=$('wPrev');if(pv)pv.onclick=()=>{WS.view=wHistAll().length-1;wSave();draw();window.scrollTo(0,0)};
  app.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{wSave();go({screen:'ampath',pfrom:'amwl'})});
  app.querySelectorAll('[data-wtr]').forEach(b=>{const s=b.dataset.wtr,sp=b.nextElementSibling;if(WTRO[s]!==false&&sp&&/מתרגמת/.test(sp.textContent))trSentMean(s,AMS.w[b.dataset.wtrk]).then(r=>{if(sp.isConnected){sp.textContent=r&&r.h?r.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,r)}})});
  app.querySelectorAll('[data-wtr]').forEach(b=>b.onclick=()=>{const s=b.dataset.wtr;WTRO[s]=WTRO[s]===false;const sp=b.nextElementSibling;b.textContent=WTRO[s]?'הסתרת התרגום':'תרגום לעברית';if(sp)sp.hidden=!WTRO[s];
    if(WTRO[s]&&sp&&!sp.textContent.trim()){sp.textContent='⏳ מתרגמת…';trSentMean(s,AMS.w[b.dataset.wtrk]).then(r=>{if(sp.isConnected){sp.textContent=r&&r.h?r.h:'לא הצלחתי לתרגם עכשיו';trFixAdd(sp,r)}else if(S.screen==='amwl')amRedrawKeep()})}});
  const g1=$('wGen1');if(g1)g1.onclick=()=>wGenAssoc(w);
  const pa=$('wPrevAs');if(pa)pa.onclick=()=>{const L=(w.asSeen||[]).filter(a=>a!==w.as);if(L.length){w.as=L[L.length-1];w.asSeen=(w.asSeen||[]).filter(a=>a!==w.as).concat(w.as);w.t=amNow();amSave();amRedrawKeep()}};
  if(WS&&WS.step==='meet'&&!w.as&&x&&x.tip){w.as=x.tip;w.asSeen=[x.tip];amSave()}
  if(WS&&WS.step==='meet'&&!w.as&&GKEY()&&!WSGEN[wK(w)]&&!WSGERR[wK(w)])wGenAssoc(w);
  if(false){const k='as|'+wK(w);if(!AMAI[k]&&!AIP[k]){const p=aiCached(k,promptAssoc(w,[]),1);setTimeout(()=>{if(S.screen==='amwl')amRedrawKeep()},30);p.then(()=>{if(S.screen==='amwl')amRedrawKeep()})}}
  app.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>{w.as=b.dataset.as;w.t=amNow();amSave();amRedrawKeep()});
  const ta=$('wAs');if(ta)ta.oninput=()=>{w.as=ta.value.trim();w.t=amNow();clearTimeout(ta._t);ta._t=setTimeout(amSave,500);$('wNext').disabled=!w.as;app.querySelectorAll('.am-idea.on').forEach(e=>e.classList.remove('on'))};
  const gn=$('wGen');if(gn)gn.onclick=()=>{const k='as|'+wK(w),old=((AMAI[k]||{}).ideas||[]).map(i=>i.scene).concat(AMAI[k]&&AMAI[k].seen||[]).slice(-9);const seen=old;delete AMAI[k];
    const p=aiCached(k,promptAssoc(w,old),1);amRedrawKeep();p.then(r=>{if(r&&!r.err){r.seen=seen;amAiSave()}if(S.screen==='amwl')amRedrawKeep()})};
  const kw=$('wKnow');if(kw)kw.onclick=()=>{wLog(w,'known',1,0);wMaster(w);w.t=amNow();const nq=wQueue(1)[0];
    if(WS.jr)jrCount(WS.jr);
    if(nq){if(nq.fresh)wAdd(nq.e,nq.h,nq.c,nq.src,nq.k);const k=wK(nq);if(!WS.list.includes(k))WS.list.push(k);const xb=WS.jr&&jrBlock(WS.jr);if(xb&&Array.isArray(xb.ws)&&!xb.ws.includes(k))xb.ws.push(k)}
    amSave();WS.i++;WS.step=WS.perWord?'tr':'meet';WS.res=null;WS.draft='';wSave();if(WS.perWord&&WS.i>=WS.list.length){WS.i--;wNextWord();return}draw();window.scrollTo(0,0)};
  const nx=$('wNext');if(nx)nx.onclick=()=>{if(WS.assocOnly){w.t=amNow();amSave();WS=null;wSave();go({screen:'amwd'});return}if(!w.log||!w.log.length){wLog(w,'learn',1,0);amSave()}WS.step='first';WS.hint=0;WS.res=null;wSave();draw();window.scrollTo(0,0)};
  const my=$('wMy');if(my){my.oninput=()=>{WS.draft=my.value;WS.chk=null;wSave()};if(!WS.draft)setTimeout(()=>{try{my.focus({preventScroll:true})}catch(e){}},50)}
  const ck=$('wChk');if(ck)ck.onclick=async()=>{const t=(WS.draft||'').trim();if(!t)return;if(!GKEY()){WS.chk={err:'צריך מפתח ג׳מיני כדי לבדוק. אפשר לשמור גם בלי בדיקה.'};return draw()}
    WS.busy=true;draw();const r=await aiRun('','',null,{prompt:promptSent(w,t),temp:.2});WS.busy=false;WS.chk=r&&r.j?r.j:{err:aiWhyText(r&&r.why)};wSave();if(S.screen==='amwl')amRedrawKeep()};
  const sv=$('wSaveS');if(sv)sv.onclick=()=>{let t=(WS.draft||'').trim();const c=WS.chk;if(c&&!c.ok&&c.corrected)t=c.corrected;if(!t){my&&my.focus();return}
    w.my=t;w.mys=(w.mys||[]).filter(x=>x!==t).concat(t).slice(-6);w.t=amNow();WS.draft='';WS.chk=null;
    if(WS.sentOnly){amSave();WS=null;wSave();go({screen:'amwd'});return}
    if(WS.step==='write'){WS.step='first';WS.hint=0;WS.res=null;amSave();wSave();draw();window.scrollTo(0,0)}
    else{wGrade(w,true,0);wNextWord()}};
  const ans=$('wAns');if(ans){ans.oninput=()=>{WS.draft=ans.value;clearTimeout(ans._t);ans._t=setTimeout(wSave,400)};setTimeout(()=>{try{ans.focus({preventScroll:true})}catch(e){}},50);ans.onkeydown=e=>{if(e.key==='Enter')$('wGo').click()}}
  const e2s=$('e2hSent');if(e2s)e2s.onclick=()=>{WS.e2hS=wK(w)+'|'+WS.i;amRedrawKeep();const c=app.querySelector('.e2h .sentence [data-amsay]');if(c&&AUTO)amSay(c.dataset.amsay)};
  const hb=$('wHint');if(hb)hb.onclick=()=>{WS.hint=(WS.hint||0)+1;wSave();amRedrawKeep()};
  const task=wTaskNow(w);
  const gb=$('wGo');if(gb)gb.onclick=()=>{const v=(ans.value||'').trim();if(!v)return;clearTimeout(ans._t);WS.draft='';
    if(task==='en2he'){WS.e2hOther='';if(heMatch(v,w.h))WS.res={ok:true,typed:v};
      else{const oth=wOtherMeanings(w);if(oth.some(m=>heMatch(v,m))){WS.e2hOther=`<b>${esc(v)}</b> הוא פירוש נכון של <bdi>${esc(w.e)}</bdi> – אבל כאן מתרגלים פירוש אחר שלה. נסי שוב.`;ans.value='';wSave();return amRedrawKeep()}
        if(GKEY()){WS.res={pend:true,typed:v};wSave();draw();e2hCheck(w,v);return}WS.res={self:true,typed:v}}}
    else{const a=v.toLowerCase().replace(/[^a-z' \-]/g,''),e=w.e.toLowerCase(),dd=lev(a,e);const ok=a===e||dd<=(e.length>=6?1:0);WS.res={ok,near:ok&&a!==e,typed:v}}
    if(!WS.res.self)wAfter(w,WS.res.ok);wSave();draw()};
  const gv=$('wGive');if(gv)gv.onclick=()=>{WS.res={ok:false,idk:1};/* Dec 8 (her request): "לא יודעת" only shows the answer – the same sentence and options stay */
    if(app.querySelector('[data-wmc]')){const R=WS.res,isHe=!!app.querySelector('[data-task="hecl"]');R.opts=[...app.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc);
      if(isHe){const hr=wHeRev(w);R.task='hecl';if(hr){R.he=hr.he;R.en=hr.en||'';R.src=hr.src;R.lab=hr.lab}}
      else{const tEl=app.querySelector('[data-task]'),rv=wRevNow(w)&&(WS.cur&&WS.cur.k===wK(w)?WS.cur:wLive(w).rv),sh=WS.shown&&WS.shown.k===wK(w)?WS.shown:null;R.task=tEl&&tEl.dataset.task||'mc';if(rv)Object.assign(R,{en:rv.en,src:rv.src,lab:rv.lab});else if(sh&&sh.en)R.en=sh.en}}
    wAfter(w,false);wSave();draw()};
  app.querySelectorAll('[data-wmc]').forEach(b=>b.onclick=ev=>{if(ev.target.closest('[data-amsay]'))return;if(WS.res){/* after answering, an option opens its meaning (Nov 30, her request) */const R=WS.res;amPop(b.dataset.wmc,'','',R.en||'');return}const v=b.dataset.wmc,ok=v===w.e,isHe=!!app.querySelector('[data-task="hecl"]'),hr=isHe?wHeRev(w):null,rv=!isHe&&wRevNow(w)&&(WS.cur&&WS.cur.k===wK(w)?WS.cur:wLive(w).rv);WS.res={ok,typed:v,opts:[...app.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc)};if(isHe){WS.res.task='hecl';if(hr){WS.res.he=hr.he;WS.res.en=hr.en||'';WS.res.src=hr.src;WS.res.lab=hr.lab}}else{/* Dec 3 (her report: an English sentence turned into a Hebrew one after answering): the answered page keeps the task that was on screen – wAfter used to work it out again after the sentence was used up */const tEl=app.querySelector('[data-task]');WS.res.task=tEl&&tEl.dataset.task||'mc';const sh=WS.shown&&WS.shown.k===wK(w)?WS.shown:null;if(rv)Object.assign(WS.res,{en:rv.en,src:rv.src,lab:rv.lab});else if(sh&&sh.en)WS.res.en=sh.en}wAfter(w,ok);if(!ok)wAltCheck(w,v);wSave();draw()});
  const sy=$('wSelfY');if(sy)sy.onclick=()=>{WS.res={ok:true,typed:WS.res.typed};wAfter(w,true);wSave();draw()};
  const sn=$('wSelfN');if(sn)sn.onclick=()=>{WS.res={ok:false,typed:WS.res.typed};wAfter(w,false);wSave();draw()};
  const cp=$('wCopy');if(cp){setTimeout(()=>{try{cp.focus({preventScroll:true})}catch(e){}},50);cp.oninput=()=>{if(cp.value.trim().toLowerCase()===w.e.toLowerCase()){WS.res.copied=true;wSave();draw()}}}
  /* Nov 30 (her report: after answering it jumped to the next word): a second tap on the same spot right after answering (the bar appears under her finger) is ignored */
  const ar=$('wAltRe');if(ar)ar.onclick=()=>{if(WS.res&&WS.res.altR){const v=WS.res.altR.v0||WS.res.altR.v;delete WS.res.altR;WS.res.altP=1;amRedrawKeep();wAltCheck(w,v)}};
  const on=$('wOn');if(on){if(!WS.res||!WS.res.at)WS.res&&(WS.res.at=Date.now());on.onclick=()=>{if(WS.res&&WS.res.at&&Date.now()-WS.res.at<600)return;wNextWord()}}wBadBind()}
/* "the sentence is wrong" (Nov 25, her request): the sentence never comes back (it goes to w.used and a list of rejected sentences that Gemini is told to avoid); a wrong answer is undone – the word goes back to the state before this question and comes again at the end of the round with another sentence, not graded */
/* "⚠️ המשפט לא הגיוני": Gemini checks the sentence on screen and fixes it (her request – fix, not replace); a fixed sentence undoes the answer and asks the same question again with it */
const BADP={};
/* Dec 9 (her request – instead of the "my answer fits too" button): a wrong choice is checked by Gemini – if the sentence with her option is correct
   and sensible too, it isn't counted as a mistake: the answer is undone, the option is banned for the word and the same sentence comes again with
   other options (only while she is still on that answered page) */
async function wAltCheck(w,v0){if(!GKEY()||!WS||!WS.res)return;const k=wK(w),R=WS.res,v=wOptLab(w,R.en||'')(v0);if(R.task!=='mc'&&R.task!=='hecl')return;const isHe=R.task==='hecl',sent=isHe?(R.he||''):blankOut(R.en||'',w.e);if(!sent)return;
  R.altP=1;const pr=isHe?`A Hebrew-speaking student saw this Hebrew sentence with a gap: «${sent}»${R.en?` (English original: «${R.en}»)`:''}. The intended answer was "${w.e}" (${w.h}); she chose "${v}". She sees only the Hebrew, so her answer fits when EITHER (a) "${v}" in the gap of the English original gives a grammatical, natural sentence (e.g. «The doctor must ___ the surgery»: perform and conduct both work), OR (b) its Hebrew translation in the Hebrew gap gives a grammatical, sensible sentence. Is it an answer a teacher would have to accept? A clearly odd or illogical sentence is false.\nJSON: {"fits":true or false,"why":"one or two short sentences in simple Hebrew: what her word means and why it does or doesn't fit this sentence"}\n${AIHE}`
    :`English sentence with a gap: «${sent}». The intended answer was "${w.e}"; a student chose "${v}". Put "${v}" into the gap and read the whole sentence. Is it a grammatical, natural and sensible sentence that a native speaker could really say – an answer a teacher would have to accept (even if the meaning differs a little)? Be fair but not lenient: an unnatural collocation or an illogical sentence is false.\nJSON: {"fits":true or false,"why":"one or two short sentences in simple Hebrew: what her word means and why it does or doesn't fit this sentence"}\n${AIHE}`;
  let r=null;try{r=await Promise.race([aiRun('','',null,{prompt:pr,temp:.1}),new Promise(z=>setTimeout(()=>z(null),15000))])}catch(e){}
  if(!WS||WS.res!==R||WS.list[WS.i]!==k){if(R)R.altP=0;return}R.altP=0;
  if(r&&r.j&&r.j.fits===true){wAlsoRight(R,v0,String(r.j.why||''));return}
  /* Dec 16 (her report: "לנסות שוב" seemed to do nothing – the check failed again at once): a failed check retries by itself twice (4 s apart, "⏳" stays on), and the error says which try it was */
  if(!(r&&r.j&&r.j.fits===false)){R.altN=(R.altN||0)+1;if(R.altN%3){R.altP=1;wSave();setTimeout(()=>{if(WS&&WS.res===R&&WS.list[WS.i]===k)wAltCheck(w,v0)},4000);return}}
  R.altR=r&&r.j&&r.j.fits===false?{v,v0,why:String(r.j.why||'')}:{v,v0,err:aiWhyText(r&&r.why||'timeout')+` (ניסיתי ${R.altN} פעמים, ${new Date().toTimeString().slice(0,5)})`};wSave();if(S.screen==='amwl')amRedrawKeep()}
/* Dec 16 (her request – "don't count it as a mistake"): an answer that fits the sentence too is graded as right on the same page (no new question) */
function wAlsoRight(R,v,why){const sn=R&&R.snap,k=WS.list[WS.i];if(!sn||R.ok)return;let old=null;try{old=JSON.parse(sn.w)}catch(e){}if(!old)return;
  AMS.w[k]=old;WS.again=sn.again.slice();WS.list.length=sn.n;if(sn.re)WS.re=sn.re.slice();WS.ok=sn.ok;WS.bad=sn.bad;WS.qok=sn.qok||0;WS.qbad=sn.qbad||0;
  WS.optBan=WS.optBan||{};WS.optBan[k]=[...new Set((WS.optBan[k]||[]).concat(String(v).toLowerCase()))];
  const keep={typed:v,opts:R.opts,task:R.task,he:R.he,en:R.en,src:R.src,lab:R.lab,at:Date.now()};WS.res=Object.assign({ok:true},keep);old.t=amNow();wAfter(old,true);Object.assign(WS.res,{also:v,alsoWhy:why});
  wSave();amSave();if(S.screen==='amwl')amRedrawKeep()}
/* Dec 23 (her request): "לא יודעת" also after a right answer (a guess, or she isn't sure) – the answer is graded again as a miss: in a review the word stays
   in the same review and comes tomorrow, in a learning round it comes again at the end of the round; "ביטול" grades it as right again. No fit check, her answer stays on screen */
function wRemark(ok){const R=WS&&WS.res,sn=R&&R.snap,k=WS&&WS.list[WS.i];if(!sn||!!R.ok===ok)return;let old=null;try{old=JSON.parse(sn.w)}catch(e){}if(!old)return;
  AMS.w[k]=old;WS.again=sn.again.slice();WS.list.length=sn.n;if(sn.re)WS.re=sn.re.slice();WS.ok=sn.ok;WS.bad=sn.bad;WS.qok=sn.qok||0;WS.qbad=sn.qbad||0;
  /* a ✓ that the right answer put in the dictionary (end of the learning rounds) goes back to what it was */
  if(!ok&&sn.kw&&sn.kw[1]!=='y'&&(KNOW[sn.kw[0]]||[])[0]==='y')setKnow(sn.kw[0],sn.kw[1]);
  const N=Object.assign({},R,{ok,no:ok?0:1});delete N.snap;delete N.counted;delete N.st0;WS.res=N;old.t=amNow();
  if(WS.mode==='new'&&WS.step==='tr'){WS.step='first';wAfter(old,ok);WS.step='tr';if(ok)old.lr=Math.max(old.lr!=null?old.lr:1,2);else wRequeue(old)}else wAfter(old,ok);
  wSave();amSave();if(S.screen==='amwl')amRedrawKeep()}
function wNoBox(){const R=WS&&WS.res;if(!R||WS.view!=null||!R.snap||!$('wOn')||R.badS||!(R.ok||R.no))return;const cta=$('wOn').closest('.am-cta');if(!cta)return;
  cta.insertAdjacentHTML('beforebegin',R.no?`<div class="am-altn am-nonote">✗ סימנת "לא יודעת" – המילה תחזור ${WS.mode==='rev'&&!WS.perWord?'מחר':'שוב בסוף הסבב'}. <button class="link small-link" id="wNoU">ביטול</button></div>`:`<button class="btn secondary am-idk" id="wNoK">לא יודעת</button>`);
  const b=$('wNoK')||$('wNoU'),t0=R.at||Date.now();b.onclick=()=>{if(Date.now()-t0<600)return;wRemark(b.id==='wNoU')}}
function wAlsoFits(auto){const R0=WS&&WS.res,sn=R0&&R0.snap,k=WS.list[WS.i];if(!R0||!sn||R0.ok||!R0.typed)return;
  let old=null;try{old=JSON.parse(sn.w)}catch(e){}if(!old)return;AMS.w[k]=old;WS.again=sn.again.slice();WS.list.length=sn.n;if(sn.re)WS.re=sn.re.slice();WS.ok=sn.ok;WS.bad=sn.bad;WS.qok=sn.qok||0;WS.qbad=sn.qbad||0;
  WS.optBan=WS.optBan||{};WS.optBan[k]=[...new Set((WS.optBan[k]||[]).concat(String(R0.typed).toLowerCase()))];if(WS.opts)delete WS.opts[k];
  WS.res=null;WS.hint=0;old.t=amNow();wSave();amSave();amToast(auto?'✓ גם התשובה שבחרת מתאימה למשפט – זה לא נספר כטעות. אותה שאלה עם תשובות אחרות':'✓ צדקת – זה לא נספר כטעות. אותה שאלה עם תשובות אחרות, שרק אחת מהן מתאימה');draw();window.scrollTo(0,0)}
function wBadSent(){const R0=WS&&WS.res,sn=R0&&R0.snap;const k=WS.list[WS.i];let w=AMS.w[k];if(!w||BADP[k])return;if(R0&&!sn)return;
  const sh=WS.shown&&WS.shown.k===k?WS.shown:{},R=R0||{en:sh.en,he:sh.he,task:sh.task},task=(R.task==='gs'?'tr':R.task)||'mc',cur=WS.cur||{},en=R.en||cur.en||(w.trc&&w.trc.en)||'',heGap=task==='hecl'?(R.he||''):'';
  if(!en&&!heGap)return amToast('לא מצאתי את המשפט לבדיקה');
  if(!GKEY())return amToast('בדיקת המשפט צריכה את הבדיקה החכמה (Gemini)');
  BADP[k]=1;const bs=$('wBadS');if(bs){bs.disabled=true;bs.textContent='⏳ בודקת ומתקנת את המשפט…'}
  const isHe=task==='hecl';
  const prompt=`A Hebrew-speaking student practises the English word "${w.e}" in this meaning: "${w.h}" (Hebrew).${wSense(w)} She says this ${isHe?'Hebrew sentence (the gap ___ stands for the word)':'English sentence'} is not logical or not correct:
${isHe?`Hebrew: «${heGap}»\nIts English original: «${en}»`:`«${en}»`}
Check it strictly: natural and realistic, logical, grammatically correct, and the word used in exactly this meaning (not another meaning, not inside a fixed expression with another meaning)${isHe?', and the Hebrew is correct, natural Hebrew whose gap is exactly the Hebrew for this meaning':''}.
If it is fine, say so. If not, FIX it with as few changes as possible – keep the same situation and keep the word "${w.e}" (a form of it is fine) in exactly this meaning.
JSON: {"ok":true or false,"problem":"what was wrong, one short Hebrew sentence (empty when ok)","en":"the fixed English sentence","he":"its natural Hebrew translation; wrap the Hebrew word(s) for \\"${w.e}\\" in [[...]] exactly once"}${isHe?`\nThe brackets hold ONLY the translation of the word – never a pronoun or noun joined to it (when the meaning is a prefix letter like מ- / ש-, bracket just that letter before a separate noun, e.g. הבית שלי גדול [[מ]]הבית שלך; never ממני / לך). If the gap hides more than the word (e.g. "אחי מבוגר ___." hides "than me"), the sentence is NOT fine – rewrite it.`:''}
${AIHE}`;
  const fail=m=>{delete BADP[k];amToast(m);if(S.screen==='amwl')amRedrawKeep()};
  /* Nov 30 (her screenshot: the "fix" said a word didn't fit and kept it): a fix is accepted only after the same strict check as new sentences (meaning, the gap, sentVerify); otherwise Gemini is asked again with the rejected fixes (3 tries) */
  const getFix=async()=>{const rej=[];for(let a=0;a<3;a++){
      const r=await Promise.race([aiRun('','',null,{prompt:prompt+(rej.length?`\nThese fixes were REJECTED (still unnatural, wrong, or not this meaning) – write a clearly different, fully natural fix: ${rej.map(x=>'«'+x+'»').join(' ')}`:''),temp:a?.6:.2}),new Promise(r=>setTimeout(()=>r(null),25000))]);
      const j=r&&r.j;if(!j)return a?{fail:1}:{why:(r&&r.why)||'timeout'};if(j.ok===true||j.ok==='true')return a?{fail:1}:j;
      const fen=String(j.en||'').trim(),fhe=String(j.he||'').trim(),m=/\[\[([^\]]+)\]\]/.exec(fhe),plain=fhe.replace(/\[\[|\]\]/g,'');
      if(fen&&fhe&&m&&wHas(fen,w)&&(!isHe||(heGapOk(w,fhe.replace(m[0],'_____'))&&hePrefOk(w,m[1])&&fhe.replace(m[0],'_____').replace(/\s+/g,' ').trim()!==String(heGap).replace(/\s+/g,' ').trim()))&&senseOk(w,plain,m[1])&&await sentVerify(w,fen,plain))return j;
      rej.push(isHe?fhe:fen)}return {fail:1}};
  /* Dec 20 (her screenshot "הבדיקה לא ענתה עכשיו" – why?): when Gemini doesn't answer, the check tries again by itself (up to 3 times, waiting for a free model after a per-minute limit) and then says the reason */
  const getFixR=async()=>{let j=null;for(let t=0;t<3;t++){j=await getFix();if(!j||!j.why||j.why==='quota'||j.why==='key')return j;
      const wt=j.why==='rate'?Math.min(30e3,Math.max(4e3,(typeof gqFreeIn==='function'?gqFreeIn():0)+1e3)):3e3;const b=$('wBadS');if(b)b.textContent=`⏳ ג׳מיני עמוס – בודקת שוב לבד (ניסיון ${t+2} מתוך 3)…`;await new Promise(z=>setTimeout(z,wt))}return j};
  getFixR().then(j=>{
    if(!j||j.why)return fail('בדיקת המשפט לא הצליחה: '+aiWhyText(j&&j.why||'timeout'));if(j.fail)return fail('לא הצלחתי לתקן את המשפט כמו שצריך – נסי שוב');
    if(j.ok===true||j.ok==='true'){delete BADP[k];if(R0)R0.badChk='ok';else WS.badOk=k+'|'+(sh.he||sh.en);wSave();amToast('המשפט נבדק – הוא תקין ✓');if(S.screen==='amwl')amRedrawKeep();return}
    const fen=String(j.en||'').trim(),fhe=String(j.he||'').trim(),m=/\[\[([^\]]+)\]\]/.exec(fhe);
    if(!fen||!wHas(fen,w)||!fhe||!m||MOJI.test(fhe)||MOJI.test(fen))return fail('לא הצלחתי לתקן את המשפט – נסי שוב');
    if(!(WS&&WS.list[WS.i]===k&&WS.res===R0))return delete BADP[k];
    let old=null;try{old=sn&&JSON.parse(sn.w)}catch(e){}
    if(old){AMS.w[k]=old;w=old;WS.again=sn.again.slice();WS.list.length=sn.n;if(sn.re)WS.re=sn.re.slice();WS.ok=sn.ok;WS.bad=sn.bad;WS.qok=sn.qok||0;WS.qbad=sn.qbad||0}
    /* Nov 30 (her report): the same question again – the options stay as they were */
    if(R0&&R0.gopts&&R0.gopts.length){WS.gopts=WS.gopts||{};WS.gopts[k]=R0.gopts.slice()}
    if(R0&&R0.opts&&R0.opts.length){WS.opts=WS.opts||{};WS.opts[k]=R0.opts.slice()}
    const olds=[...new Set([en,cur.en].filter(Boolean))];w.used=(w.used||[]).filter(x=>!olds.includes(x)).concat(olds).slice(-30);w.bads=(w.bads||[]).concat(olds).slice(-12);
    if(isHe){const hs=wHeSent(w);if(hs)w.used=w.used.concat('he:'+hs).slice(-30);if(heGap)w.used=w.used.concat('he:'+heGap).slice(-30);
      w.rvh={he:fhe.replace(m[0],'_____').trim(),en:fen,src:'ai',lab:'',g:1}}
    const plain=fhe.replace(/\[\[|\]\]/g,'');
    WS.res=null;WS.cur=null;WS.sd=null;WS.hint=0;WS.nwOpen=0;WS.draft='';
    if(!isHe){const sm=wSM(w);if(task==='tr'&&!(WS.mode==='rev'))w.trc={en:fen,he:plain,src:'ai'};
      if(sm){WS.cur={k,st:sm.tag,en:fen,he:plain,src:'ai',lab:''};w.rv={st:sm.tag,en:fen,he:plain,src:'ai',lab:''}}
      else w.trc={en:fen,he:plain,src:'ai'}}
    TRC['m|'+fen]={h:plain,src:'תוקן'};
    w.t=amNow();delete BADP[k];wSave();amSave();amToast('✓ המשפט תוקן'+(R0?' – עני שוב על אותה שאלה':''));draw();window.scrollTo(0,0)},()=>fail('הבדיקה לא ענתה עכשיו – נסי שוב'))}
/* the "not logical" link sits right under the sentence, not at the end of the page (her request) */
/* Dec 8 (her request): a sentence that already came before says so. Worked out the first time it shows (before answering moves it to w.used)
   and kept in the session (WS.seenB), so the answered page still says it. */
function wSeenPrev(w,sh){const U=(w.used||[]).map(String),E=new Set([...U.filter(x=>!x.startsWith('he:')),...(w.trs||[]).map(t=>t&&t.en).filter(Boolean)]);
  if(sh.he){if(U.includes('he:'+sh.he))return 'he';if(sh.en&&E.has(sh.en))return 'en';return ''}return sh.en&&E.has(sh.en)?'en':''}
function wSeenNote(){const k=WS&&WS.list&&WS.list[WS.i],sh=WS&&WS.shown;if(!sh||sh.k!==k||S.screen!=='amwl'||WS.view!=null)return;const w=AMS.w[k];if(!w)return;
  const key=k+'|'+(sh.he||sh.en);WS.seenB=WS.seenB||{};if(!(key in WS.seenB)){if(WS.res)return;WS.seenB[key]=wSeenPrev(w,sh);const ks=Object.keys(WS.seenB);if(ks.length>80)delete WS.seenB[ks[0]];wSave()}
  const v=WS.seenB[key];if(!v||app.querySelector('.am-seenb'))return;const c=app.querySelector('.screen .am-card');if(!c)return;
  const d=document.createElement('p');d.className='hint am-seenb';d.style.margin='0';const wh=WS&&WS.mode==='rev'?'בחזרה קודמת':'קודם';d.textContent=v==='he'?'🔁 המשפט הזה כבר היה אצלך '+wh:(sh.he?'🔁 המשפט הזה כבר היה אצלך קודם – באנגלית':'🔁 המשפט הזה כבר היה אצלך '+wh);c.appendChild(d)}
function wBadBind(){try{wSeenNote()}catch(e){}const al=$('wAlso');if(al)al.onclick=wAlsoFits;let bs=$('wBadS');const k=WS&&WS.list&&WS.list[WS.i],sh=WS&&WS.shown;
  if(!bs&&WS&&!WS.res&&sh&&sh.k===k&&!(WS.badOk&&WS.badOk===k+'|'+(sh.he||sh.en))&&S.screen==='amwl'&&WS.view==null){bs=document.createElement('button');bs.className='link small-link am-badsent';bs.id='wBadS';bs.textContent=BADP[k]?'⏳ בודקת ומתקנת את המשפט…':'⚠️ המשפט לא הגיוני או לא נכון – לבדוק ולתקן';if(BADP[k])bs.disabled=true;app.appendChild(bs)}
  if(!bs)return;/* only one link, right under the sentence (Dec 7, her request – it also showed at the bottom) */app.querySelectorAll('.am-badsent').forEach(x=>{if(x!==bs&&!x.closest('.am-histsnap'))x.remove()});bs.onclick=wBadSent;const c=app.querySelector('.screen .am-card');if(c){c.appendChild(bs);bs.style.display='block';bs.style.margin='10px auto 0'}}
function wTrBind(w){setTimeout(wBadBind,0);
  /* Dec 3 (her request): "💡 רמז" like the other steps – the association (or the dictionary tip) with the meaning cut out, shown above the buttons */
  const thb=$('trHint');if(thb)thb.onclick=()=>{WS.hint=1;wSave();amRedrawKeep()};
  const tw=$('trW');if(tw)tw.onclick=()=>{if(!WS.res)return amToast('את הפירוש של המילה תראי '+(wGuessOn(w)?'אחרי שתכתבי תשובה':'אחרי שתכתבי את התרגום')+' – אפשר ללחוץ על "💡 רמז"');WS.nwOpen=1;wSave();amRedrawKeep();meanSay(w.e)};
  const ti=$('trIn');if(ti){ti.oninput=()=>{WS.draft=ti.value;wSave()};if(!WS.draft&&!WS.busy)setTimeout(()=>{try{ti.focus({preventScroll:true})}catch(e){}},50)}
  const sk=$('trSkip');if(sk)sk.onclick=()=>{delete TRERR[wK(w)];if(WS.mode==='rev'){delete RVERR[wK(w)];WS.res={typed:'',rec:1};wNextWord();return}delete RVERR[wK(w)];WS.res={typed:''};wTrDone(w,true);wNextWord()};
  /* the right translation shows at once; Gemini's feedback comes in when ready (she can also mark it herself meanwhile) */
  const ck=$('trChk');if(ck)ck.onclick=()=>{const v0=(WS.draft||'').trim(),t=wRevNow(w)?(WS.cur&&WS.cur.k===wK(w)?WS.cur:wLive(w).rv):w.trc;if(!v0||!t){ti&&ti.focus();return}
    trConfirm(v0,t.en,v=>{WS.draft=v;
    const key=wK(w);WS.draft='';WS.res={typed:v,en:t.en,he:t.he,src:t.src,lab:t.lab,task:'tr',pend:GKEY()?1:0};if(GKEY())TRLIVE[key]=1;if(!GKEY())WS.res.err='אין בדיקה חכמה – השווי לתרגום הנכון וסמני בעצמך.';
    /* Dec 24: her translation holds a word of this meaning → right at once; Gemini's notes on the rest of the sentence come in when ready */
    if(GKEY()){const j={ok:false,feedback:''};trMeanFix(j,w,v);if(j.ok){WS.res.ai={ok:true,word_ok:true,feedback:j.feedback.trim(),loc:1};wTrDone(w,true)}}
    wSave();draw();window.scrollTo(0,0);if(!GKEY())return;trCheck(w,v,t,key)})};
  const gi=$('gsIn'),gg=$('gsGo');if(gi){gi.oninput=()=>{WS.draft=gi.value;clearTimeout(gi._t);gi._t=setTimeout(wSave,400)};gi.onkeydown=e=>{if(e.key==='Enter')gg.click()};setTimeout(()=>{try{gi.focus({preventScroll:true})}catch(e){}},50);gg.onclick=()=>{const v=gi.value.trim();if(v)wGuessDone(w,v);else gi.focus()}}
  {const y=$('gsY'),n=$('gsN');if(y)y.onclick=()=>wGuessGrade(w,true);if(n)n.onclick=()=>wGuessGrade(w,false)}
  const gt=$('gsTr');if(gt)gt.onclick=()=>{WS.trw=wK(w);WS.hint=0;wSave();draw();window.scrollTo(0,0)};
  const tk=$('trIdk');if(tk)tk.onclick=()=>{if(wGuessOn(w))return wGuessDone(w,'');const t=wRevNow(w)?(WS.cur&&WS.cur.k===wK(w)?WS.cur:wLive(w).rv):w.trc;if(!t)return;WS.draft='';
    WS.res={typed:'',idk:1,en:t.en,he:t.he,src:t.src,lab:t.lab,task:'tr',ai:{ok:false,feedback:''}};wTrDone(w,false);wSave();draw();window.scrollTo(0,0);if(!t.he)trFillHe(w,wK(w),t.en)};
  const hr=$('trHeRe');if(hr)hr.onclick=()=>{const R=WS.res;if(R){R.heErr=0;amRedrawKeep();trFillHe(w,wK(w),R.en)}};
  const rt=$('trRetry');if(rt)rt.onclick=()=>{const R=WS.res;if(!R||R.rec)return;const key=wK(w);R.err='';R.tries=0;R.pend=1;TRLIVE[key]=1;wSave();amRedrawKeep();trCheck(w,R.typed,{en:R.en,he:R.he},key)};
  const lt=$('trLater');if(lt)lt.onclick=()=>{if(WS.mode==='new'){wTrDone(w,true);wSave();amRedrawKeep();return}WS.res.rec=1;WS.res.skip=1;wNextWord()};
  const y=$('trY');if(y)y.onclick=()=>{wTrDone(w,true);wSave();amRedrawKeep()};
  const n=$('trN');if(n)n.onclick=()=>{wTrDone(w,false);wSave();amRedrawKeep()};
  if(WS.res&&!w.as){const c=wCard(w),t=c&&(EXTRA[c.xid||c.id]||{}).tip;if(t){w.as=t;w.asSeen=[t];amSave()}else if(GKEY()&&!WSGEN[wK(w)]&&!WSGERR[wK(w)])wGenAssoc(w)}}
/* Gemini checks the translation (tries twice before giving up) */
/* the other meanings of the same English word (every other card of it) */
/* "הפירוש בעברית" after answering – laid out like the dictionary quiz's answered page (her request, screenshot):
   what she wrote, the right meaning as a green option, נכון! / לא נכון, Gemini's note, then the full tip + notes (xfull) */
function e2hDone(w,res){const c=wCard(w);
  return `<p class="mine"><span>מה שכתבת:</span> ${res.typed?esc(res.typed):'<span>(לא נכתב)</span>'}</p>
    <div class="opt ${res.ok||res.no?'right':'missed'}" style="cursor:default">✓ ${esc(w.h)}${res.ok||res.no?'':'<span class="rtag">התשובה הנכונה</span>'}</div>
    <p class="fb ${res.ok?'ok':'bad'}" role="status">${res.ok?'נכון!':res.no?'התשובה נכונה, וסימנת "לא יודעת"':'לא נכון'}</p>
    ${res.fb?`<p class="hint center" style="margin:0">${bdiEsc(res.fb)}</p>`:''}
    ${c?xfull(c):''}`}
/* the word's other meanings, as in the dictionary quiz (her request: in every step, so she knows which meaning is meant) */
function othersBox(w,ask){const om=wOtherMeanings(w);return om.length?`<div class="others">פירושים אחרים של המילה:${numList(om)}${ask?'מה הפירוש הנוסף?':''}</div>`:''}
function wOtherMeanings(w){const c=wCard(w);const L=(DIX[String(w.e).toLowerCase()]||[]).filter(x=>!c||x.id!==c.id).map(x=>x.h[0]);if(c&&c.others)L.push(...c.others);return [...new Set(L)].filter(m=>m&&m!==w.h)}
function promptE2H(w,v,oth){return `A Hebrew-speaking learner is asked for the Hebrew meaning of the English word "${w.e}". The meaning being practised is: "${w.h}".${oth.length?` Other meanings of this word (practised separately): ${oth.map(m=>'"'+m+'"').join(', ')}.`:''}
She wrote: "${v}".
Decide:
- "right": her answer means the practised meaning – a synonym, a related form (verb / noun / adjective of the same idea), spoken Hebrew, small spelling slips all count.
- "other": her answer is a correct meaning of "${w.e}" but a different one from the practised meaning (e.g. one of the other meanings).
- "wrong": anything else.
Return JSON only: {"verdict":"right"|"other"|"wrong","feedback":"one short sentence in plain Hebrew letters: why (for wrong – what her answer means and what the practised meaning is)"}`}
var E2HLIVE={};
function e2hCheck(w,v){const k=wK(w);E2HLIVE[k]=1;(async()=>{let r=await aiRun('','',null,{prompt:promptE2H(w,v,wOtherMeanings(w)),temp:.1});if(!(r&&r.j&&r.j.verdict))r=await aiRun('','',null,{prompt:promptE2H(w,v,wOtherMeanings(w)),temp:.1});
  delete E2HLIVE[k];const R=WS&&WS.res;if(!R||!R.pend||WS.list[WS.i]!==k||R.typed!==v)return;
  if(!(r&&r.j&&r.j.verdict)){WS.res={self:true,typed:v};wSave();if(S.screen==='amwl')amRedrawKeep();return}
  if(r.j.verdict==='other'){WS.res=null;WS.e2hOther=`<b>${esc(v)}</b> הוא פירוש נכון של <bdi>${esc(w.e)}</bdi> – אבל כאן מתרגלים פירוש אחר שלה. נסי שוב.`;wSave();if(S.screen==='amwl')amRedrawKeep();return}
  const ok=r.j.verdict==='right';WS.res={ok,typed:v,fb:r.j.feedback||''};wAfter(w,ok);wSave();if(S.screen==='amwl')amRedrawKeep()})()}
/* a sentence without a stored translation (reading passages, exam passages): the right translation is made with the word's meaning
   (Gemini, else Google) and put on the answered page; a failure shows "🔄 לנסות שוב" instead of an endless ⏳ (Dec 9, her screenshot) */
async function trFillHe(w,key,en){const R0=WS&&WS.res;if(R0){R0.heErr=0;R0.heP=1}let he='';try{const r=await trSentMean(en,w);he=r&&r.h||''}catch(e){}
  const R=WS&&WS.res;if(!R||WS.list[WS.i]!==key||R.en!==en)return he;R.heP=0;if(he){R.he=he;const L=wLive(w);[L.rv,L.trc,WS.cur].forEach(x=>{if(x&&x.en===en&&!x.he)x.he=he})}else R.heErr=1;
  wSave();if(S.screen==='amwl')amRedrawKeep();return he}
function trCheck(w,v,t,key){
    (async()=>{let he=t.he;if(!he)he=await trFillHe(w,key,t.en)||'';
      /* Dec 21 (her report: "it always starts at try 2 and works when its countdown ends"): when every Gemini model is still cooling down from an earlier
         per-minute limit, the first try failed at once without asking anything. Now it waits until a model is free – shown as try 1 – and only then asks */
      {const R0=WS&&WS.res,fi0=typeof gqFreeIn==='function'?gqFreeIn():0;if(R0&&fi0>0&&R0.ai&&R0.ai.loc){R0.pend=0;delete TRLIVE[key];wSave();if(S.screen==='amwl')amRedrawKeep();return}if(R0&&fi0>0&&WS.list[WS.i]===key&&R0.typed===v){R0.pend=1;R0.until=Date.now()+Math.min(fi0+800,125000);R0.wait=`ג׳מיני מתפנה מבקשות קודמות – הבדיקה תתחיל לבד · ניסיון ${(R0.tries||0)+1} מתוך 5`;delete TRLIVE[key];wSave();if(S.screen==='amwl')amRedrawKeep();return}}
      let r=await aiRun('','',null,{prompt:promptTr(w,t.en,he,v),temp:.2});if(!(r&&r.j&&typeof r.j.ok==='boolean')&&!(r&&(r.why==='rate'||r.why==='quota')))r=await aiRun('','',null,{prompt:promptTr(w,t.en,he,v),temp:.2});delete TRLIVE[key];const R=WS&&WS.res;if(!R||WS.list[WS.i]!==key||R.typed!==v)return;R.pend=0;
      if(R.ai&&R.ai.loc&&!(r&&r.j&&typeof r.j.ok==='boolean')){/* already graded – no notes this time */}else if(r&&r.j&&typeof r.j.ok==='boolean'){if(typeof r.j.word_ok==='boolean')r.j.ok=r.j.word_ok;trMeanFix(r.j,w,v);R.ai=r.j;const rf=trRefFix(r.j,he);if(rf)R.he=rf;if(!R.rec)wTrDone(w,!!r.j.ok);R.wait='';R.until=0}else{
        /* Dec 16 (her screenshot: "too many requests in the last minute" and nothing happened): a busy / per-minute failure is retried by itself – 25 s after a per-minute limit, 6 s after a busy answer – up to 5 times, with a line saying so */
        const why=r&&r.why||'timeout',soft=why!=='quota'&&why!=='nokey';R.tries=(R.tries||0)+1;
        const fi=typeof gqFreeIn==='function'?gqFreeIn():0;
        if(soft&&R.tries<5&&fi>=0){const ms=why==='rate'?Math.max(4000,Math.min(fi+1000,120000)):6000;R.pend=1;R.until=Date.now()+ms;R.wait=`ג׳מיני עמוס כרגע (${aiWhyText(why)}) – בודקת שוב לבד · ניסיון ${R.tries+1} מתוך 5`;delete TRLIVE[key];wSave()}
        else if(soft&&fi<0){R.wait='';R.until=0;R.err='הבדיקה החכמה לא הצליחה ('+aiWhyText('quota')+').'}
        else{R.wait='';R.err='הבדיקה החכמה לא הצליחה ('+aiWhyText(why)+(R.tries>1?`, ניסיתי ${R.tries} פעמים`:'')+').'}}
      wSave();if(S.screen==='amwl')amRedrawKeep()})()}
/* the answered page as she saw it, for "→ למילה הקודמת" (Nov 16, her request): saved on this device only (localStorage dictWsHistH, last 40) */
let WHH=null,WHHS=null;const whh=()=>{if(!WHH){try{WHH=JSON.parse(localStorage.getItem('dictWsHistH')||'{}')||{}}catch(e){WHH={}}WHHS=pObj('wshist',WHH,'dictWsHistH',40)}return WHH};setTimeout(whh,0);
function wSnap(){const sc=app.querySelector('.screen');if(!sc)return '';const c=sc.cloneNode(true);
  c.querySelectorAll('.nav,.am-cta,.am-wnav,#wPrev,.am-exb,.am-ex,.am-bar,.am-prog,.prog,.am-pbar,#pgHelp,.am-toast,.am-gsw,#wGive,#wNoK,#wNoU,.am-hist-nav').forEach(e=>e.remove());
  c.querySelectorAll('[id]').forEach(e=>{if(['wGen1','wPrevAs','trW'].includes(e.id))e.dataset.hid=e.id;e.removeAttribute('id')});c.querySelectorAll('input,textarea,select').forEach(e=>e.setAttribute('disabled',''));return c.innerHTML}
/* Dec 16 (her request): in the reviews she can skip a word and answer others, then come back to it ("⏭ לדלג"); skipped words wait in WS.skip
   (moved to the end of the list) and show as chips to go back to at any time; leaving the reviews and coming back starts with the skipped words, then the rest */
function wSkipOn(){return WS&&WS.mode==='rev'&&!WS.perWord&&!WS.one&&Array.isArray(WS.list)}
function amWordLearn(){
  if(wSkipOn()){WS.skip=(WS.skip||[]).filter(k=>WS.list.indexOf(k)>=WS.i&&AMS.w[k]);
    if(WS.res)WS.skip=WS.skip.filter(k=>k!==WS.list[WS.i]);
    /* coming back (another screen before, or a reload): the skipped words first */
    if(!WS.res&&WS.skip.length&&!['amwl','ampath'].includes(window.PREVSCR)){const rest=WS.list.slice(WS.i).filter(k=>!WS.skip.includes(k));WS.list=WS.list.slice(0,WS.i).concat(WS.skip.filter(k=>WS.list.indexOf(k)>=WS.i),rest);wSave()}}
  const r=amWordLearn0();try{wNoBox()}catch(e){console.warn('no box',e)}
  /* Dec 16 (her correction – the chips showed the English word = the answer): no chips and no big button; a "המילה הבאה ←" link beside "→ למילה הקודמת", and "→ למילה הקודמת" right after a skip brings the skipped word back */
  try{const w0=WS&&WS.list&&AMS.w[WS.list[WS.i]];if(w0&&w0.kn&&WS.mode==='rev'&&!WS.perWord&&S.screen==='amwl'&&WS.view==null&&!app.querySelector('.am-knn')){const mp=app.querySelector('.am-mpath');if(mp)mp.insertAdjacentHTML('afterend','<p class="hint center am-knn" style="margin:0">'+KNT+'</p>')}}catch(e){}
  try{if(wSkipOn()&&S.screen==='amwl'&&WS.i<WS.list.length&&WS.view==null){
    const sk=WS.sk=(WS.sk||[]).filter(o=>(WS.skip||[]).includes(o.k)),top=sk[sk.length-1],back=!WS.res&&top&&top.n===(WS.hist||[]).length;
    let pv=$('wPrev');if(!pv&&back){pv=document.createElement('button');pv.className='link small-link';pv.id='wPrev';pv.textContent='→ למילה הקודמת';const pg=app.querySelector('.am-prog');if(pg)pg.insertAdjacentElement('afterend',pv)}
    const more=!WS.res&&WS.list.length-WS.i>1;
    if(pv||more){const row=document.createElement('div');row.className='am-wnav';const at=pv||app.querySelector('.am-prog');if(at){at.insertAdjacentElement(pv?'beforebegin':'afterend',row);if(pv)row.appendChild(pv);else row.appendChild(document.createElement('span'))}
      if(more){const nx=document.createElement('button');nx.className='link small-link';nx.id='wSkip';nx.textContent='המילה הבאה ←';row.appendChild(nx)}}
    if(pv&&back)pv.onclick=()=>{const t=WS.sk.pop(),j=WS.list.indexOf(t.k,WS.i);if(j<0)return;WS.list.splice(j,1);WS.list.splice(WS.i,0,t.k);WS.skip=(WS.skip||[]).filter(x=>x!==t.k);WS.res=null;WS.hint=0;WS.cur=null;WS.shown=null;wSave();draw();window.scrollTo(0,0)};
    const sb=$('wSkip');if(sb)sb.onclick=()=>{const kk=WS.list[WS.i];WS.list.splice(WS.i,1);WS.list.push(kk);WS.skip=[...new Set((WS.skip||[]).concat(kk))];WS.sk=(WS.sk||[]).concat({k:kk,n:(WS.hist||[]).length});WS.res=null;WS.hint=0;WS.cur=null;WS.shown=null;wSave();draw();window.scrollTo(0,0)}}}catch(e){}
  return r}
function wNextWord(){WS.nwOpen=0;WS.trw='';WS.e2hOther='';WS.draft='';WS.busy=false;WS.cur=null;
  /* remember the answered word, so she can go back to it */
  {const k=WS.list[WS.i],r=WS.res;if(k&&r&&(r.rec||r.ok!=null||r.ai)){const hid=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{const H=whh(),snap=S.screen==='amwl'?wSnap():'';if(snap){H[hid]=snap;WHHS.save()}try{jvAdd(k,r,snap,hid)}catch(e){console.warn('step archive',e)}}catch(e){}
    WS.hn=Math.max(WS.hn||0,(WS.hist||[]).length)+1;WS.hist=(WS.hist||[]).concat({k,hid,res:JSON.parse(JSON.stringify(r)),task:r.task,st:(AMS.w[k]||{}).st,m:jvMode()}).slice(-60)}WS.view=null}
  /* a review starts with round 1 for all its words (a new sentence each), then each word's own task */
  if(WS.step==='tr'&&WS.mode!=='new'){WS.res=null;WS.hint=0;WS.i++;if(WS.i>=WS.list.length){WS.i=0;WS.step='recall'}wSave();draw();window.scrollTo(0,0);return}
  if(WS.perWord){wRoundMigrate();
    WS.hint=0;WS.res=null;
    /* the next word still waiting in this round; at the end, the next round that has words */
    WS.i++;while(WS.i<WS.list.length&&!wInRound(WS.list[WS.i],WS.round))WS.i++;
    if(WS.i>=WS.list.length)return wRoundNext(WS.round);
    wSave();draw();window.scrollTo(0,0);return}
  /* one word right after the dictionary quiz: write it → choose it in a sentence → back to the quiz */
  if(WS.one){if(WS.mode==='new'){WS.mode='r2';WS.step='recall';WS.hint=0;WS.res=null;wSave();draw();window.scrollTo(0,0);return}
    const f=WS.from||'amnw';WS=null;wSave();go({screen:f});if(f==='quiz'&&typeof autoSay==='function'&&Q&&!Q.checked)try{autoSay()}catch(e){}return}
  WS.i++;WS.step=WS.mode==='new'?(WS.skipMeet?'first':'meet'):'recall';WS.hint=0;WS.res=null;WS.chk=null;WS.draft='';
  /* after all the new words: a second quick round of all of them (short-term memory), then the missed ones */
  if(WS.i>=WS.list.length&&WS.mode==='new'&&(WS.counted||[]).length){WS.list=WS.list.concat(shuffle(WS.counted));WS.mode='r2';WS.step='recall';WS.r2at=WS.i}
  else if(WS.i>=WS.list.length&&WS.mode==='r2'){WS.mode='rev'}
  /* words missed in this session come once more at the end (practice only – they are due again tomorrow anyway) */
  if(WS.i>=WS.list.length&&WS.again&&WS.again.length){WS.re=(WS.re||[]).concat(WS.again);WS.list=WS.list.concat(WS.again);WS.again=[];WS.mode='rev';WS.step='recall'}
  if(WS.i>=WS.list.length&&WS.mode==='r2')WS.mode='rev';
  wSave();draw();window.scrollTo(0,0)}
/* result of a recall: the stage goes up (a hint keeps it), a miss goes back and comes again at the end of this session */
function wAfter(w,ok){w=wLive(w);if(WS.res&&!WS.res.snap)WS.res.snap={w:JSON.stringify(w),kw:(()=>{const c=wCard(w);return c?[c.id,(KNOW[c.id]||[''])[0]]:null})(),again:(WS.again||[]).slice(),re:(WS.re||[]).slice(),n:(WS.list||[]).length,ok:WS.ok||0,bad:WS.bad||0,qok:WS.qok||0,qbad:WS.qbad||0};if(WS.res&&!WS.res.counted){WS.res.counted=1;if(ok)WS.qok=(WS.qok||0)+1;else WS.qbad=(WS.qbad||0)+1}if(WS.res&&!WS.res.task)WS.res.task=wTaskNow(w);if(WS.res&&WS.res.st0==null)WS.res.st0=w.st;if(!ok)wMiss(w);/* the answered task stays on screen even after the stage changes */
  if(WS.mode==='r2'){let fr=0;/* second round of the new words, same session: practice only */if(WS.perWord&&WS.round){if(!(w.st>=1)){wFresh(w,ok);fr=1}if(ok){if(lrOf(w)<3&&WS.round>2)w.wc=Math.max(w.wc||0,WS.round-2);else w.lr=Math.max(lrOf(w),lrNext(w,WS.round));if(w.lr>=5){delete w.wc;wLrDoneMark(w)}if(w.lr>=5&&w.st>=1&&w.st<WMAST)wR1Wait(w)/* review 1 = once the whole day's learning is done, else tomorrow */}else wRequeue(w)}wHeUsed(w);if(w.rvh){if(w.rvh.en)w.used=(w.used||[]).filter(x=>x!==w.rvh.en).concat(w.rvh.en).slice(-24);delete w.rvh}if(w.rv&&String(w.rv.st)[0]==='L'){w.used=(w.used||[]).filter(x=>x!==w.rv.en).concat(w.rv.en).slice(-24);delete w.rv}wLog(w,fr?'first':'r2',ok?1:0,WS.hint||0);w.t=amNow();if(!ok&&!(WS.again||[]).includes(wK(w)))WS.again=(WS.again||[]).concat(wK(w));if(ok)WS.ok=(WS.ok||0)+1;amSave();return}
  if(WS.step==='first'){/* the first recall right after learning */
    wLog(w,'first',ok?(WS.hint?.5:1):0,WS.hint||0);if(ok)w.ok=(w.ok||0)+1;else w.bad=(w.bad||0)+1;const nw=!(w.st>=1&&w.wc!=null);/* not started on the widget */w.st=1;w.due=amNow()+WINT[1];w.t=amNow();if(nw&&!(WS.counted&&WS.counted.includes(wK(w)))&&WS.jr)jrCount(WS.jr);AMS.nd[dayKey()]=(AMS.nd[dayKey()]||0)+(!nw||WS.counted&&WS.counted.includes(wK(w))?0:1);WS.counted=(WS.counted||[]).concat(wK(w));
    if(!ok){WS.again=(WS.again||[]).filter(k=>k!==wK(w)).concat(wK(w))}amSave();return}
  wGrade(w,ok,WS.hint||0)}
/* a missed review comes again at the end of this round – added to the list at once, so the count at the top grows right away (her request) */
function wAgainNow(k){if(!WS||!WS.list)return;const rest=WS.list.slice(WS.i+1);if(!(rest.includes(k)&&(WS.re||[]).includes(k)))WS.list.push(k);WS.re=(WS.re||[]).filter(x=>x!==k).concat(k)}
function wGrade(w,ok,hint){w=wLive(w);const k=wK(w),task=WS&&WS.res&&WS.res.task||wTask(w);
  if((WS.re||[]).includes(k)){if(WS.res)WS.res.redo=1;wLog(w,'re',ok?1:0,hint);if(!(!ok&&wKeepS(w)&&wKeepSent(w,task)))wSentUsed(w);w.t=amNow();if(ok)WS.ok=(WS.ok||0)+1;
    /* wrong again: once more at the end of this round, with another sentence – the word moves on only when she gets it right (her request) */
    else wAgainNow(k);amSave();return}
  WS.res&&(WS.res.redo=0);wLog(w,task,ok?(hint?.5:1):0,hint,w.st);
  /* right without a hint: one stage up; with a hint: same stage again; wrong: same stage (her request, Dec 23) */
  if(ok){w.ok=(w.ok||0)+1;if(task==='en2he')delete w.e2hBad;if(!hint)w.st=wNextSt(w,w.st);if(w.st>=WMAST)wMaster(w);else w.due=amNow()+WINT[w.st]}
  else{/* wrong: stays in the same review (Dec 23, her request; was one back), next review tomorrow; it does NOT come again in the same review round (Dec 16, her request – only learning rounds repeat a missed word) */w.bad=(w.bad||0)+1;w.st=Math.max(1,w.st);/* the log row keeps where the word stayed (6th field), so wReplay knows the rule it was graded by */{const lr=w.log&&w.log[w.log.length-1];if(lr)lr[5]=w.st}w.due=amNow()+DAY;if(WS.mode!=='rev')wAgainNow(k)}
  if(!(!ok&&wKeepS(w)&&wKeepSent(w,task))){delete w.kp;wSentUsed(w)}
  w.t=amNow();if(ok)WS.ok=(WS.ok||0)+1;else WS.bad=(WS.bad||0)+1;amSave()}
/* the sentence just answered goes to the used ones, so the next question has another one */
/* the card's own Hebrew sentence, once answered (right or wrong), is used up too – when the word goes back a review or comes to review 1 after learning round 3, it gets another sentence (her request) */
function wHeUsed(w){const t=WS&&WS.res&&WS.res.task;if(t!=='hecl')return;const s=wHeSent(w);if(s&&!(w.used||[]).includes('he:'+s))w.used=(w.used||[]).concat('he:'+s).slice(-24)}
function wSentUsed(w){wHeUsed(w);if(w.rv){w.used=(w.used||[]).filter(x=>x!==w.rv.en).concat(w.rv.en).slice(-24);delete w.rv}
  if(w.rvh){if(w.rvh.en)w.used=(w.used||[]).filter(x=>x!==w.rvh.en).concat(w.rvh.en).slice(-24);delete w.rvh}}
function wDone(){const n=WS?WS.list.length:0;
  app.innerHTML=`<div class="screen">${amNav(WS&&WS.from||'amw','חזרה')}
    <p class="am-big">🎉</p><h2 class="center">סיימת את הסבב!</h2>
    ${WS&&(WS.qok||WS.qbad)?`<div class="am-box center"><p style="margin:0;font-size:1.05rem"><b>ענית על ${(WS.qok||0)+(WS.qbad||0)} שאלות</b></p><p style="margin:6px 0 0;font-size:1.1rem"><b style="color:var(--ok)">✓ ${WS.qok||0} נכון</b> · <b style="color:var(--bad)">✗ ${WS.qbad||0} לא נכון</b></p><p class="hint" style="margin:6px 0 0">${new Set(WS.list).size} מילים בסבב</p></div>`:`<p class="center sub">${n} מילים${WS&&WS.ok?` · ${WS.ok} נשלפו נכון`:''}.</p>`}
    <div class="am-box"><h4>מה עכשיו?</h4><p>המילים יחזרו אלייך ב"חזרה פעילה" – הראשונה כשתסיימי את כל הסבבים של היום (אם לא – מחר), ואז עוד ${WNR-1} חזרות: ${RVI.slice(1).map(i=>'אחרי '+WREV[i][0]).join(', ')}. אין צורך לחזור עליהן לפני כן.</p><p class="hint" style="margin:0">את כל המילים, מתי כל אחת חוזרת והיומן שלה – ב"מילים ← המילים שלי".</p></div>
    <button class="btn" id="wBack">חזרה</button></div>`;
  amBindNav();$('wBack').onclick=()=>{const f=WS&&WS.from||'amw',jr=WS&&WS.jr;if(jr){const x=jrBlock(jr);if(x&&x.k==='new'&&Array.isArray(x.ws)){if(!jnPend(x).length)jrFinish(jr,1)}else jrFinish(jr)}WS=null;wSave();go({screen:f==='wgt'?(window.WGON?f:'am'):jr?'am':f})}}

/* ================= methods (from the course book) ================= */
const AMM={
 score:['מה המבחן בודק ולמה זה חשוב',`<p>הציון באנגלית הוא בין 50 ל־150, ומשקלו 20% מהציון הפסיכומטרי. הוא גם קובע את רמת האנגלית באוניברסיטה:</p>
  <table><tr><th>ציון</th><th>משמעות (בדרך כלל)</th></tr><tr><td>מתחת ל־85</td><td>לא מאפשר קבלה לרוב המוסדות</td></tr><tr><td>85–100</td><td>כ־3 קורסי אנגלית בתואר</td></tr><tr><td>101–119</td><td>כ־2 קורסים</td></tr><tr><td>120–133</td><td>קורס אחד</td></tr><tr><td>134 ומעלה</td><td>פטור</td></tr></table>
  <p>כל פרק אנגלית: 22 שאלות ב־20 דקות. השאלות בהשלמת משפטים ובניסוח מחדש מסודרות מהקלה לקשה; בהבנת הנקרא – לפי סדר הקטע.</p>`],
 gen:['עקרונות לכל הפרק',`<p>הפרק: 22 שאלות ב־20 דקות – 8 השלמת משפטים (≈4 דק׳), 4 ניסוח מחדש (≈4 דק׳), 2 קטעי קריאה עם 5 שאלות כל אחד (≈12 דק׳). פחות מדקה לשאלה.</p>
  <ol><li><b>עיקר וטפל</b> – לא כל הטקסט חשוב. בהבנת הנקרא קוראים לעומק רק את המשפטים שעליהם שואלים.</li>
  <li><b>היגיון במקום ידע</b> – גם בלי להכיר מילה אפשר לפסול תשובות שלא מתאימות להיגיון (Doctors… physicians).</li>
  <li><b>מבנה ולוגיקה</b> – מילות קישור (but, although, because…) מגלות את הקשר בין חלקי המשפט; התשובה הנכונה חייבת לשמר אותו.</li>
  <li><b>לעצור לפני התשובות</b> – קוראים, מעבדים, ובהשלמת משפטים אף מוצאים תשובה בעצמנו – ורק אז מסתכלים על ארבע האפשרויות.</li></ol>`],
 sc:['השלמת משפטים',`<ol><li>קוראים את המשפט ומתרגמים בראש לעברית – <b>בלי להסתכל על התשובות</b>.</li><li>מוצאים את הרמז: מילת קישור, או מילה שההשלמה צריכה להתאים לה / להיות הפוכה לה.</li><li>חושבים על השלמה בעברית.</li><li>רק עכשיו עוברים על התשובות ומחפשים מילה במשמעות דומה.</li><li>קוראים את המשפט השלם עם התשובה כדי לוודא שהוא הגיוני.</li></ol>
  <p><b>דגשים:</b> השאלות לא בודקות ידע כללי – בכל שאלה יש רמז. אין קשר של משמעות בין 4 התשובות (לא נרדפות ולא הפכים), ויש רק תשובה אחת שמתאימה בכלל. כל התשובות מאותו חלק דיבר. השאלות מסודרות מהקלה לקשה.</p>
  <p><b>היגיון במקום ידע:</b> גם בלי להכיר מילה – פוסלים תשובה שלא מתאימה להיגיון של המשפט.</p>
  <p><b>מילים לא מוכרות:</b> מפרקים לתחילית + שלד (+ סופית). את התחיליות – לדעת, את הסופיות – להכיר.</p>
  <p><b>זמן:</b> כחצי דקה לשאלה (8 שאלות ≈ 4 דקות).</p>`],
 rs:['ניסוח מחדש',`<ol><li>קוראים את המשפט, מתרגמים ומבינים את המבנה: על מי מדובר, מה נאמר עליו, ומה הקשר בין החלקים.</li><li>מסמנים את מילות הקישור ומפרידים חלקים בלוכסן.</li><li>עוברים על התשובות ו<b>פוסלים</b>.</li><li>גם כשמוצאים תשובה שנראית נכונה – ממשיכים לפסול את השאר (אם יש זמן).</li><li>אם פסלת 3 – קוראים גם את הרביעית עד הסוף כדי לוודא.</li></ol>
  <p><b>איך פוסלים:</b></p><ul><li><b>מידע נוסף</b> – משהו שלא כתוב במקור (כולל "סלט מילים": אותן מילים אבל מי עושה מה התחלף).</li><li><b>מבנה / קשר אחר</b> – המקור בניגוד והתשובה בסיבה? נפסלת. גם סימני פיסוק יוצרים קשר.</li><li><b>הקצנה / נחרצות</b> – "ברוב המקרים" שהפך ל"תמיד", may שהפך ל־will.</li><li><b>סתירה</b>, ו<b>היפוך סיבה ותוצאה</b>.</li><li><b>מידע חסר</b> – נפסלת רק אם יש תשובה מלאה יותר.</li></ul>
  <p><b>איך מנסחים מחדש (ככה נראית התשובה הנכונה):</b> שינוי סדר מילים, מילים נרדפות, החלפת מילים באותה משמעות, שינוי מבנה (פעיל ↔ סביל).</p>
  <p><b>ארגז כלים:</b> "בלוק נשאר בלוק" – שמות, מילים קשות במכוון ורשימות לא חייבים להבין; מחליפים באות (A) וממשיכים. אפשר גם להבין מילה דרך התשובות: מה מופיע במקומה ברוב התשובות?</p>
  <p><b>זמן:</b> כדקה לשאלה (4 שאלות ≈ 4 דקות).</p>`],
 rc:['הבנת הנקרא',`<p>2 קטעים, 5 שאלות כל אחד, כ־6 דקות לקטע. השאלות לפי סדר הקטע. הקטע הראשון קל יותר. הפסקה האחרונה אינה סיכום.</p>
  <p><b>תמיד:</b> שאלה כללית – משאירים לסוף. שאלה ספציפית (מילה/שורה/פסקה) – פותרים מיד. משפט = מנקודה עד נקודה, לא שורה.</p>
  <p><b>עיקר וטפל:</b> לא קוראים הכול לעומק – רק את המשפטים שעליהם שואלים.</p>
  <table><tr><th>סוג</th><th>איך מזהים</th><th>איך פותרים / מסיחים</th></tr>
  ${Object.entries({main:'main purpose of the text / a good title',para:'the second paragraph mainly…',detail:'according to… / EXCEPT',func:'mentions X in order to / is used to',infer:'it can be inferred / understood',vocab:'"X" (line 5) could be replaced by',refer:'"it" (line 3) refers to'}).map(([k,e])=>`<tr><td><b>${RCT[k][0]}</b></td><td class="en">${e}</td><td>${RCT[k][1]}</td></tr>`).join('')}</table>`],
 wf:['יצירת מילים (Word Formation)',`<p>משפט עם מקום ריק, ובסופו מילה מודגשת. יוצרים ממנה <b>מילה חדשה</b> שמשלימה את המשפט. 4 שאלות בפרק.</p>
  <ol><li>קוראים את כל המשפט ומחליטים <b>איזה סוג מילה</b> חסר: אחרי the / a / his – שם עצם; לפני שם עצם – שם תואר; מתאר איך עושים משהו – תואר הפועל (‎-ly); אחרי נושא / can / to – פועל.</li>
  <li>בודקים <b>זמן</b> (עבר, הווה, have + V3), <b>פעיל או סביל</b> (was + V3), ו<b>יחיד או רבים</b>.</li>
  <li>בודקים את <b>המשמעות</b>: אולי צריך שלילה – un-, dis-, im-, il-, ir-, in-. לפעמים צריך גם תחילית וגם סופית (un-predict-able).</li>
  <li>סופיות נפוצות: שם עצם ‎-ment, ‎-ness, ‎-ity, ‎-ion, ‎-ism, ‎-er/-or (מי שעושה); שם תואר ‎-al, ‎-ful, ‎-ive, ‎-ous, ‎-able, ‎-less; פועל ‎-ize, ‎-en, ‎-ify.</li></ol>
  <p><b>חוקים:</b> מילה אחת, אותיות בלבד (בלי מקף או גרש); <b>חייבים לשנות</b> את המילה המודגשת – מילה נרדפת שאינה צורה שלה לא מתקבלת; המילה חייבת להיות קיימת באנגלית (איות אמריקאי או בריטי); אם היא פותחת את המשפט – אות ראשונה גדולה (לא הכול באותיות גדולות). יכולות להיות כמה תשובות נכונות – כותבים אחת. אין ניקוד חלקי, אז בודקים איות.</p>`],
 gc:['דקדוק בהקשר (Grammar in Context)',`<p>משפט עם חלק חסר ו־4 תשובות. בודק דקדוק, אוצר מילים והבנה מההקשר. 4 שאלות בפרק.</p>
  <ol><li>קוראים את כל המשפט ומזהים <b>מה הדקדוק דורש</b>: איזה זמן (מילות זמן: yesterday, since, by the time), התאמת נושא ופועל, פעיל או סביל.</li>
  <li>מבנים קבועים: look forward to + ing, be used to + ing, too … to, the more … the better, would rather + עבר.</li>
  <li>משפטי תנאי: if + עבר ← would; if + had + V3 ← would have + V3 (וגם Had I known…).</li>
  <li>מילות זיקה: who (אנשים), which (דברים, גם אחרי פסיק), where (מקום), whose (של מי).</li>
  <li>סדר מילים: שאלה עקיפה בסדר רגיל (where I lived); היפוך אחרי Not only / Hardly / Never בתחילת משפט.</li>
  <li>מציבים כל תשובה במשפט וקוראים אותו בשלמותו – רק אחת נכונה דקדוקית וגם הגיונית.</li></ol>`],
 lc:['השלמת קטע שמיעה (Listening: Text Continuation)',`<p>שומעים הקלטה של כ־20 שניות, דובר אחד. ההקלטה נעצרת (צפצוף) לפני שהמשפט האחרון נגמר, ובוחרים מ־4 תשובות את ההשלמה המתאימה במשמעות.</p>
  <ol><li>לפני ההשמעה: קוראים את <b>משפט ההקשר</b> (מי מדבר ועל מה) ואת 4 התשובות – כך יודעים למה להקשיב.</li>
  <li>מקשיבים ל<b>כיוון</b> של הקטע: מילות קישור כמו however, so, because, as a result מגלות אם ההמשך דומה, הפוך או תוצאה.</li>
  <li>מתמקדים במשפט האחרון: מי הנושא, מה הפועל, ומה חסר כדי שיהיה הגיוני.</li>
  <li>אפשר להשמיע שוב, אבל הזמן לחלק מוגבל – לא משמיעים כל קטע כמה פעמים. מסתכלים על פס ההתקדמות.</li></ol>
  <p>מותר להשתמש בדף טיוטה (מחזירים אותו בסוף).</p>`],
 lq:['הרצאה / שיחה (Lecture / Conversation)',`<p>שומעים הרצאה קצרה או שיחה בין שני אנשים (כחצי דקה עד דקה וחצי), ועונים על שאלה אחת או שתיים עם 4 תשובות.</p>
  <ol><li>קוראים קודם את <b>השאלות</b> – הן מסודרות לפי סדר ההקלטה.</li>
  <li>מקשיבים לנושא הכללי (מה המטרה של השיחה / ההרצאה) ולפרטים: סיבות, תוצאות, מספרים, מה מישהו מציע או מחליט לעשות.</li>
  <li>בשיחה – שמים לב מי אומר מה. התשובה הנכונה לרוב מנוסחת במילים אחרות ממה ששומעים.</li>
  <li>פוסלים תשובות: לא נאמר בהקלטה / סותר את ההקלטה / לא עונה על השאלה.</li>
  <li>אפשר לשמוע שוב, אבל הזמן מוגבל.</li></ol>`],
 wr:['משימת כתיבה (Writing Task)',`<p>קוראים נושא וכותבים עליו <b>90–120 מילים</b> במקלדת. הציון לפי שני ממדים: <b>תוכן וארגון</b>, ו<b>עושר ודיוק</b> של דקדוק ואוצר מילים.</p>
  <ol><li>דקה לתכנון: מה העמדה שלי, ו־2 סיבות או דוגמאות.</li>
  <li>מבנה: פתיחה עם העמדה ← פסקה עם הסיבות (First, … In addition, … For example, …) ← סיכום קצר (In conclusion, …).</li>
  <li>להישאר בנושא לאורך כל הטקסט, וליצור רצף הגיוני בעזרת מילות קישור.</li>
  <li>אוצר מילים מגוון ומשפטים מורכבים (because, although, which…), אבל רק מה שבטוחים בו.</li>
  <li>בסוף: לבדוק איות, אותיות גדולות, פיסוק, זמנים, a/the, ולספור מילים – תשובה קצרה מדי מקבלת ציון נמוך.</li></ol>`],
 conn:['מילות קישור',`<table><tr><th>קשר</th><th>מילים</th><th>מה זה אומר</th></tr>${CONN.map(([he,k,ws,tip])=>`<tr><td><b class="cn cn-${k}">${he}</b></td><td class="en">${ws.join(', ')}</td><td>${tip}</td></tr>`).join('')}</table>`],
 pre:['תחיליות וסופיות',`<table><tr><th>תחילית</th><th>משמעות</th><th>דוגמה</th></tr>${[['un-, in-, im-, il-, ir-, dis-, non-','לא / ההפך','unhappy, impossible, illegal, irregular, dislike'],['mis-','בטעות / לא נכון','misunderstand'],['re-','שוב / בחזרה','rebuild, return'],['pre-','לפני','predict, prehistoric'],['post-','אחרי','postwar'],['over- / under-','יותר מדי / פחות מדי','overweight, underpaid'],['inter-','בין','international'],['trans-','מעבר','transport'],['sub-','מתחת','submarine'],['super-','מעל / על','supervise'],['co-, con-, com-','ביחד','cooperate, combine'],['anti-','נגד','antibiotic'],['auto-','עצמי','automatic'],['multi-, poly-','הרבה','multinational'],['mono-, uni-','אחד','monotone, uniform'],['bi-','שניים','bicycle'],['semi-','חצי','semicircle'],['ex-','החוצה / לשעבר','export, ex-wife'],['de-','הורדה / הסרה','decrease'],['mal-','רע','malfunction']].map(r=>`<tr><td class="en"><b>${r[0]}</b></td><td>${r[1]}</td><td class="en">${r[2]}</td></tr>`).join('')}</table>
  <table style="margin-top:10px"><tr><th>סופית</th><th>מה היא עושה</th><th>דוגמה</th></tr>${[['-less','בלי','useless, tasteless'],['-ful','מלא ב־','careful'],['-able, -ible','אפשר ל־','readable, visible'],['-ly','תואר הפועל (באופן…)','quickly'],['-tion, -ment, -ness, -ity','שם עצם','decision, development, kindness, ability'],['-er, -or, -ist','מי שעושה','teacher, actor, artist'],['-ize, -ify, -en','פועל (לעשות ל…)','modernize, simplify, widen'],['-ous, -al, -ive','שם תואר','dangerous, natural, active']].map(r=>`<tr><td class="en"><b>${r[0]}</b></td><td>${r[1]}</td><td class="en">${r[2]}</td></tr>`).join('')}</table>`],
 mem:['איך זוכרים מילים באמת',`<p>הסתכלות חוזרת על מילה לא בונה זיכרון. מה שבונה – <b>שליפה פעילה</b>: להוציא את המילה מהראש בעצמך, עם מאמץ.</p>
  <ol><li><b>אסוציאציה צלילית (keyword):</b> מילה עברית שנשמעת כמו האנגלית + תמונה מוזרה, מצחיקה או רגשית שמחברת אותה לפירוש. ככל שהתמונה ספציפית ומשוגעת יותר – היא נשארת. כדאי לדמיין אותה 5 שניות.</li>
  <li><b>משפט על החיים שלך:</b> מילה שמשתמשים בה במשפט אישי נקשרת לזיכרונות קיימים.</li>
  <li><b>מעברית לאנגלית:</b> לכתוב את המילה כשרואים רק את הפירוש – הכי קשה, ולכן הכי מחזק.</li>
  <li><b>השלמה במשפט שלך:</b> המשפט שכתבת עם חור במקום המילה.</li>
  <li><b>רמזים בהדרגה:</b> קודם האסוציאציה, אחר כך האות הראשונה – רק אם תקועה. מאמץ קטן = זיכרון חזק.</li>
  <li><b>מרווחים גדלים:</b> יום ← 3 ימים ← שבוע ← שבועיים ← חודש. אחרי טעות המילה נשארת באותה חזרה וחוזרת מחר.</li>
  <li><b>מעט בכל יום:</b> 8 מילים לעומק ביום עדיפות על 100 בהעפת עין. 15–20 דקות, בלי לדלג ימים.</li>
  <li><b>מילים מהשאלות:</b> המילים שנתקלת בהן בשאלות האמירנט הן בדיוק מה שהמבחן בודק – להוסיף אותן מיד.</li></ol>`]};
const AMMI={score:'🎓',gen:'🧭',sc:'✏️',rs:'🔁',rc:'📖',conn:'🔗',pre:'🧬',basics:'🧱',mem:'🧠'};
function amMethods(){
  app.innerHTML=`<div class="screen am-scr">
    ${amNav('am','אמירנט')}
    <div class="am-title"><span class="gi g-s">🧭</span><div><h2>שיטות</h2><p>מהספרים שצירפת – כל נושא בעמוד משלו.</p></div></div>
    ${Object.entries(AMM).map(([k,[t]])=>`<button class="am-card2 g-s" data-tab="${k}"><span class="gi">${AMMI[k]||'📘'}</span><span class="grow"><b>${t}</b>${EX(AMMD[k]||'','')}</span></button>`).join('')}
  </div>`;amBindNav();app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go({screen:'ammt',amTab:b.dataset.tab}))}
const AMMD={score:'מבנה המבחן וכמה הציון באנגלית חשוב (פטור, קורסים).',gen:'4 העקרונות שתקפים לכל שאלות האנגלית.',sc:'השיטה להשלמת משפטים: לחשוב לפני התשובות.',rs:'השיטה לניסוח מחדש: מבנה, מילות קישור, ואיך פוסלים.',rc:'7 סוגי שאלות בהבנת הנקרא – איך מזהים ואיך פותרים כל אחד.',conn:'טבלת מילות הקישור לפי סוג הקשר (ניגוד, סיבה…).',pre:'מה אומרות התחיליות והסופיות + הטבלה המלאה מהקובץ.',basics:'פעלים מורכבים, ביטויים ומילים מבלבלות.',mem:'למה הסתכלות לא מספיקה, ומה כן עובד לזיכרון.'};
function amMethod(){const k=S.amTab||'gen',M=AMM[k];if(!M)return go({screen:'amqh'});const back=['amq','amu','amqh','amjb','am'].includes(S.mfrom)?S.mfrom:'amqh';
  if(k==='pre'&&!AMD)return amLoading();
  const keys=Object.keys(AMM),i=keys.indexOf(k),nx=keys[i+1];
  app.innerHTML=`<div class="screen am-scr am-m">
    ${amNav(back,back==='amq'?'חזרה לשאלה':back==='amu'?'חזרה לתרגול':back==='am'?'המסע':'תרגול שאלות')}
    <div class="am-title"><span class="gi g-s">${AMMI[k]||'📘'}</span><div><h2>${M[0]}</h2></div></div>
    <div class="am-box">${M[1]}${k==='pre'?amPxTables():''}</div>
  </div>`;amBindNav();app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{go({screen:'ammt',amTab:b.dataset.tab,mfrom:back})})}
function amPxTables(){const P=AMD.px||{pre:[],suf:[]};const tb=(L,t)=>`<h4 style="margin-top:12px">${t} (${L.length})</h4><table><tr><th>${t==='תחיליות'?'תחילית':'סופית'}</th><th>פירוש</th><th>דוגמה</th></tr>${L.map(e=>`<tr><td class="en"><b>${esc(e.p)}</b></td><td>${esc(e.h)}</td><td>${e.ex.map(([en,he])=>`<span dir="ltr" style="font-family:var(--en)">${esc(en)}</span> – ${esc(he)}`).join('<br>')}</td></tr>`).join('')}</table>`;
  return `<p class="hint">מהקובץ "תחיליות וסופיות באנגלית". במילים שבנויות מתחילית או סופית מוכרת, הפירוק מופיע כ"טיפ מהשיטה" ליד האסוציאציה.</p>`+tb(P.pre,'תחיליות')+tb(P.suf,'סופיות')}

/* ================= ⓘ help: one topic per page ================= */
const AMHELP={
 overview:['🧭','מה יש באפליקציה','כללי',`<p>יש כאן שתי אפליקציות. בוחרים ביניהן בעמוד הפתיחה:</p>
  <ul><li><b>📚 מילון אנגלית</b> – כל המילים לפי רמות, בחנים, כרטיסיות, מצב רכב ומשפטים לשיעור הפרטי.</li>
  <li><b>🎯 הכנה לאמירנט</b> – שאלות מהמבחן לפי השיטה, חקירת טעויות, ולמידת מילים פעילה עם חזרות בזמן הנכון.</li></ul>
  <p>בכל מסך יש כפתור <b>i</b> למעלה – הוא פותח את ההסבר של המסך שאת נמצאת בו.</p>
  <p>הכול נשמר אוטומטית ומסתנכרן בין המכשירים שלך.</p>`],
 schedule:['📅','לוח הזמנים','אמירנט',`<p>לוח הזמנים מחשב מתי תתחילי את כל המילים במילון שעוד לא סימנת ✓, ומתי הן ייסגרו סופית.</p><ul><li>כל יום נכנסות ${JNEW} מילים חדשות – בדיוק מה שנכנס בבלוק "מילים חדשות" של המסע.</li><li>לכל מילה ${WNR} חזרות – ${RVI.map(i=>'אחרי '+WREV[i][0]).join(', ')} – בערך ${WLEARN} יום עד שהיא "נלמדה".</li><li>אם פספסת יום, התאריך זז, ותראי כמה את מאחור לעומת התוכנית הראשונה.</li><li>כל ✓ שאת מסמנת במילון מוריד מילה מהרשימה – לכן מבחן מהיר על "לא סומנו" מקצר את הדרך הכי הרבה.</li></ul>`],
 daily:['🗺','המסע של היום','אמירנט',`<p>כל יום יש תוכנית קבועה, והמערכת מעבירה אותך בה צעד אחרי צעד – בלי לבחור לבד. <b>▶</b> פותח את הצעד הבא, עם הסבר למה הוא עכשיו ומה עושים בו.</p>
<p><b>היעד: שעה כל יום</b> – כולה מילים: מילים חדשות ואז חזרה על מילים (אם יש הרבה חזרות – הן חובה גם מעבר לשעה). אם סיימת לפני שעה – נכנסת עוד קבוצת מילים חדשות. כל השאלות (השלמת משפטים, ניסוח מחדש, הבנת הנקרא, החלק הנוסף של המבחן) והשיטה הם <b>⭐ בונוס</b> – לא חובה, ולא נחשב פער אם לא עשית. מותר לעשות הפסקות; נספר רק זמן שבו את פעילה באפליקציה. כל יום נשמר ב📊 התקדמות והיסטוריה – הושלם ✓ או לא ✗.</p>
<p><b>הסדר ולמה:</b></p><ol><li>🌱 <b>מילים חדשות</b> – ראשונות, כשהראש רענן.</li><li>🔁 <b>חזרה על מילים</b> – כל מה שהגיע זמנו, ובסוף המילים שלמדת היום. למדת עוד מילים אחר כך? השלב נדלק שוב מעצמו.</li><li>✏️ <b>השלמת משפטים</b>, 🔁 <b>ניסוח מחדש</b>, 📖 <b>הבנת הנקרא</b> – צעד לכל סוג: שאלות שעוד לא פתרת, מיחידות שונות, קודם הקלות; טעות נחקרת מיד.</li><li>🧭 <b>שיטה ולקחים</b> – סיכום קצר.</li></ol>
<p>ביום הארוך (שני ורביעי) יש יותר שאלות בבונוס. אם סיימת את החובה לפני שעה – ממשיכים עם עוד קבוצת מילים חדשות עד שמגיעים לשעה. "תרגול חופשי" (שאלות ותחיליות) נשאר למטה, אבל הוא לא חלק מהמסע.</p>`],
 questions:['✏️','תרגול שאלות','אמירנט',`<p>שלושה סוגים כמו במבחן: <b>השלמת משפטים</b>, <b>ניסוח מחדש</b>, <b>הבנת הנקרא</b> – 20 יחידות מהקורס + 4 פרקים מהספר "חזרות וניהול זמנים".</p>
  <p>ריבוע ירוק = יחידה שסיימת (המספר = כמה נכון). <b>⏱ סימולציה</b> – 22 שאלות ב־20 דקות, בלי עזרה, כמו במבחן; בסוף אפשר לפתוח כל שאלה ולעבור עליה את המסלול. <b>📝 הלקחים שלי</b> – כל מה ששמרת מחקירת טעויות.</p>`],
 flow:['🪜','המסלול של שאלה','אמירנט',`<ol><li><b>חושבים לפני התשובות</b> – בהשלמת משפטים מנחשים בעברית מה חסר; בניסוח מחדש מזהים מילות קישור; בהבנת הנקרא מופיע סוג השאלה והטכניקה.</li>
  <li><b>בוחרים</b> – בניסוח מחדש ובהבנת הנקרא אפשר לפסול תשובות עם סיבה (✗ מידע נוסף, הקצנה…).</li>
  <li><b>✓ תשובה</b> – נכון / לא נכון, ותרגום מהספר.</li>
  <li><b>🔍 חקירת הטעות</b> – רק אם טעית, ומיד: מה קרה, ניתוח אישי, ולקח במשפט אחד. אין "תיקון טעויות" לאחר כך – הכול נסגר כאן.</li>
  <li><b>🧭 איך פותרים לפי השיטה</b> – תמיד, גם כשצדקת: מילות הקישור / סוג השאלה, ההסבר מהספר, והסבר צעד אחר צעד.</li>
  <li><b>📚 מילים מהשאלה</b> – המילים מהשאלה שנמצאות במאגר (בלי תרגום). ➕ מכניס אותן לתור הלמידה; בסוף התרגול אפשר ללמוד אותן מיד.</li></ol>
  <p>מילים עם קו מנוקד בשאלה = מילים מהמאגר. לחיצה על מילה = פירוש. 🔊 = השמעה. מילים צבועות = מילות קישור.</p>`],
 lessons:['📝','הלקחים שלי','אמירנט',`<p>בכל חקירת טעות אפשר לשמור משפט אחד – <b>הלקח</b>. כאן כל הלקחים מקובצים לפי סוג הטעות.</p><p>טיפ: לקרוא אותם לפני כל סימולציה.</p>`],
 words:['🧠','מילים','אמירנט',`<p>כאן אין סקשנים נפרדים – כל מילה עוברת <b>מסלול קבוע</b> (ראי "המסלול של מילה"). יש רק 3 כפתורים:</p>
  <ul><li><b>🔁 חזרה פעילה</b> – המילים שהגיע זמנן עוברות את החזרה שלהן במסלול.</li><li><b>🌱 מילים חדשות</b> – מילים חדשות מתחילות את המסלול. קודם מילים שהוספת מהשאלות, אחר כך מילים שסימנת ✗ במילון, ואז מילים שלא סימנת.</li><li><b>📒 המילים שלי</b> – איפה כל מילה במסלול, היומן שלה וההמלצה.</li></ul>`],
 learn:['🌱','איך לומדים מילה חדשה','אמירנט',`<p>4 סבבים. כל סבב נעשה לכל המילים של היום, ורק אחריו מתחיל הבא:</p>
  <ol><li><b>סבב 1 · ${WLRN[0][0]}</b> – ${WLRN[0][1]}</li>
  <li><b>סבב 2 · הפירוש בעברית</b> – כותבים את הפירוש בעברית, ו־Gemini בודק את התשובה.</li>
  <li><b>סבב 3 · משפט בעברית</b> – בוחרים את המילה באנגלית שחסרה.</li>
  <li><b>סבב 4 · משפט באנגלית</b> – בוחרים את המילה שמשלימה.</li></ol><p class="hint" style="margin:0">בסוף הסבבים המילה עוברת ל<b>חזרה 1</b> – בסוף שלב החזרות של אותו יום (קבוצה שלא סיימת – מחר). לכן במילים לחזרה רואים מילים ב"חזרה 1": הן כבר נלמדו, וזו החזרה הראשונה שלהן. <b>טעות בלמידה</b> (בכל אחד מ-4 הסבבים): המילה נשארת באותו סבב וחוזרת בסוף הסבב עם משפט או שאלה אחרים, עד שעונים נכון; עוברים לסבב הבא רק כשכל המילים של הסבב נכונות.</p>
  <p><b>מילה עם כמה פירושים</b> – כל פירוש נלמד בנפרד.</p>`],
 journey:['🛤','המסלול של מילה','אמירנט',`<p><b>למידה (באותו יום) – 4 סבבים, כל סבב לכל המילים:</b></p><ol>${WLRN.map((r,i)=>`<li><b>סבב ${i+1} · ${r[0]}</b> – ${r[1]}</li>`).join('')}</ol>
  <p><b>חזרות – ${WNR} חזרות במרווחים שגדלים (אין חזרה שבה כותבים את המילה באנגלית). חזרה 1 מגיעה באותו יום, בסוף שלב החזרות (קבוצה שלא סיימת – למחרת):</b></p>
  <ol>${RVI.map(i=>`<li><b>חזרה ${i} · אחרי ${WREV[i][0]} · ${WREV[i][1]}</b> – ${WREV[i][2]}${i===WNR?' הצלחה = 🏆 נלמדה, וסימון ✓ במילון.':''}</li>`).join('')}</ol>
  <p>נכון = לחזרה הבאה · עם רמז (יש רק בחזרה 3) = אותה חזרה שוב · טעות = נשארת באותה חזרה, והיא תחזור מחר. האפשרויות בבחירה הן מילים אחרות שאת לומדת – כך לומדים להבחין ביניהן.</p>`],
 mywords:['📒','המילים שלי','אמירנט',`<p>כל המילים שלך, עם לשוניות: <b>לחזרה</b> (הגיע זמנן), <b>בלמידה</b>, <b>קשות</b>, <b>נלמדו</b>, <b>מחכות</b>. ליד כל מילה כתוב באיזו חזרה היא (חזרה 1–${WNR}) ומתי החזרה הבאה.</p>
  <p>לחיצה על מילה פותחת את העמוד שלה: מסלול החזרות ומתי הבאה, <b>היומן</b> (כל תרגול: מתי, איזה תרגיל, הצלחה / טעות / עם רמז), אחוז הצלחה, <b>המלצה אישית</b>, האסוציאציה (אפשר להחליף), משפט משלך (לא חובה), איפה פגשת אותה, ו"תרגול עכשיו".</p>
  <p>למטה בעמוד הרשימה: כמה מילים חדשות ביום.</p>`],
 basics:['🧱','יסודות','אמירנט',`<p>תרגילים מהספר "יסודות אנגלית" עם התשובות מהספר, ורשימות מילים (מילים מבלבלות, פעלים מורכבים, ביטויים…) שאפשר להוסיף ללמידה בלחיצה.</p>`],
 methods:['🧭','שיטות','אמירנט',`<p>השיטות מהספרים שלך, כל נושא בעמוד משלו: מבנה המבחן, עקרונות, איך פותרים כל סוג, מילות קישור, תחיליות וסופיות, וטכניקות זיכרון.</p>`],
 progress:['📊','ההתקדמות שלי','אמירנט',`<p>אחוז הצלחה וזמן ממוצע לכל סוג שאלה (מול היעד), מילים לפי חזרה, כמה חזרות מחכות בכל יום בשבוע הקרוב, למה את טועה בדרך כלל, ותוצאות הסימולציות.</p>`],
 dict:['📚','מילון אנגלית','המילון',`<ul><li><b>רמות וקבוצות</b> – 10 רמות, קבוצות של 50 מילים. סימון ✓ / ✗ לכל מילה.</li>
  <li><b>בוחן</b> – כותבים פירוש ובוחרים; קריאה או שמיעה. בוחן לפי סימון (✗ / לא סומנו / ✓).</li>
  <li><b>כרטיסיות</b> – מעבר מהיר על מילים.</li><li><b>🚗 מצב רכב</b> – הקראה ברצף להאזנה בנסיעה, סימון בכפתורי ההגה.</li>
  <li><b>מצב רץ</b> – כל מילה מוקראת כשעוברים אליה.</li><li><b>✍️ מילים לשיעור פרטי</b> – הרשימות השבועיות, וכתיבת משפטים עם בדיקה חכמה.</li>
  <li><b>היעד היומי</b> – 240 סימונים ביום.</li></ul>`]};
const PAGEHELP={amnw:[],start:['overview'],amq:[],amwl:[],home:['dict'],am:[],amqh:[],amu:[],amls:['lessons'],amw:['journey'],amwm:['mywords'],amwd:['mywords'],amm:['methods'],ammt:['methods'],amp:['progress','schedule']};
function amPageHelp(){if(S.screen==='amu')return [];return PAGEHELP[S.screen]||[]}
/* after drawing: the page's explanation boxes right under its title (💬 hides them) */
function amInjectHelp(){
  /* every explanation on a page goes into one "?" button in the top bar (a bottom sheet) – the page itself stays clean */
  if($('jhHelp'))return;
  const parts=[],T=x=>esc(String(x||'').replace(/\s+/g,' ').trim().slice(0,70));
  amPageHelp().filter(k=>AMHELP[k]).forEach(k=>{const [i,t,,b]=AMHELP[k];parts.push(`<h4>${i} ${t}</h4>${b}`)});
  app.querySelectorAll('.am-intro,.xhelp').forEach(e=>{parts.push(`<p>${e.innerHTML}</p>`);e.remove()});
  app.querySelectorAll('.am-ex').forEach(x=>{const b=x.closest('button');const h=b&&(b.querySelector('b')||b);const t=h?[...h.childNodes].filter(n=>n.nodeType===3||!n.classList||!n.classList.contains('am-ex')).map(n=>n.textContent).join(' '):'';parts.push(`<h4>${T(t)}</h4>${x.innerHTML}`);x.remove()});
  app.querySelectorAll('details.am-exb').forEach(d=>{const s=d.querySelector(':scope>summary');const t=s?s.textContent.replace(/^\s*הסבר\s*·?\s*/,''):'';const body=[...d.childNodes].filter(n=>n!==s).map(n=>n.nodeType===1?n.outerHTML:esc(n.textContent)).join('');parts.push((t.trim()?`<h4>${T(t)}</h4>`:'')+body);d.remove()});
  if(!parts.length)return;
  const nav=app.querySelector('.nav');if(!nav)return;
  const b=document.createElement('button');b.className='home-btn jh-q';b.id='pgHelp';b.textContent='?';b.setAttribute('aria-label','הסבר על העמוד');
  const h=app.querySelector('h1,h2');const title=h?h.textContent.replace(/\s+/g,' ').trim().slice(0,40):'הסבר';
  b.onclick=()=>amSheet(title,parts.join(''));(nav.querySelector('.nav-ic')||nav).appendChild(b)}
/* an explanation she closed stays closed next time */
function amHelpSeen(k){try{return (JSON.parse(LS.get('dictHelpSeen')||'{}'))[k]}catch(e){return false}}
function amHelpMark(k){try{const o=JSON.parse(LS.get('dictHelpSeen')||'{}');o[k]=1;LS.set('dictHelpSeen',JSON.stringify(o))}catch(e){}}
function amHelp(){const k=S.hk,H=AMHELP[k];
  const back=()=>go({screen:S.hfrom&&S.hfrom!=='amhelp'?S.hfrom:'am'});
  if(k==='all'){app.innerHTML=`<div class="screen am-scr am-m"><div class="nav"><button class="back" id="bk">חזרה</button>${HOME}</div>
      <div class="am-title"><span class="gi g-p">📖</span><div><h2>כל ההסברים</h2><p>הסברים כלליים. ההסבר של כל מסך מופיע בראש המסך עצמו.</p></div></div>
      ${(()=>{const used=new Set(Object.values(PAGEHELP).flat().concat('basics','flow'));const gen=Object.keys(AMHELP).filter(k=>!used.has(k));
                return gen.map(k=>{const [i,t,,b]=AMHELP[k];return `<div class="am-box am-help"><h4>${i} ${t}</h4>${b}</div>`}).join('')})()}</div>`;
    app.querySelectorAll('[data-hk]').forEach(b=>b.onclick=()=>{S.hk=b.dataset.hk;persist();draw();window.scrollTo(0,0)});
    $('bk').onclick=back;return}
  if(!H){const grp={};Object.entries(AMHELP).forEach(([kk,[i,t,g]])=>(grp[g]=grp[g]||[]).push([kk,i,t]));
    app.innerHTML=`<div class="screen am-scr"><div class="nav"><button class="back" id="bk">חזרה</button>${HOME}</div>
      <div class="am-title"><span class="gi g-p">i</span><div><h2>מדריך</h2><p>כל נושא בעמוד משלו – או הכול ברצף.</p></div></div>
      <button class="am-card2 g-p" data-hk="all"><span class="gi">📖</span><span class="grow"><b>כל ההסברים בעמוד אחד</b><small>כל הפונקציות ותהליך הלמידה, לקרוא ברצף</small></span></button>
      ${Object.entries(grp).map(([g,arr])=>`<p class="lbl">${g}</p>${arr.map(([kk,i,t])=>`<button class="am-card2 g-p" data-hk="${kk}"><span class="gi">${i}</span><span class="grow"><b>${t}</b></span></button>`).join('')}`).join('')}</div>`;
    $('bk').onclick=back;app.querySelectorAll('[data-hk]').forEach(b=>b.onclick=()=>{S.hk=b.dataset.hk;persist();draw();window.scrollTo(0,0)});return}
  app.innerHTML=`<div class="screen am-scr am-m"><div class="nav"><button class="back" id="bk">חזרה</button>${HOME}</div>
    <div class="am-title"><span class="gi g-p">${H[0]}</span><div><h2>${H[1]}</h2><p>${H[2]}</p></div></div>
    <div class="am-box am-help">${H[3]}</div>
    <button class="am-card2 g-p" id="hAll"><span class="gi">☰</span><span class="grow"><b>רשימת כל הנושאים</b></span></button>
    <button class="am-card2 g-p" data-hk="all"><span class="gi">📖</span><span class="grow"><b>כל ההסברים בעמוד אחד</b></span></button></div>`;
  app.querySelectorAll('[data-hk]').forEach(b=>b.onclick=()=>{S.hk=b.dataset.hk;persist();draw();window.scrollTo(0,0)});
  $('bk').onclick=back;$('hAll').onclick=()=>{S.hk='';persist();draw();window.scrollTo(0,0)}}

/* opening screen: choose the dictionary or the אמירנט app */
function startScreen(){try{if(GKEY())amLoad().then(()=>amWarmUp()).catch(()=>{})}catch(e){}const k=DW.filter(known).length,td=dayCount(dayKey()),due=wDue().length,nl=Math.max(0,wNPer()-wNewToday()),mi=AMD?Object.keys(AMD.q).filter(amMistDue).length:0;
  app.innerHTML=`<div class="screen st-screen">
    <div class="home-head"><div><h1>מה לומדים היום? 👋</h1><p id="syncState" class="sync-state ${SYNC.state}">${syncLabel()}</p></div>${RELOADBTN}</div>
    ${favCard()}
    <button class="st-app st-am" id="stAm"><span class="st-i">🎯</span><span class="st-t">הכנה לאמירנט</span><span class="st-d">${[due?due+' מילים לחזרה':'',nl?nl+' מילים חדשות':''].filter(Boolean).join(' · ')||'תרגול שאלות לפי השיטה'}</span>${AMEX?'<span class="st-x">הכנה למבחן: שאלות מהספרים לפי השיטה, חקירת כל טעות, ולמידת מילים פעילה עם חזרות בזמן הנכון.</span>':''}</button>
    <button class="st-app st-dict" id="stDict"><span class="st-i">📚</span><span class="st-t">מילון אנגלית</span><span class="st-d">${DW.length.toLocaleString()} פירושים · יודעת ${k.toLocaleString()} · היום ${td}</span>${AMEX?'<span class="st-x">כל 4,000+ המילים לפי רמות: בחנים, כרטיסיות, מצב רכב, סימון ✓/✗, ומילים לשיעור הפרטי עם כתיבת משפטים.</span>':''}</button>
  </div>`;
  $('stDict').onclick=()=>go({screen:'home'});favGoBind();$('stAm').onclick=()=>go({screen:'am'})}
function amHomeCard(){const due=wDue().length,nl=Math.max(0,wNPer()-wNewToday());
  const d=[due?due+' מילים לחזרה':'',nl?nl+' מילים חדשות':'אין מילים חדשות היום ✓'].filter(Boolean).join(' · ');
  return `<button class="item am-home" id="amGo"><span class="num">🎯</span><span class="grow"><span class="t">הכנה לאמירנט</span><br><span class="d">${d} · תרגול שאלות לפי השיטה</span></span><span class="chev" aria-hidden="true"><svg class="ai" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></span></button>`}
