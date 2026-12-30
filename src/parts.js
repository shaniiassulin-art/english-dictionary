/* ===== the daily journey in equal parts + notifications (Dec 30, her request) =====
   AMS.pn = {ts:['09:00',…],on,t} – the hours (one per part), synced, newest wins.
   AMS.pd[day] = {n,m,u:[ms per part],t} – how many parts the day has, minutes per part, time studied in each (merged: max per part).
   A part = an equal share of the day's required steps by time; the steps themselves and their order don't change – a part only says when to stop. */
const PTDEF=['09:00','11:30','14:00','16:30','19:00','21:30'];
const ptCfg=()=>AMS.pn&&Array.isArray(AMS.pn.ts)&&AMS.pn.ts.length?AMS.pn:{ts:PTDEF,on:0,t:0};
const ptMin=t=>+t.slice(0,2)*60+ +t.slice(3),ptT=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const ptNow=()=>{const d=new Date();let m=d.getHours()*60+d.getMinutes();return m<300?m+1440:m};
/* the day's required minutes: the plan's required steps, reviews by their real estimate, never under the daily goal */
function ptTotal(k){const P=(AMS.jp||{})[k];let s=0;if(P)P.b.filter(x=>!x.bo&&!x.x).forEach(x=>{let m=x.m||0;if(isRV(x)&&!x.done){const w=wDueR(x.k,0);m=Math.max(m,(w.length?revEst(w):0)+Math.round((x.used||0)/6e4))}else m=Math.max(m,x.done?Math.round((x.used||0)/6e4):0);s+=m});return Math.max(s,jrGoal(k))}
const ptUsed=k=>((AMS.tm||{})[k]||0)+((AMS.tx||{})[k]||0);
function ptSpread(n,m,ms){const u=Array(n).fill(0);for(let i=0;i<n&&ms>0;i++){u[i]=i===n-1?ms:Math.min(ms,m*6e4);ms-=u[i]}return u}
function ptDay(k=dayKey()){AMS.pd=AMS.pd||{};const n=ptCfg().ts.length;let D=AMS.pd[k];if(D&&D.n===n)return D;
  const m=Math.max(1,Math.ceil(ptTotal(k)/n)),ms=D?D.u.reduce((a,x)=>a+x,0):ptUsed(k);D=AMS.pd[k]={n,m,u:ptSpread(n,m,ms),t:amNow()};amSave();return D}
/* today's hours as the server divided them again after a missed part (localStorage dictPartH = {day,k,times}); otherwise the hours she set */
let PTH=(()=>{try{return JSON.parse(LS.get('dictPartH')||'null')}catch(e){return null}})(),PTHT=0;
const ptTimes=()=>{const T=ptCfg().ts;return ptCfg().on&&PTH&&PTH.day===dayKey()&&PTH.k===T.join()&&PTH.times.length===T.length?PTH.times:T};
function ptGot(r){if(!r||!Array.isArray(r.times))return r;const o=ptTimes().join();PTH={day:r.day,k:r.k,times:r.times};LS.set('dictPartH',JSON.stringify(PTH));if(o!==ptTimes().join()&&S.screen==='am'&&!$('amSheet')&&!$('ptEnd'))draw();return r}
const ptDone=(D,i)=>(D.u[i]||0)>=D.m*6e4-1;
const ptAll=k=>{const P=(AMS.jp||{})[k];return !!(P&&jrDone(P)&&jrMin(k)>=jrGoal(k))};
let PTA=(()=>{try{const a=(LS.get('dictPart')||'').split('|');return a[1]?[a[0],+a[1]]:null}catch(e){return null}})(),PTEND=null;
const ptSet=i=>{PTA=[dayKey(),i];LS.set('dictPart',PTA.join('|'))};
/* 'all' = the day's last notification: every part that is left, one after another, the end window only after the last */
let PTALL=LS.get('dictPartAll')||'';const ptIsAll=()=>PTALL===dayKey(),ptSetAll=y=>{PTALL=y?dayKey():'';LS.set('dictPartAll',PTALL)};
const ptOpen=D=>D.u.map((x,i)=>i).filter(i=>!ptDone(D,i)),ptLeft=(D,L)=>Math.max(0,Math.ceil(L.reduce((a,i)=>a+D.m*6e4-(D.u[i]||0),0)/6e4));
/* the part she is in: the one she opened, else the first that isn't done yet */
function ptCur(D){const k=dayKey();D=D||ptDay(k);if(PTA&&PTA[0]===k&&PTA[1]<D.n&&!ptDone(D,PTA[1]))return PTA[1];
  const L=ptOpen(D);return L.length?L[0]:-1}
/* called from the study clock (every 15 s of real study) */
function ptTick(ms){const D=ptDay(),i=ptCur(D);if(i<0)return;if(!(PTA&&PTA[0]===dayKey()&&PTA[1]===i))ptSet(i);const was=ptDone(D,i);D.u[i]=(D.u[i]||0)+ms;if(!was&&ptDone(D,i)){D.t=amNow();amSave();ptPost();const L=ptOpen(D);if(ptIsAll()&&L.length){ptSet(L[0]);amToast(`✓ חלק ${i+1} הושלם – ממשיכים לחלק ${L[0]+1}`)}else{PTEND=i;ptAsk()}}ptChip()}
/* time studied on the widget: fills the open parts in order, no end window */
function ptAdd(ms){const D=ptDay();for(let g=0;ms>0&&g<D.n;g++){const i=ptCur(D);if(i<0){D.u[D.n-1]=(D.u[D.n-1]||0)+ms;break}const a=Math.min(ms,Math.max(1,D.m*6e4-(D.u[i]||0)));D.u[i]=(D.u[i]||0)+a;ms-=a}D.t=amNow()}
/* the end of a part never cuts a question: the window waits for the next question / page */
const ptMid=()=>(S.screen==='amwl'&&WS&&WS.i<(WS.list||[]).length)||(S.screen==='amq'&&AQ&&!AQ.fin&&AQ.i<AQ.ids.length);
function ptAsk(fromDraw){if(PTEND==null||$('ptEnd'))return;if(ptMid()&&(!fromDraw||(S.screen==='amwl'?WS.res:(AQ.st&&AQ.st[AQ.i]||{}).done)))return;
  const i=PTEND,D=ptDay(),T=ptTimes();PTEND=null;const nx=D.u.findIndex((x,j)=>!ptDone(D,j)),d=document.createElement('div');d.id='ptEnd';d.className='am-cf';
  const later=nx>=0&&ptMin(T[nx])>ptNow();
  d.innerHTML=`<div class="am-cf-box pt-end" role="dialog" aria-modal="true" aria-label="סיום חלק"><span class="pt-ok">✓</span><h3>${nx<0?'סיימת את כל החלקים של היום 🎉':`סיימת את חלק ${i+1} מתוך ${D.n}`}</h3><p>${nx<0?'כל הזמן של המסע היומי הושלם.':later?`החלק הבא: חלק ${nx+1} · בשעה ${T[nx]}`:`נשאר עוד חלק ${nx+1} – אפשר עכשיו או אחר כך.`}</p><button class="btn" id="ptStop">לסיים כאן</button><button class="btn secondary" id="ptGo">${nx<0?'להמשיך ללמוד':'להמשיך לחלק הבא'}</button></div>`;
  document.body.appendChild(d);$('ptGo').onclick=()=>{d.remove();if(nx>=0)ptSet(nx);ptChip()};
  $('ptStop').onclick=()=>{d.remove();if(nx>=0)PTA=null,LS.set('dictPart','');if(S.screen!=='am')amGoHome();else draw()}}
/* minutes left in the part, beside the page's title line while studying */
function ptChip(){const e=$('app')&&$('app').querySelector('.am-bar');let c=$('ptChip');if(!e||!['amwl','amq'].includes(S.screen)||(AQ&&S.screen==='amq'&&AQ.mode==='exam')){if(c)c.remove();return}
  const D=ptDay(),i=PTA&&PTA[0]===dayKey()&&PTA[1]<D.n?PTA[1]:ptCur(D);if(i<0){if(c)c.remove();return}const L=ptIsAll()?ptOpen(D):[],l=Math.max(0,Math.ceil((D.m*6e4-(D.u[i]||0))/6e4));
  if(!c||!e.contains(c)){if(c)c.remove();c=document.createElement('span');c.id='ptChip';c.className='pt-chip';e.appendChild(c)}setTxt(c,L.length>1?`${L.length} חלקים · עוד ${ptLeft(D,L)} דק׳`:l?`חלק ${i+1} · עוד ${l} דק׳`:`חלק ${i+1} ✓`)}
/* the strip on the journey page */
function ptHub(k){if(k!==dayKey())return '';if(ptCfg().on&&Date.now()-PTHT>6e4){PTHT=Date.now();ptPost()}const D=ptDay(k),T=ptTimes(),c=ptAll(k)?-1:ptCur(D),L=ptIsAll()?ptOpen(D):[];
  return `<button class="pt-strip" id="ptOpen" aria-label="חלקי היום וההתראות"><span class="pt-h"><b>${c<0?'כל החלקים הושלמו ✓':L.length>1?`נשארו ${L.length} חלקים · ${ptLeft(D,L)} דק׳`:`חלק ${c+1} מתוך ${D.n} · ${D.m} דק׳`}</b><span>🔔 ${ptCfg().on?'שעות והתראות':'להפעיל התראות'}</span></span><span class="pt-row">${T.map((t,i)=>{const p=Math.min(1,(D.u[i]||0)/(D.m*6e4));return `<span class="${ptDone(D,i)?'done':i===c?'on':''}"><i><u style="width:${Math.round(p*100)}%"></u></i><small>${t}</small></span>`}).join('')}</span></button>`}
const ptBtn=k=>{if(k!==dayKey()||ptAll(k))return '';const D=ptDay(k),c=ptCur(D);return c<0?'':ptIsAll()&&ptOpen(D).length>1?' · כל החלקים שנשארו':` · חלק ${c+1}`};
/* ---- notifications ---- */
const PTIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),PTAPP=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const ptCan=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const ptReq=async b=>{const r=await fetch('/api/push',b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{cache:'no-store'});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.err||'http '+r.status);return j};
const ptBody=()=>{const D=ptDay(),k=dayKey();return {cfg:{ts:ptCfg().ts,on:!!ptCfg().on,t:ptCfg().t||1,tz:Intl.DateTimeFormat().resolvedOptions().timeZone},state:{day:k,done:D.u.map((x,i)=>ptAll(k)||ptDone(D,i)?1:0),m:D.m}}};
let PTP=0;function ptPost(){if(!ptCfg().on)return;clearTimeout(PTP);PTP=setTimeout(()=>{ptReq(ptBody()).then(ptGot).catch(()=>{})},800)}
const ptSub=async()=>{if(!ptCan())return null;const r=await navigator.serviceWorker.getRegistration('/');return r?r.pushManager.getSubscription():null};
const ptKey=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function ptEnable(){const p=await Notification.requestPermission();if(p!=='granted')throw new Error('denied');
  const [{key}]=await Promise.all([ptReq(),navigator.serviceWorker.register('/sw.js',{scope:'/'})]);const r=await navigator.serviceWorker.ready;
  let s=await r.pushManager.getSubscription();if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ptKey(key)});
  AMS.pn={...ptCfg(),on:1,t:amNow()};amSave();await ptReq({sub:s.toJSON(),...ptBody()});return s}
const ptErr=e=>{const m=String(e&&e.message||e);return m==='denied'?'ההתראות חסומות לאתר הזה. באייפון: הגדרות ← התראות ← אמירנט ← לאפשר התראות.':'לא הצליח ('+m+'). נסי שוב בעוד רגע.'};
async function ptSheet(){const C=ptCfg(),n=C.ts.length,on=await ptSub().catch(()=>null),D=ptDay();let ts=C.ts.slice();
  const row=()=>ts.map((t,i)=>`<label class="pt-t"><span>חלק ${i+1}</span><input type="time" step="300" value="${t}" data-ptt="${i}"></label>`).join('');
  amSheet('חלקי היום והתראות',`<p>המסע היומי מתחלק לחלקים שווים. בכל חלק ממשיכים מהמקום שבו עצרת, וכשהזמן שלו נגמר מופיעה הודעה שאפשר לעצור.</p>
    <div class="pt-n"><b>כמה חלקים ביום</b><span><button class="home-btn" id="ptMinus" aria-label="פחות">−</button><b id="ptN">${n}</b><button class="home-btn" id="ptPlus" aria-label="יותר">+</button></span></div><p class="hint" id="ptM" style="margin:0"></p>
    <div class="pt-ts" id="ptTs">${row()}</div><button class="btn" id="ptSave">לשמור את השעות</button>
    <h4>🔔 התראות במכשיר הזה</h4><p id="ptMsg">${on&&C.on?'✓ ההתראות פועלות. בכל שעה תגיע התראה על החלק הראשון שעוד לא בוצע. אם פספסת חלק, הזמן שנשאר עד השעה האחרונה מתחלק מחדש שווה בשווה בין החלקים שלא בוצעו. בשעה האחרונה – התראה על כל מה שנשאר.':!ptCan()?(PTIOS&&!PTAPP()?'ההתראות עובדות רק כשפותחים את האתר מהאייקון שבמסך הבית.':PTIOS?'האייקון שבמסך הבית נוצר לפני שהיו התראות. צריך למחוק אותו, לפתוח את האתר בספארי, ללחוץ שיתוף ← הוספה למסך הבית, ולהיכנס מהאייקון החדש. ההתקדמות שלך שמורה בחשבון. (צריך iOS 16.4 ומעלה)':'הדפדפן הזה לא תומך בהתראות.'):'לחיצה אחת, ואז "אפשר" בחלון של הטלפון.'}</p>
    ${ptCan()?(on&&C.on?'<button class="btn secondary" id="ptTest">לשלוח התראה לניסיון</button><button class="btn secondary" id="ptOff">לכבות את ההתראות</button>':'<button class="btn" id="ptOn">🔔 להפעיל התראות</button>'):''}`);
  const tot=Math.max(D.m*D.n,1),info=()=>{setTxt($('ptN'),String(ts.length));setTxt($('ptM'),`כל חלק: בערך ${Math.ceil(tot/ts.length)} דקות היום`)},re=()=>{$('ptTs').innerHTML=row();info();bind()};
  const bind=()=>document.querySelectorAll('[data-ptt]').forEach(e=>e.onchange=()=>{if(e.value)ts[+e.dataset.ptt]=ptT(Math.round(ptMin(e.value)/5)*5%1440)});
  const num=q=>{q=Math.min(10,Math.max(2,q));if(q===ts.length)return;const a=ptMin(ts[0]),b=Math.max(ptMin(ts[ts.length-1]),a+60);ts=Array.from({length:q},(_,i)=>ptT(Math.round((a+(b-a)*i/(q-1))/5)*5));re()};
  info();bind();$('ptMinus').onclick=()=>num(ts.length-1);$('ptPlus').onclick=()=>num(ts.length+1);const msg=t=>setTxt($('ptMsg'),t);
  const save=()=>{ts=ts.slice().sort();AMS.pn={ts,on:ptCfg().on,t:amNow()};PTA=null;LS.set('dictPart','');ptDay();amSave();ptPost()};
  $('ptSave').onclick=()=>{save();const s=$('amSheet');if(s)s.remove();amToast('✓ השעות נשמרו');if(S.screen==='am')draw()};
  const go=(id,f)=>{const b=$(id);if(b)b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){msg(ptErr(e))}b.disabled=false}};
  go('ptOn',async()=>{msg('⏳ מפעילה…');const p=ptEnable();ts=ts.slice().sort();if(ts.join()!==ptCfg().ts.join())AMS.pn={...ptCfg(),ts,t:amNow()};await p;if(S.screen==='am')draw();await ptSheet()});
  go('ptTest',async()=>{const s=await ptSub();const r=await ptReq({sub:s.toJSON(),test:1});msg(r.ok?'נשלחה – היא אמורה להופיע תוך כמה שניות.':'שירות ההתראות של הטלפון לא קיבל את ההודעה ('+r.status+').')});
  go('ptOff',async()=>{const s=await ptSub();if(s){await ptReq({sub:s.toJSON(),off:1}).catch(()=>{});await s.unsubscribe()}if(S.screen==='am')draw();await ptSheet()})}
/* opened from a notification: ?part=<n> (a closed app) or a message from sw.js (an open one) */
function ptEnter(v){S.jday=null;const D=ptDay(),i=+v-1;ptSetAll(v==='all');if(i>=0&&i<D.n&&!ptDone(D,i))ptSet(i);else{PTA=null;LS.set('dictPart','')}const s=$('amSheet');if(s)s.remove();const e=$('ptEnd');if(e)e.remove();PTEND=null;
  /* already in the middle of studying: stay on the question, only the part changes */
  if(ptMid()&&((S.screen==='amwl'&&WS.jr)||(S.screen==='amq'&&AQ.jr)))return ptChip();
  if(['amq','amwl'].includes(S.screen))amGoHome();if(S.screen==='am')draw();else go({screen:'am'});ptAuto()}
/* the notification goes straight into the work (Dec 30, her request): the same as tapping ▶, and on the new-words page also its own button (sorting / learning).
   Waits (up to 4 s) for the first sync, so it goes on from where another device stopped; any tap of hers meanwhile cancels it. */
let PTAU=0;function ptAuto(){const me=++PTAU,t0=Date.now(),stop=()=>{PTAU++};addEventListener('pointerdown',stop,{once:true,capture:true});
  const f=()=>{if(me!==PTAU)return;if(Date.now()-t0>9000)return removeEventListener('pointerdown',stop,true);
    if(S.screen==='am'){const busy=!['ok','error'].includes(SYNC.state)&&Date.now()-t0<4000,b=$('jrGo');if(busy||!AMD)return setTimeout(f,150);if(!b)return;b.click();return setTimeout(f,250)}
    if(S.screen==='amnw'){const b=$('jsGo')||$('nwGo');if(!b)return setTimeout(f,250);b.click()}
    removeEventListener('pointerdown',stop,true)};setTimeout(f,150)}
(function(){
  const d0=draw;draw=function(){const r=d0.apply(this,arguments);try{ptChip();ptAsk(1)}catch(e){console.warn('parts',e)}return r};
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#ptOpen'))ptSheet()});
  const q=new URLSearchParams(location.search),v=q.get('part');if(v){q.delete('part');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash);
    const f=()=>window.BOOTED&&typeof amLoad==='function'?amLoad().then(()=>ptEnter(v)).catch(()=>go({screen:'am'})):setTimeout(f,60);f()}
  if('serviceWorker' in navigator){navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.part)amLoad().then(()=>ptEnter(e.data.part))});
    /* a device that has notifications on renews its registration and today's state on every open (iPhone may replace the address) */
    setTimeout(async()=>{try{const s=await ptSub();if(s&&ptCfg().on&&Notification.permission==='granted'){await amLoad();await ptReq({sub:s.toJSON(),...ptBody()}).then(ptGot)}}catch(e){}},6000)}
})();
