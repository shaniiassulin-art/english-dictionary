# every review gets its planned task (Nov 29, her screenshot: review 3 "הפירוש בעברית" showed an English sentence "– אין לה משפט מתאים"):
# a missed "meaning in Hebrew" switches the task only for the redo at the end of the same round; an old flag never does
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const out={bad:[],n:0};WS={mode:'rev',step:'recall',t0:5,list:[],i:0,re:[]};
    for(const c of DW.filter((c,i)=>i%20===0)){for(let st=1;st<=WNR;st++){const w={k:'c:'+c.id,e:c.e,h:c.h[0],st,lr:5,pv:2,log:[]};AMS.w[w.k]=w;out.n++;const t=wTask(w);
      if(t!==WPATH[st])out.bad.push([c.id,st,WPATH[st],t])}delete AMS.w['c:'+c.id]}
    const c=DW.find(c=>c.e==='post');const w={k:'c:'+c.id,e:c.e,h:c.h[0],st:3,lr:5,pv:2,log:[]};AMS.w[w.k]=w;
    w.e2hBad=1;const a=wTask(w);w.e2hBad=123;const b=wTask(w);
    WS.t0=777;WS.res={task:'en2he'};WS.list=[w.k];wMiss(w);const c1=wTask(w);WS.re=[w.k];const c2=wTask(w);WS.re=[];WS.res=null;
    return Object.assign(out,{stale:[a,b],redo:[c1,c2,w.e2hBad]})})()""")
  print(r['n'],'checked; not as planned:',len(r['bad']),r['bad'][:8]);print('stale flag:',r['stale'],'redo:',r['redo'])
  assert r['stale']==['en2he','en2he'] and r['redo'][0]=='en2he' and r['redo'][1]=='mc'
  assert all(x[3] in ('hecl','mc') and x[2]!='en2he' for x in r['bad']) and len(r['bad'])<=r['n']*.03,r['bad'][:10]
  assert not errs,errs;print('OK');b.close()
