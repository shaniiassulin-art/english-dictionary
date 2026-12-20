# review options only from words in the reviews (Dec 20, her question)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200)
  r=pg.evaluate("""(()=>{AMS.w={};const N=DW.filter(c=>c.l>=3&&!c.e.includes(' ')).slice(0,60);N.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:i<40?2:0,lr:i<40?5:1,pv:2,due:i<5?Date.now()-1000:Date.now()+9e9,log:[],t:Date.now(),used:[]}});
    WS={mode:'rev',list:Object.keys(AMS.w).slice(0,5),i:0,t0:1,opts:{}};const rev=new Set(Object.values(AMS.w).filter(wInRev).map(w=>w.e.toLowerCase()));let bad=[];
    for(const k of WS.list){const w=AMS.w[k];for(let t=0;t<20;t++){delete WS.opts[k];wOpts(w).concat(wOpts(w,8)).forEach(o=>{if(!rev.has(o.toLowerCase()))bad.push(o)})}}return bad})()""")
  print(r[:10]);assert not r and not errs;print('OK');b.close()
