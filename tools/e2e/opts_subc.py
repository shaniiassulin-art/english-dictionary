# Dec 9 (her screenshot): when the answer opens a clause (however), other clause-openers (once, when…) are never options
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""()=>{AMS.w={};const es=['however','once','when','although','such as','than','despite','unless'];const ks=[];
    es.forEach(x=>{const c=DW.find(c=>c.e===x);if(!c)return;const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,log:[],t:1};ks.push(k)});
    const out=[];for(let i=0;i<15;i++){WS={mode:'rev',list:ks,all:ks,i:0};out.push(wOpts(AMS.w[ks[0]]))}return [ks.length,out]}""")
  n,out=r;print(n,out[0]);bad={'once','when','although','unless'}
  assert all(not (set(o)&bad) for o in out),out
  assert not e,e;print('OK')
