# Choice options only from the current group (Dec 2, her request)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""(()=>{AMS.w={};const es=[...new Set(DW.filter(c=>c.l===2).map(c=>c.e))].slice(0,8);const ks=[];
    for(const en of es){const c=DW.find(c=>c.e===en);if(!c)continue;const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:4,log:[],t:1};ks.push(k)}
    WS={all:ks,list:ks.slice(0,1),i:0,opts:{},optBan:{}};const out=[];
    for(let n=0;n<20;n++){WS.opts={};out.push(...wOpts(AMS.w[ks[0]]))}
    return [ks.length,[...new Set(out)].filter(x=>!ks.map(k=>AMS.w[k].e).includes(x))]})()""")
  print(r,e);assert r[0]>=4 and r[1]==[] and not e;print('OK')
