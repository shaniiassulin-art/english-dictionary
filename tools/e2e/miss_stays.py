# A wrong review answer leaves the word in the SAME review (her request, Dec 23 – was one back); next review tomorrow; the log replay agrees (also with old one-back rows)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  r=pg.evaluate("""(()=>{const out=[];for(const st of [5,4,2,1]){const c=DW[st];AMS.w={};const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,due:Date.now()-1000,log:[],t:Date.now()};
    WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,res:{task:'mc'}};wGrade(AMS.w[k],false,0);out.push([st,AMS.w[k].st,AMS.w[k].due>Date.now()+20*3600e3])}return out})()""")
  print(r);assert [x[1] for x in r]==[5,4,2,1] and all(x[2] for x in r)
  q=pg.evaluate("""(()=>{const c=DW[3],k='c:'+c.id,n=Date.now();const w=AMS.w[k]={k,e:c.e,h:c.h[0],st:3,lr:5,pv:2,due:n-1000,log:[[n-9e8,'first',1,0],[n-8e8,'hecl',1,0,1],[n-7e8,'mc',0,0,2],[n-6e8,'hecl',1,0,1],[n-5e8,'mc',1,0,2]],t:n};
    WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,res:{task:'en2he'}};wGrade(w,false,0);WS.res.ok=false;WS.res.st0=3;const R=wReplay(w);return [w.st,R.rows.map(r=>r.to),!!wReplayOff(w),wTrack(w,{}).replace(/<[^>]+>/g,' ')]})()""")
  print(q);assert q[0]==3 and q[1]==[2,1,2,3,3] and not q[2] and 'נשארת בחזרה 3' in q[3]
  assert not e,e;print('OK')
