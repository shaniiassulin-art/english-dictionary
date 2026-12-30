/* ===== the iPhone widget and its page (tab "ווידגט") (Dec 30, her requests) =====
   The daily journey keeps its own order; the widget has an order of its own over the SAME words: choosing reviews → sorting (site) → the choosing rounds of the new words
   → typing: the new words' typed rounds and the typed reviews (site) → the reviews of today's new words only (site). What is done in one place is done in the other.
   The widget (in the Claude app) asks only choosing questions. The site prepares them and sends them to /api/widget (today and the next 2 days); the answers wait there
   and are graded here by the normal rules (wAfter). AMS.wga[<question id>] = time an answer was taken in (synced – never graded twice).
   Widget rounds: 1 = the Hebrew sentence (learning round 3), 2 = the English sentence (learning round 4); w.wc = those passed before the typed rounds. */
/* Dec 31 (her request): the widget is OFF – its tab is grey, its page only says so, nothing is sent, taken in or shared, and the journey ignores what was done there. window.WGON=1 (set before this file runs, or here) turns everything back on; the server has the same switch (WGOFF_S in core.mjs) */
if(window.WGON==null)window.WGON=0;try{if(localStorage.getItem('dictWgOn')==='1')window.WGON=1}catch(e){}
const wAmer=w=>['hecl','mc'].includes(WPATH[w.st])&&!wLrnToday(w);
const wgRevs=()=>wDue().filter(wAmer),wgNwR=()=>wDue().filter(wLrnToday),wgTyR=()=>wDue().filter(w=>!wAmer(w)&&!wLrnToday(w));
/* choosing rounds already passed (0–2) · does the word still wait for typing */
const wgR=w=>{const l=lrOf(w);return l>=5?2:l===4?1:l===3?0:Math.min(2,w.wc||0)},wgTy=w=>lrOf(w)<3;
/* time studied on the widget: fills the day's open parts in order, no end window */
function ptAdd(ms){const D=ptDay();for(let g=0;ms>0&&g<D.n;g++){const i=ptCur(D);if(i<0){D.u[D.n-1]=(D.u[D.n-1]||0)+ms;break}const a=Math.min(ms,Math.max(1,D.m*6e4-(D.u[i]||0)));D.u[i]=(D.u[i]||0)+a;ms-=a}D.t=amNow()}
/* one question for both places (Dec 30, her report – "no sync"): a question that was made for a word – sentence, options, their order – is kept (this device + the
   server, which keeps the first one) and the site's own round shows exactly it (wgSeed); a review answered in the site leaves the widget at once (wgOff) */
const WGC={},WGCS=pObj('wgq',WGC,null);let WGBUSY=0,WGT=0,WGLAST='';
const wgId=(k,w)=>{const L=w.log||[],t=L.length?L[L.length-1][0]:0;return fnv(k)+'-'+w.st+'-'+(t%1e9).toString(36)};
/* one question from what is ready at once (no Gemini), worked out on a copy of the word – nothing is saved. R = learning round 1|2 (0 = a review), skip = sentences not to use */
function wgMake(k,keys,R,skip){const w0=AMS.w[k],real=WS,rb=BQ,j0=JVR,w=JSON.parse(JSON.stringify(w0));let it=null;
  if(skip&&skip.length){w.used=(w.used||[]).concat(skip);delete w.rv;delete w.rvh}
  const sw=!R&&real&&real.mode==='rev'&&!real.perWord&&real.opts&&(real.opts[k]||[]).length===4?real.opts[k].slice():null;/* options the site already has for it */
  AMS.w[k]=w;JVR=true;window.WGB=1;WS=R?{mode:'r2',step:'recall',perWord:1,round:R+2,phase:R===1?'he':'mc',t0:-1,i:-1,list:keys,all:keys,pool:keys,res:null,opts:{},hint:0}:{mode:'rev',step:'recall',t0:-1,i:-1,list:keys,res:null,re:[],opts:sw?{[k]:sw}:{},hint:0};
  try{let t=R?(R===1?wPick(w,1):'mc'):wTask(w),en='',he='',q='',src='',lab='';
    if(t==='hecl'){const h=wHeRev(w);if(h&&h.he&&/_{3,}/.test(h.he)){q=h.he;en=h.en||'';src=h.src||'';lab=h.lab||''}else t='mc'}
    if(t==='mc'){const r=wRevSent(w);if(r&&r.en){en=r.en;q=blankOut(en,w.e);he=r.he||'';src=r.src||'';lab=r.lab||''}}
    if(q&&en){try{heClashFix(w);wFormFix(w,en)}catch(e){}const O=wOpts(w).slice(0,4),lb=wOptLab(w,en),o=O.map(x=>lb(x)),a=O.indexOf(w.e);
      if(a>=0&&O.length===4&&new Set(o.map(x=>x.toLowerCase())).size===4)it={k,s:w.st,t:t==='hecl'?'he':'en',q:q.replace(/_{3,}/g,'____'),o,w:O,a,en,he,e:w.e,m:w.h,kn:w.kn?1:0,src,lab,hs:t==='hecl'?'he:'+q:''}}
  }catch(e){console.warn('widget question',e)}finally{WS=real;BQ=rb;JVR=j0;window.WGB=0;AMS.w[k]=w0}
  return it}
/* a widget is small: a sentence up to 90 letters when there is one, never over 120 (then the word is asked in the site) */
function wgShort(k,keys,R,skip){const sk=(skip||[]).slice();let best=null;for(let i=0;i<5;i++){const it=wgMake(k,keys,R,sk);if(!it)break;if(!best||it.q.length<best.q.length)best=it;if(it.q.length<=90)break;const n=sk.length;[it.en,it.hs].forEach(x=>{if(x&&!sk.includes(x))sk.push(x)});if(sk.length===n)break}return best&&best.q.length<=120&&best.o.every(x=>x.length<=22)?best:null}
function wgItem(k,keys){const w=AMS.w[k];if(!w)return null;const id=wgId(k,w),c=WGC[id];/* the word on screen in the site: what she sees there is the question */
  const on=S.screen==='amwl'&&WS&&WS.mode==='rev'&&!WS.perWord&&WS.list&&WS.list[WS.i]===k&&!WS.res&&WS.view==null,dif=c&&on&&WS.opts&&(WS.opts[k]||[]).length===4&&WS.opts[k].join('|')!==c.w.join('|'),bad=c&&!wgGood(c,w);
  if(c&&!dif&&!bad)return c;const it=wgShort(k,keys,0);if(it){it.i=id;it.t0=Date.now();if(on||bad)it.f=1;WGC[id]=it;WGCS.save()}else if(bad)delete WGC[id];return it}
/* a question is no longer good once its sentence was used up or reported */
const wgGood=(it,w)=>{const U=w.used||[],B=w.bads||[];return !(it.en&&(U.includes(it.en)||B.includes(it.en))||it.t==='he'&&(U.includes(it.hs||'he:'+it.q)||U.includes('he:'+it.q.replace(/_{3,}/g,'_____'))))};
/* the ready question of a word in the round that is open in the site: reviews, and learning rounds 3 / 4 (= the widget's rounds 1 / 2) */
function wgOf(k){if(!WGON)return null;const w=AMS.w[k];if(!w||!WS)return null;let it=null;
  if(WS.mode==='rev'&&WS.step==='recall'&&!WS.perWord&&!(WS.re||[]).includes(k)&&w.st>=1&&w.st<WMAST&&lrOf(w)>=5)it=WGC[wgId(k,w)];
  else if(WS.perWord&&WS.mode==='r2'&&WS.round>2){const R=WS.round-2,g=fnv(k)+'-L'+R+'-'+((w.add||0)%1e9).toString(36),V=WGC[g+'|'+(w.used||[]).length];if(Array.isArray(V)&&V.length)it=V[Object.keys(AMS.wga||{}).filter(i=>i.startsWith(g+'_')).length%V.length]}
  return it&&Array.isArray(it.w)&&it.w.length===4&&wgGood(it,w)?it:null}
/* puts it on screen; a word that is already on screen keeps what it shows */
function wgSeed(){if(JVR||!WS||!WS.list||WS.res)return;const k=WS.list[WS.i],w=AMS.w[k],tag=WS.t0+'|'+(WS.round||0)+'|'+WS.i+'|'+k;if(!w||WS.sdT===tag)return;const sh=WS.shown&&WS.shown.k===k;WS.sdT=tag;WS.sd=null;if(sh)return;const it=wgOf(k);if(!it)return;
  const he=it.t==='he';WS.opts=WS.opts||{};WS.opts[k]=it.w.slice();
  if(he){const q=it.q.replace(/_{3,}/g,'_____');WS.sd={k,task:'hecl',he:q,en:it.en||'',src:it.src||'bank',lab:it.lab||''};if(wHeSent(w)!==q)w.rvh={he:q,en:it.en||'',src:WS.sd.src,lab:WS.sd.lab,g:1}}
  else{const tg=(wSM(w)||{}).tag;if(tg==null)return;WS.sd={k,task:'mc'};if(!(w.rv&&w.rv.st===tg&&w.rv.en===it.en))w.rv={st:tg,en:it.en,he:it.he||'',src:it.src||'bank',lab:it.lab||''};if(it.he)TRC[it.en.toLowerCase()]=TRC[it.en.toLowerCase()]||{h:it.he,src:'הספר'};WS.cur=Object.assign({k},w.rv)}}
const wgSd=w=>WS&&!WS.res&&WS.sd&&WS.sd.k===wK(w)?WS.sd:null;
/* ---- an answer given in the site leaves the widget at once ---- */
/* WGOK = in this visit the account was read and the widget got its questions. Before that this device may hold old or no data (a browser with empty storage), and must not replace the widget's questions */
let WGOK=false,WGOFF=(()=>{try{const a=JSON.parse(LS.get('dictWgOff')||'null');return a&&a.day===dayKey()?a.ids:[]}catch(e){return []}})(),WGOT=0,WGFULL=0,WGPB=0;
const wgOffSave=()=>LS.set('dictWgOff',JSON.stringify({day:dayKey(),ids:WGOFF}));
function wgOffBody(){const D=ptDay();if(!WGOK)return JSON.stringify({off:{day:dayKey(),ids:WGOFF.slice(-300),n:D.n,m:D.m,u:D.u}});const nd=wgRevs().filter(w=>!WGC[wgId(wK(w),w)]).length;const o={day:dayKey(),ids:WGOFF.slice(-300),n:D.n,m:D.m,u:D.u,rev:wgNwR().length,na:nd,nar:nd};if(WGP&&WGP.ty!=null){o.typ=WGP.ty+wgTyR().length;o.tn=WGP.ty}return JSON.stringify({off:o})}
async function wgOff(){WGOT=0;if(!WGON||!window.BOOTED||!AMD||JVR)return;if(WGPB||WGBUSY){WGOT=setTimeout(wgOff,700);return}
  if(WGFULL){if(!WGOK)return;/* the next wgSync sends everything */WGFULL=0;try{await wgPub([]);WGOFF=[];wgOffSave()}catch(e){WGFULL=1}return}
  const n=WGOFF.length;if(!n)return;try{const r=await fetch('/api/widget',{method:'POST',headers:{'content-type':'application/json'},body:wgOffBody(),keepalive:true});if(r.ok){WGOFF=WGOFF.slice(n);wgOffSave()}}catch(e){}}
{const a0=wAfter;wAfter=function(w,ok){if(!WGON)return a0.apply(this,arguments);const live=!JVR&&WS&&!WS.wgA&&wLive(w),rv=live&&WS.mode==='rev'&&!WS.perWord,id=rv?wgId(wK(live),live):'';const r=a0.apply(this,arguments);
  if(live){try{if(id){if(!WGOFF.includes(id))WGOFF.push(id);wgOffSave()}else WGFULL=1;if(!WGOT)WGOT=setTimeout(wgOff,id?300:2500)}catch(e){}}return r}}
/* the new words' choosing rounds: per word and round up to 3 different questions, so a miss comes again with another sentence (the server keeps the order) */
const wgNew=()=>((AMS.jp||{})[dayKey()]||{b:[]}).b.filter(x=>x.k==='new'&&!x.done&&!x.bo);
let WGNQ=new Set();/* new words with no ready question for the widget: they go straight to the typing */
async function wgLearn(){const G=[],nq=new Set();let sort=0,ty=0,t=Date.now();
  for(const x of wgNew()){if(!Array.isArray(x.ws)){sort+=x.n||JNEW;continue}
    const ns=jsToSort(x).length;sort+=ns;const P=jnPend(x).filter(k=>!ns||(AMS.w[k]||{}).st>=1);
    for(const k of P){const w=AMS.w[k],g0=G.length;let bad=0;for(const R of [1,2]){if(wgR(w)>=R)continue;const g=fnv(k)+'-L'+R+'-'+((w.add||0)%1e9).toString(36),ck=g+'|'+(w.used||[]).length;let V=WGC[ck];
        if(!V){V=[];const g1=R===2&&WGC['v1|'+k]||[];for(const n1 of g1.length>1?[3,1]:[3]){if(V.length)break;const sk=g1.slice(0,n1).map(v=>v.en);for(let n=0;n<3;n++){const it=wgShort(k,x.ws,R,sk);if(!it||V.some(v=>v.q===it.q))break;V.push(it);sk.push(it.en);if(it.hs)sk.push(it.hs)}}
          if(V.length)WGC[ck]=V;if(R===1)WGC['v1|'+k]=V;WGCS.save()}
        if(!V.length)bad=1;else G.push({g,b:Object.keys(AMS.wga||{}).filter(i=>i.startsWith(g+'_')).length,r:R,n:w.st>=1?0:1,ty:wgTy(w)?1:0,v:V});
        if(Date.now()-t>30){await new Promise(r=>setTimeout(r,15));t=Date.now()}}
      if(bad||G.length>60){G.length=g0;nq.add(k)}if(G.length===g0&&wgTy(w))ty++}}
  WGNQ=nq;return {G,sort,ty}}
async function wgItems(){const T=dayKey(),end=wNextMorning()+2*DAY,L=Object.values(AMS.w).filter(w=>w&&w.st>=1&&w.st<WMAST&&lrOf(w)>=5&&w.due<end&&['hecl','mc'].includes(WPATH[w.st])).sort((a,b)=>a.due-b.due),keys=L.map(w=>wK(w)),out=[];let t=Date.now();
  for(const k of keys){const w=AMS.w[k];if(!w)continue;const it=wgItem(k,keys);if(it)out.push(Object.assign({d:w.due<wNextMorning()?(wLrnToday(w)?dayKey(wNextMorning()+36e5):T):dayKey(w.due)},it))/* today's new words are reviewed in the site, as the last step */;if(Date.now()-t>30){await new Promise(r=>setTimeout(r,15));t=Date.now()}if(out.length>=160)break}
  return out}
/* an answer given on the widget, graded as if it was given here at that time */
function wgApply(x){AMS.wga=AMS.wga||{};if(AMS.wga[x.i])return 0;const it=x.q||{},k=it.k,w=AMS.w[k],t=Math.min(amNow(),+x.t||amNow()),day=dayKey(t),ms=Math.max(0,Math.min(6e4,+x.ms||0));AMS.wga[x.i]=t;
  const P=AMS.jp&&AMS.jp[day]||(day===dayKey()?jrPlan(day):null),R=+it.r||0,st=P&&(R?P.b.find(b=>b.k==='new'&&(b.ws||[]).includes(k))||P.b.find(b=>b.k==='new'):P.b.find(b=>b.k==='rev'));
  AMS.tm=AMS.tm||{};AMS.tm[day]=(AMS.tm[day]||0)+ms;if(st)st.used=(st.used||0)+ms;if(day===dayKey())ptAdd(ms);
  if(!w||(R?wgR(w)!==R-1||w.st>=WMAST||String(x.i).split('-L')[0]!==fnv(k)||!String(x.i).includes('-'+((w.add||0)%1e9).toString(36)+'_'):wgId(k,w)!==x.i))return 1;/* already answered here meanwhile: only the time counts */
  const real=WS,ok=+x.c===+it.a,he=it.t==='he';
  WS={wgA:1,...(R?{mode:'r2',perWord:1,round:R+2,phase:R===1?'he':'mc'}:{mode:'rev'}),step:'recall',t0:t,i:0,list:[k],re:[],opts:{},hint:0,jr:st?st.id:null,res:{ok,typed:(it.w||[])[x.c],opts:it.w,en:it.en,he:he?it.q.replace(/_{3,}/g,'_____'):it.he,task:he?'hecl':'mc',st0:w.st}};
  try{wAfter(w,ok);const w2=wLive(w),L=w2.log||[],d=amNow()-t,U=w2.used||[];if(L.length)L[L.length-1][0]=t;if(w2.due>amNow())w2.due-=d;
    w2.used=U.filter(u=>u!==it.en).concat(it.en).slice(-24);delete WS.res.snap;try{jvAdd(k,WS.res,'','')}catch(e){}}
  finally{WS=real;if(R)wSave()}
  /* an open review here: the word leaves what is still ahead */
  if(WS&&(R?WS.perWord&&WS.round===R+2:WS.mode==='rev'&&!WS.perWord)&&Array.isArray(WS.list)&&(!R||lrOf(AMS.w[k])!==R+2)){const from=WS.i+(WS.res?1:0),i=WS.list.indexOf(k,from);if(i>=0){WS.list.splice(i,1);wSave()}}
  return 1}
let WGP=null;/* what was sent last */
async function wgPub(ack){WGPB++;try{return await wgPub0(ack)}finally{WGPB--}}
async function wgPub0(ack){const D=ptDay(),k=dayKey(),items0=await wgItems(),L=await wgLearn(),items=items0.filter(x=>AMS.w[x.k]&&wgId(x.k,AMS.w[x.k])===x.i),am=wgRevs().length,na=Math.max(0,am-items.filter(x=>x.d===k).length),
    pub={items,L:L.G,sort:L.sort,na,nar:na,typ:L.ty+wgTyR().length,tn:L.ty,rev:wgNwR().length,n:D.n,m:D.m,day:k,u:D.u,ts:ptCfg().ts,tz:Intl.DateTimeFormat().resolvedOptions().timeZone};
  const sg=fnv(JSON.stringify([items.map(x=>x.i+x.d+(x.f||'')),L.G.map(x=>x.g+x.b+x.v.length+x.n),L.sort,pub.na,pub.nar,pub.typ,pub.tn,pub.rev,pub.u.map(x=>Math.round(x/6e4)),pub.n,pub.m,k]));if(!ack.length&&sg===WGLAST){WGP={t:Date.now(),na,ty:L.ty};return}
  const r=await fetch('/api/widget',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ack,pub})});if(!r.ok)throw new Error('http '+r.status);const jr=await r.json().catch(()=>({}));
  items.forEach(x=>{if(WGC[x.i])delete WGC[x.i].f});/* the server already had this question (from another device / before a reload): its version is the one */(jr.keep||[]).forEach(o=>{const w=AMS.w[o.k];if(w&&wgGood(o,w)&&Array.isArray(o.w)&&o.w.length===4)WGC[o.i]=Object.assign({},o,{hs:o.t==='he'?'he:'+o.q:'',t0:Date.now()})});
  {const now=new Set(items.map(x=>x.i));for(const i in WGC)if(!Array.isArray(WGC[i])&&!now.has(i)&&!((WGC[i].t0||0)>Date.now()-3*DAY))delete WGC[i];const V=Object.keys(WGC).filter(i=>Array.isArray(WGC[i]));if(V.length>300)V.slice(0,V.length-300).forEach(i=>delete WGC[i])}WGCS.save();
  WGLAST=sg;WGP={t:Date.now(),na,ty:L.ty};LS.set('dictWgT',String(WGP.t))}
let WGERR='';
async function wgSync(force){if(!WGON)return true;if(WGBUSY||(!force&&Date.now()-WGT<45e3)||!AMD||!window.BOOTED||SYNC.state!=='ok'||JVR)return;WGBUSY=1;WGT=Date.now();
  try{const r=await fetch('/api/widget?take=1',{cache:'no-store'});if(!r.ok)return;const j=await r.json(),A=(j.answers||[]).sort((a,b)=>a.t-b.t);let n=0;
    for(const x of A)n+=wgApply(x);
    if(n){const t0=amNow()-8*DAY;for(const q in AMS.wga)if(AMS.wga[q]<t0)delete AMS.wga[q];AMS.t=amNow();const P=(AMS.jp||{})[dayKey()],s=P&&P.b.find(b=>b.k==='rev'&&!b.bo);if(P)P.t=amNow();
      if(s&&!s.done&&!(WS&&WS.jr===s.id&&WS.i<WS.list.length)&&!wDue().length)jrFinish(s.id);wgNew().forEach(x=>{if(Array.isArray(x.ws)&&x.d>=x.n&&!jsNeed(x)&&!jnPend(x).length&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length))jrFinish(x.id)});amSave();amToast(n===1?'✓ נקלטה תשובה מהווידגט':`✓ נקלטו ${n} תשובות מהווידגט`);
      if(S.screen==='am'||S.screen==='wgt'||(S.screen==='amwl'&&!(WS&&WS.res)))draw()}
    await wgPub(A.map(x=>x.i));WGERR='';WGOK=true;return true}catch(e){WGERR=String(e&&e.message||e);console.warn('widget',e)}finally{WGBUSY=0;if(S.screen==='wgt'&&!$('amSheet'))draw()}}
/* the questions answered on the widget (Dec 30, her request), oldest first – today's, else those of the last day it was used. An answer from the widget is told by its time (AMS.wga) */
function wgAns(){const T=new Set(Object.values(AMS.wga||{}));if(!T.size)return [];const t0=dayKey(),D=[...T].some(t=>dayKey(t)===t0)?t0:dayKey(Math.max(...T)),seen=new Set();
  return ((AMS.jp||{})[D]||{b:[]}).b.filter(b=>b.k==='rev'||b.k==='new').flatMap(b=>jvList(b)).filter(e=>{const i=e.k+'|'+e.lt;if(!T.has(e.lt)||seen.has(i))return false;seen.add(i);return true}).sort((a,b)=>a.lt-b.lt)}
const wgSeen=()=>{const n=wgAns().length;if(n)go({screen:'amjv',jv:'wg',jvi:n-1});return n};/* opens on the last one, ← goes back */
/* ---- the page ---- */
const wgSteps=()=>{jrCurKey();const N=wgNew(),x=N[0],P=N.filter(y=>Array.isArray(y.ws)),am=wgRevs().length,sort=N.reduce((a,y)=>a+(Array.isArray(y.ws)?jsToSort(y).length:y.n||JNEW),0),
    W=P.flatMap(y=>{const ns=jsToSort(y).length;return jnPend(y).filter(k=>!ns||(AMS.w[k]||{}).st>=1)}).map(k=>AMS.w[k]),ch=W.filter(w=>wgR(w)<2&&!WGNQ.has(wK(w))).length,ty=W.filter(w=>wgTy(w)&&(wgR(w)>=2||WGNQ.has(wK(w)))).length,wt=W.filter(wgTy).length-ty,tr=wgTyR().length,nr=wgNwR().length;
  return [{k:'rev',i:'🎯',t:'חזרות אמריקאיות',n:am,w:1,s:am?wgN(am,'שאלה אחת','שאלות'):'אין להיום'},{k:'sort',i:'📋',t:'מיון המילים החדשות',n:sort,s:sort?wgN(sort,'מילה אחת','מילים'):'בוצע'},
    {k:'new',i:'🌱',t:'מילים חדשות – לבחור תשובה',n:ch,w:1,s:ch?wgN(ch,'מילה אחת','מילים'):sort?'אחרי המיון':'בוצע'},{k:'typ',i:'✍️',t:'הקלדת הפירושים',n:ty+tr,ty,s:ty+tr?(ty&&tr?`${ty} חדשות + ${tr} בחזרה`:wgN(ty+tr,'מילה אחת','מילים')):wt||sort?'אחרי הבחירה':'בוצע'},
    {k:'rest',i:'🔁',t:'חזרות של המילים החדשות',n:nr,s:nr?wgN(nr,'מילה אחת','מילים'):W.length||sort?'אחרי ההקלדה':'בוצע'}].map(z=>Object.assign(z,{x}))};
const wgN=(n,a,b)=>n===1?a:n+' '+b;
function wgRun(z){if(z.w&&!z.n&&wgSeen())return;const P=AMS.jp[dayKey()],rv=P.b.find(b=>b.k==='rev'&&!b.bo),x=z.x;S.jday=null;
  const L=z.k==='rev'?wgRevs():z.k==='rest'?wgNwR():z.k==='typ'&&!z.ty?wgTyR():null;/* typing: the new words first, then the typed reviews */
  if(L){if(!L.length&&z.k!=='typ')return amToast(z.k==='rev'?'אין חזרות אמריקאיות להיום':'החזרות של המילים החדשות נפתחות אחרי שמסיימים ללמוד אותן');
    if(L.length){if(WS&&WS.wg===z.k&&WS.i<WS.list.length){/* an open round: exactly the words that wait now (some may have been answered on the widget) */
      const dn=WS.i+(WS.res?1:0),hd=WS.list.slice(0,dn),now=new Set(L.map(w=>wK(w))),rest=WS.list.slice(dn).filter(k=>now.has(k));WS.list=hd.concat(rest,[...now].filter(k=>!rest.includes(k)&&!(WS.res&&hd[dn-1]===k)))}else WS={mode:'rev',t0:amNow(),list:L.map(w=>wK(w)),i:0,step:'recall',hint:0,from:'wgt',ok:0,bad:0,wg:z.k,hist:wgAns().slice(-20).map(e=>({k:e.k,hid:'',res:e.res,task:e.task,st:e.st,m:e.m,log:e.log})),jr:rv?rv.id:undefined};wSave();return go({screen:'amwl'})}}
  if(!x)return amToast('המילים החדשות של היום הושלמו');if(z.k!=='sort'&&!z.n)return amToast(z.k==='new'?'קודם ממיינים את המילים':'קודם בוחרים תשובות בווידגט');
  if(z.k==='new')return amToast('על השאלות האלה עונים בווידגט שבמסך הבית');jrRun(x)}
function wgPageOff(){app.innerHTML=`<div class="screen am-scr jh wg wg-dead"><div class="nav"><span class="ds-brand">${DSCAP}<b>אמירנט<small dir="ltr">AmirNet</small></b></span><span class="nav-ic">${RELOADBTN}</span></div>
    <div class="jh-head"><h1>הווידגט</h1><p>כבוי</p></div>
    <div class="am-box wg-now"><b class="wg-t">הווידגט כבוי</b><p style="margin:0">הוא לא משפיע על המסע היומי, ותשובות שנותנים בו לא נקלטות.</p></div></div>`;amBindNav()}
function wgPage(){if(!WGON)return wgPageOff();if(!AMD)return amLoading();const Z=wgSteps(),c=Z.find(z=>z.n),na=c&&c.k==='rev'&&WGP&&WGP.na>=c.n,T=+(LS.get('dictWgT')||0),site=c&&(!c.w||na),an=wgAns().length;
  app.innerHTML=`<div class="screen am-scr jh wg"><div class="nav"><span class="ds-brand">${DSCAP}<b>אמירנט<small dir="ltr">AmirNet</small></b></span><span class="nav-ic">${RELOADBTN}<button class="home-btn jh-q" id="wgQ" aria-label="איך זה עובד">?</button></span></div>
    <div class="jh-head"><h1>הווידגט</h1><p>ללמוד ישר ממסך הבית</p></div>
    <p class="wg-st ${WGERR?'bad':WGP&&!WGBUSY?'ok':''}" id="wgSt">${WGERR?'לא הצלחתי לעדכן את הווידגט. כדאי לנסות שוב בעוד רגע.':WGP&&!WGBUSY?'✓ הווידגט מעודכן – עכשיו אפשר ללחוץ בו על הרענון':'⏳ מעדכנת את הווידגט… לחכות רגע לפני שמרעננים אותו'}</p>
    <div class="am-box wg-now"><p class="hint" style="margin:0">${c?(site?'עכשיו באתר':'עכשיו בווידגט'):'להיום'}</p><b class="wg-t">${c?esc(c.t):'הכול הושלם 🎉'}</b>${c?`<p style="margin:0">${c.s}${!site?' מחכות לך במסך הבית':''}</p>`:''}
      ${site?'<button class="btn jh-go" id="wgGo">▶ להתחיל</button>':c&&c.k==='rev'?'<button class="btn secondary" id="wgGo">לענות עליהן כאן במקום</button>':''}</div>
    ${an?`<button class="btn secondary" id="wgSeen">📱 מה שעניתי בווידגט · ${an}</button>`:''}
    <div class="wg-l">${Z.map((z,i)=>`<button class="wg-r ${z===c?'on':''} ${z.n?'':'off'}" data-wg="${i}"><span class="i">${z.i}</span><span class="grow"><b>${z.t}</b><small>${z.w?'בווידגט':'באתר'}</small></span><span class="wg-s">${z.s}</span></button>`).join('')}</div>
    <p class="hint center" style="margin:0">${T?`השאלות נשלחו לווידגט ${new Date(T).toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}`:'השאלות עוד לא נשלחו לווידגט'} <button class="link small-link" id="wgUp" ${WGBUSY?'disabled':''}>לעדכן עכשיו</button></p></div>`;
  amBindNav();app.querySelectorAll('[data-wg]').forEach(b=>b.onclick=()=>wgRun(Z[+b.dataset.wg]));if($('wgSeen'))$('wgSeen').onclick=wgSeen;if($('wgGo'))$('wgGo').onclick=()=>wgRun(c);
  $('wgUp').onclick=()=>{WGLAST='';if(SYNC.state!=='ok')return amToast('עוד רגע – האתר עדיין מסתנכרן');wgSync(1);draw()};
  $('wgQ').onclick=()=>amSheet('איך הווידגט עובד',`<p>לווידגט יש סדר משלו, נפרד מהמסע היומי. המילים הן אותן מילים: מה שעשית בווידגט נחשב גם במסע, ולהפך.</p><ol>${Z.map(z=>`<li><b>${z.t}</b> – ${z.w?'בווידגט':'באתר'}</li>`).join('')}</ol><p>כשהגיע תור של שלב באתר, הווידגט כותב איזה שלב, והכפתור שלו פותח את העמוד הזה.</p><p>התשובות מהווידגט נקלטות כאן בכל פעם שהאתר נפתח. אחרי שלב באתר – בווידגט לוחצים על "לבדוק מה הלאה".</p><h4>להוסיף למסך הבית</h4><p>לחיצה ארוכה על מסך הבית ← עריכה ← הוספת ווידג׳ט ← Claude ← Widgets. אחר כך לחיצה ארוכה על הווידגט ← עריכת הווידג׳ט ← "אמירנט החלק הנוכחי".</p>`)}
/* opened from the widget's button (/?wg=1): this page, and straight into the step it named */
(function(){const q=new URLSearchParams(location.search);if(!q.get('wg'))return;q.delete('wg');const t=q.toString();history.replaceState(null,'',location.pathname+(t?'?'+t:'')+location.hash);
  const t0=Date.now();let stop=0;addEventListener('pointerdown',()=>{stop=1},{once:true,capture:true});
  if(!WGON)return;/* off: the site opens as usual */const f=()=>{if(!window.BOOTED)return setTimeout(f,60);amLoad().then(()=>{go({screen:'wgt'});const w=()=>{if(stop||S.screen!=='wgt')return;if((!['ok','error'].includes(SYNC.state)||WGBUSY||!WGP&&!WGERR)&&Date.now()-t0<7000)return setTimeout(w,200);const c=wgSteps().find(z=>z.n);if(c&&!c.w)wgRun(c)};setTimeout(w,500)}).catch(()=>go({screen:'am'}))};f()})();
(function(){const d0=draw;draw=function(){const r=d0.apply(this,arguments);if(!WGON){if(S.screen==='am'&&WS&&WS.wg){/* a round opened from the widget page */WS=null;wSave()}return r}if(S.screen==='am'||S.screen==='wgt')setTimeout(()=>wgSync(),400);return r};
  document.addEventListener('visibilitychange',()=>{if(!WGON)return;if(document.visibilityState==='visible'){/* until the account has answered – once was not enough on a slow connection */let n=0;const f=async()=>{if(document.visibilityState!=='visible'||++n>20)return;if(!(await wgSync(1)))setTimeout(f,1500)};setTimeout(f,600)}
    else if(window.BOOTED&&AMD){/* leaving: the small message goes out even while the phone puts the page to sleep */const ok=WGOK;try{if(ok||WGOFF.length)fetch('/api/widget',{method:'POST',headers:{'content-type':'application/json'},body:wgOffBody(),keepalive:true}).then(r=>{if(r.ok){WGOFF=[];wgOffSave()}}).catch(()=>{})}catch(e){}if(ok&&!WGBUSY)wgPub([]).catch(()=>{});WGOK=false}});
  let n=0;const f=()=>{if(++n>40)return;if(SYNC.state==='ok'&&window.BOOTED){if(!AMD)amLoad().then(()=>wgSync(1)).catch(()=>{});else wgSync(1)}else setTimeout(f,1500)};if(WGON)setTimeout(f,3000)})();
