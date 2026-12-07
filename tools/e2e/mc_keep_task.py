# An English-sentence review keeps its sentence and task after answering, even when no other English sentence is left (Dec 3, her report)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  S="She danced in the kitchen as if no one was watching her."
  S=pg.evaluate("""(S)=>{AMS.w={};const c=DW.find(c=>c.e==='as if');const k='c:'+c.id;const ks=[k];
    DW.filter(x=>x.l<=2&&!x.e.includes(' ')).slice(0,5).forEach(x=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:3,lr:5,pv:2,due:Date.now()+9e8,log:[],t:1,used:[]}});
    AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:1,used:[]};
    WS=null;go({screen:'amw'});wStart('rev');const w=AMS.w[k];
    /* every other English sentence is already used: after answering, the task used to be worked out again → Hebrew sentence */
    w.used=(sPool()||[]).filter(t=>/\\bas if\\b/i.test(t));RVERR[k]=1;draw();return (w.rv||{}).en}""",S);pg.wait_for_timeout(2000)
  print(pg.evaluate("wTaskNow(Object.values(AMS.w).find(w=>w.e==='as if'))"))
  t0=pg.inner_text('.screen .am-card');print('before',t0[:300])
  pg.evaluate("window._wt=wTask;wTask=(w)=>WS.res?'hecl':_wt(w);1");pg.locator('[data-wmc]').first.click(force=True);pg.wait_for_timeout(1200)
  t=pg.inner_text('.screen');print('after',t[:400])
  print('S',S);assert 'ghost' in t and 'כאן אמור היה' not in t,'kept the English sentence'
  assert not e,e;print('OK')
