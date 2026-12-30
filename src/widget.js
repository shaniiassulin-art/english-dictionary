/* ===== the iPhone widget (Dec 30, her request) =====
   The widget (in the Claude app) asks the choosing reviews ("אמריקאי": review tasks hecl / mc). The site prepares the questions and sends them to /api/widget
   (today and the next 2 days, so the widget works before the site is opened); the answers wait there and are graded here by the normal rules (wAfter).
   AMS.wga[<question id>] = time an answer was taken in (synced – never graded twice). */
const WGC={};let WGBUSY=0,WGT=0,WGLAST='';
const wgId=(k,w)=>{const L=w.log||[],t=L.length?L[L.length-1][0]:0;return fnv(k)+'-'+w.st+'-'+(t%1e9).toString(36)};
/* one question from what is ready at once (no Gemini), worked out on a copy of the word – nothing is saved. R = learning round 1|2 (0 = a review), skip = sentences not to use */
function wgMake(k,keys,R,skip){const w0=AMS.w[k],real=WS,rb=BQ,j0=JVR,w=JSON.parse(JSON.stringify(w0));let it=null;
  if(skip&&skip.length){w.used=(w.used||[]).concat(skip);delete w.rv;delete w.rvh}
  AMS.w[k]=w;JVR=true;window.WGB=1;WS=R?{mode:'r2',step:'recall',perWord:1,nv:1,round:R,phase:R===1?'he':'mc',t0:-1,i:-1,list:keys,all:keys,pool:keys,res:null,opts:{},hint:0}:{mode:'rev',step:'recall',t0:-1,i:-1,list:keys,res:null,re:[],opts:{},hint:0};
  try{let t=R?(R===1?wPick(w,1):'mc'):wTask(w),en='',he='',q='';
    if(t==='hecl'){const h=wHeRev(w);if(h&&h.he&&/_{3,}/.test(h.he)){q=h.he;en=h.en||''}else t='mc'}
    if(t==='mc'){const r=wRevSent(w);if(r&&r.en){en=r.en;q=blankOut(en,w.e);he=r.he||''}}
    if(q&&en){try{heClashFix(w);wFormFix(w,en)}catch(e){}const O=wOpts(w).slice(0,4),lb=wOptLab(w,en),o=O.map(x=>lb(x)),a=O.indexOf(w.e);
      if(a>=0&&O.length===4&&new Set(o.map(x=>x.toLowerCase())).size===4)it={k,s:w.st,t:t==='hecl'?'he':'en',q:q.replace(/_{3,}/g,'____'),o,w:O,a,en,he,e:w.e,m:w.h,kn:w.kn?1:0,hs:t==='hecl'?'he:'+q:''}}
  }catch(e){console.warn('widget question',e)}finally{WS=real;BQ=rb;JVR=j0;window.WGB=0;AMS.w[k]=w0}
  return it}
/* a widget is small: a sentence up to 90 letters when there is one, never over 120 (then the word is asked in the site) */
function wgShort(k,keys,R,skip){const sk=(skip||[]).slice();let best=null;for(let i=0;i<5;i++){const it=wgMake(k,keys,R,sk);if(!it)break;if(!best||it.q.length<best.q.length)best=it;if(it.q.length<=90)break;const n=sk.length;[it.en,it.hs].forEach(x=>{if(x&&!sk.includes(x))sk.push(x)});if(sk.length===n)break}return best&&best.q.length<=120&&best.o.every(x=>x.length<=22)?best:null}
function wgItem(k,keys){const w=AMS.w[k];if(!w)return null;const id=wgId(k,w);if(WGC[id])return WGC[id];const it=wgShort(k,keys,0);if(it){it.i=id;WGC[id]=it}return it}
/* the new words' choosing rounds: per word and round up to 3 different questions, so a miss comes again with another sentence (the server keeps the order) */
const wgNew=()=>((AMS.jp||{})[dayKey()]||{b:[]}).b.filter(x=>x.k==='new'&&!x.done&&!x.bo);
async function wgLearn(){const G=[];let sort=0,na=0,t=Date.now();
  for(const x of wgNew()){if(!Array.isArray(x.ws)){sort+=x.n||JNEW;continue}
    const ns=jsToSort(x).length;sort+=ns;const P=jnPend(x).filter(k=>!ns||(AMS.w[k]||{}).st>=1);
    for(const k of P){const w=AMS.w[k];for(const R of [1,2]){if(lrOf(w)>R)continue;const g=fnv(k)+'-L'+R+'-'+((w.add||0)%1e9).toString(36),ck=g+'|'+(w.used||[]).length;let V=WGC[ck];
        if(!V){V=[];const g1=R===2&&WGC['v1|'+k]||[];for(const n1 of g1.length>1?[3,1]:[3]){if(V.length)break;const sk=g1.slice(0,n1).map(v=>v.en);for(let n=0;n<3;n++){const it=wgShort(k,x.ws,R,sk);if(!it||V.some(v=>v.q===it.q))break;V.push(it);sk.push(it.en);if(it.hs)sk.push(it.hs)}}
          if(V.length)WGC[ck]=V;if(R===1)WGC['v1|'+k]=V}
        if(!V.length)na++;else G.push({g,b:Object.keys(AMS.wga||{}).filter(i=>i.startsWith(g+'_')).length,r:R,n:w.st>=1?0:1,v:V});
        if(Date.now()-t>30){await new Promise(r=>setTimeout(r,15));t=Date.now()}}}}
  return {G:G.slice(0,60),sort,na:na+Math.max(0,G.length-60)}}
async function wgItems(){const T=dayKey(),end=wNextMorning()+2*DAY,L=Object.values(AMS.w).filter(w=>w&&w.st>=1&&w.st<WMAST&&lrOf(w)>=5&&w.due<end&&['hecl','mc'].includes(WPATH[w.st])).sort((a,b)=>a.due-b.due),keys=L.map(w=>wK(w)),out=[];let t=Date.now();
  for(const k of keys){const w=AMS.w[k];if(!w)continue;const it=wgItem(k,keys);if(it)out.push(Object.assign({d:w.due<wNextMorning()?T:dayKey(w.due)},it));if(Date.now()-t>30){await new Promise(r=>setTimeout(r,15));t=Date.now()}if(out.length>=160)break}
  return out}
/* an answer given on the widget, graded as if it was given here at that time */
function wgApply(x){AMS.wga=AMS.wga||{};if(AMS.wga[x.i])return 0;const it=x.q||{},k=it.k,w=AMS.w[k],t=Math.min(amNow(),+x.t||amNow()),day=dayKey(t),ms=Math.max(0,Math.min(6e4,+x.ms||0));AMS.wga[x.i]=t;
  const P=AMS.jp&&AMS.jp[day]||(day===dayKey()?jrPlan(day):null),R=+it.r||0,st=P&&(R?P.b.find(b=>b.k==='new'&&(b.ws||[]).includes(k))||P.b.find(b=>b.k==='new'):P.b.find(b=>b.k==='reva')||P.b.find(b=>b.k==='rev'));
  AMS.tm=AMS.tm||{};AMS.tm[day]=(AMS.tm[day]||0)+ms;if(st)st.used=(st.used||0)+ms;if(day===dayKey())ptAdd(ms);
  if(!w||(R?lrOf(w)!==R||w.st>=WMAST||String(x.i).split('-L')[0]!==fnv(k)||!String(x.i).includes('-'+((w.add||0)%1e9).toString(36)+'_'):wgId(k,w)!==x.i))return 1;/* already answered here meanwhile: only the time counts */
  const real=WS,ok=+x.c===+it.a,he=it.t==='he';
  WS={...(R?{mode:'r2',perWord:1,nv:1,round:R,phase:R===1?'he':'mc'}:{mode:'rev'}),step:'recall',t0:t,i:0,list:[k],re:[],opts:{},hint:0,jr:st?st.id:null,res:{ok,typed:(it.w||[])[x.c],opts:it.w,en:it.en,he:he?it.q.replace(/_{3,}/g,'_____'):it.he,task:he?'hecl':'mc',st0:w.st}};
  try{wAfter(w,ok);const w2=wLive(w),L=w2.log||[],d=amNow()-t,U=w2.used||[];if(L.length)L[L.length-1][0]=t;if(w2.due>amNow())w2.due-=d;
    w2.used=U.filter(u=>u!==it.en).concat(it.en).slice(-24);delete WS.res.snap;try{jvAdd(k,WS.res,'','')}catch(e){}}
  finally{WS=real;if(R)wSave()}
  /* an open review here: the word leaves what is still ahead */
  if(WS&&(R?WS.perWord&&WS.round===R:WS.mode==='rev'&&!WS.perWord)&&Array.isArray(WS.list)&&(!R||lrOf(AMS.w[k])!==R)){const from=WS.i+(WS.res?1:0),i=WS.list.indexOf(k,from);if(i>=0){WS.list.splice(i,1);wSave()}}
  return 1}
async function wgPub(ack,keep){const D=ptDay(),k=dayKey(),items=await wgItems(),L=await wgLearn(),RV=(()=>{const P=(AMS.jp||{})[k];return P&&P.b.some(x=>x.k==='rev'&&!x.done)?wDueR('rev').length:0})(),pub={items,L:L.G,sort:L.sort,na:L.na+Math.max(0,wDueR('reva').length-items.filter(x=>x.d===k).length),nar:Math.max(0,wDueR('reva').length-items.filter(x=>x.d===k).length),typ:wTyp().length,rev:RV,n:D.n,m:D.m,day:k,u:D.u,ts:ptCfg().ts,tz:Intl.DateTimeFormat().resolvedOptions().timeZone};
  const sg=fnv(JSON.stringify([items.map(x=>x.i+x.d),L.G.map(x=>x.g+x.b+x.v.length+x.n),L.sort,pub.na,pub.nar,pub.typ,pub.rev,pub.u.map(x=>Math.round(x/6e4)),pub.n,pub.m,k]));if(!ack.length&&sg===WGLAST)return;
  const r=await fetch('/api/widget',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ack,pub})});if(r.ok)WGLAST=sg}
async function wgSync(force){if(WGBUSY||(!force&&Date.now()-WGT<45e3)||!AMD||!window.BOOTED||SYNC.state!=='ok'||JVR)return;WGBUSY=1;WGT=Date.now();
  try{const r=await fetch('/api/widget?take=1',{cache:'no-store'});if(!r.ok)return;const j=await r.json(),A=(j.answers||[]).sort((a,b)=>a.t-b.t);let n=0;
    for(const x of A)n+=wgApply(x);
    if(n){const t0=amNow()-8*DAY;for(const q in AMS.wga)if(AMS.wga[q]<t0)delete AMS.wga[q];AMS.t=amNow();const P=(AMS.jp||{})[dayKey()],s=P&&P.b.find(b=>b.k==='reva');if(P)P.t=amNow();
      if(s&&!s.done&&!(WS&&WS.jr===s.id&&WS.i<WS.list.length)&&!wDueR('reva').length)jrFinish(s.id);wgNew().forEach(x=>{if(Array.isArray(x.ws)&&x.d>=x.n&&!jsNeed(x)&&!jnPend(x).length&&!(WS&&WS.jr===x.id&&WS.i<WS.list.length))jrFinish(x.id)});amSave();amToast(n===1?'✓ נקלטה תשובה מהווידגט':`✓ נקלטו ${n} תשובות מהווידגט`);
      if(S.screen==='am'||(S.screen==='amwl'&&!(WS&&WS.res)))draw()}
    await wgPub(A.map(x=>x.i))}catch(e){console.warn('widget',e)}finally{WGBUSY=0}}
(function(){const d0=draw;draw=function(){const r=d0.apply(this,arguments);if(S.screen==='am')setTimeout(()=>wgSync(),400);return r};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>wgSync(1),1500);else if(window.BOOTED&&AMD&&!WGBUSY)wgPub([]).catch(()=>{})});
  let n=0;const f=()=>{if(++n>40)return;if(SYNC.state==='ok'&&window.BOOTED){if(!AMD)amLoad().then(()=>wgSync(1)).catch(()=>{});else wgSync(1)}else setTimeout(f,1500)};setTimeout(f,3000)})();
