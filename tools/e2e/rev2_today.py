# Dec 9 (her screenshot: a review-4 word in "בדיקת היום"): the day's check holds only words that finished their learning rounds today
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""()=>{const cs=DW.filter(c=>c.l<=2&&!/\\s/.test(c.e)).slice(0,3);AMS.w={};const now=Date.now();const mk=(c,o)=>{const k='c:'+c.id;AMS.w[k]=Object.assign({k,e:c.e,h:c.h[0],lr:5,pv:2,log:[],t:1,used:[],due:now-1000},o);return k};
    const A=mk(cs[0],{st:1,log:[[now-60000,'r2',1,0]]}),B=mk(cs[1],{st:4,log:[[now-5*864e5,'mc',1,0]]}),C=mk(cs[2],{st:1,log:[[now-3*864e5,'r2',1,0]]});
    const d=dayKey(),id=d+'|rev2';AMS.jp=AMS.jp||{};AMS.jp[d]={b:[{id,k:'rev2',m:8,n:0,d:0}],t:1};
    const before=[wDue(18e5).length,wDueR('rev2',18e5).map(w=>w.k)];WS=null;wStart('rev',null,18e5,true);const list=WS.list.slice();
    WS={mode:'rev',t0:now,list:[B,C,A],i:0,step:'recall',hint:0,from:'am',jr:id,ok:0,bad:0,re:[]};go({screen:'amwl'});
    return [before,list,A,WS.list]}""")
  print(r);assert r[0][0]==3 and r[0][1]==[r[2]] and r[1]==[r[2]] and r[3]==[r[2]]
  assert not e,e;print('OK')
