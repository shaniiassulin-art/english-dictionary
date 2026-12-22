# Dec 22 (her request): clearer progress page – words by where they are (mastered / known in sorting / reviews / learning / waiting),
# questions per part (answered of total, right / wrong), months with goal vs done (past months too), future months as a plan
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const T=dayKey(),k0=kAdd(T,-40);AMS.js=k0;AMS.tm={};AMS.tm[kAdd(T,-35)]=40*6e4;AMS.tm[T]=20*6e4;AMS.w={};
    const cs=DW.slice(0,8);const mk=(c,o)=>AMS.w['c:'+c.id]=Object.assign({k:'c:'+c.id,e:c.e,h:c.h[0],pv:2,used:[],t:1,due:0},o);
    const t1=dayDate(kAdd(T,-35)).getTime()+8*36e5;
    mk(cs[0],{st:WMAST,lr:5,log:[[t1,'tr',1],[t1+1e5,'r2',1]]});mk(cs[1],{st:WMAST,lr:5,log:[[t1,'known',1]]});mk(cs[2],{st:2,lr:5,log:[[t1,'tr',1]]});
    mk(cs[3],{st:1,lr:2,log:[[Date.now(),'tr',1]]});mk(cs[4],{st:0,lr:1,log:[]});
    const ids=Object.keys(AMD.q).filter(i=>/^csc/.test(i)).slice(0,3);AMS.a={};AMS.a[ids[0]]={h:[[1,1,30000,Date.now()]]};AMS.a[ids[1]]={h:[[2,0,50000,Date.now()]]};
    go({screen:'amp'})})()""")
  pg.wait_for_timeout(1200);t=pg.inner_text('#app');pg.screenshot(path='/tmp/prog.png',full_page=True)
  for s in ['סיימו את כל הדרך','ידעת במיון','בחזרות עכשיו','בלמידה','מחכות ללמידה','2 מתוך 160 שאלות','50% הצלחה','מתוך יעד של','עמדת ביעד הזמן','תכנון']:assert s in t,s
  pg.click('[data-wf0="knew"]');pg.wait_for_timeout(600);t2=pg.inner_text('#app');assert 'ידעת במיון' in t2
  assert not e,e;print('OK');b.close()
