# options in a choice question are the same part of speech as the answer (her request); the group's conditions are explained (new words "?" and the path page)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const out=[];for(const e of ['however','question','increase','important','led to']){const c=DW.find(c=>c.e===e);if(!c)continue;const w={k:'c:'+c.id,e:c.e,h:c.h[0]};WS={list:['c:'+c.id],i:0};AMS.w['c:'+c.id]=w;
    const ps=wPos(w.e,w.h),o=wOpts(w),pp=o.map(x=>{const hs=DW.filter(c=>c.e===x).map(c=>c.h[0]).concat(Object.values(AMS.w).filter(y=>y.e===x).map(y=>y.h));return hs.some(h=>wPos(x,h)===ps)?ps:wPos(x,hs[0])});out.push([e,ps,o,pp])}WS=null;return out})()""")
  for x in r:print(x);assert all(p==x[1] for p in x[3]),x
  pg.evaluate("go({screen:'ampath',pfrom:'am'})");pg.wait_for_timeout(600);t=pg.inner_text('#app');assert 'איך נבחרות המילים' in t and 'אותו חלק דיבר' in t
  assert not errs,errs;print('OK');b.close()
