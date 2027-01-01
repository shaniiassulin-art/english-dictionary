# "→ למילה הקודמת" shows the real place (72/110, not 60/60) and goes back to the very first answer of the round, also in a session saved before this (Jan 1)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':393,'height':852});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad().then(()=>0)");pg.wait_for_timeout(1500)
  pg.evaluate("""(()=>{window.gkList=()=>[];AMS.w={};AMS.js=dayKey();AMS.ka={[dayKey()]:[[],1]};DW.filter(c=>AMD.sb[c.id]).slice(0,110).forEach(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,lv:3,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;const P=jrPlan(dayKey());amSave();jrRun(P.b.find(x=>x.k==='rev'))})()""")
  pg.wait_for_selector('[data-wmc]');n=pg.evaluate("WS.list.length");print('list',n);assert n==110
  first=pg.evaluate("WS.list[0]")
  pg.evaluate("""async()=>{for(let i=0;i<72;i++){const k=WS.list[WS.i];[...document.querySelectorAll('[data-wmc]')].find(x=>x.dataset.wmc===AMS.w[k].e).click();WS.res.at=0;wNextWord();await new Promise(r=>setTimeout(r,8))}}""")
  C="document.querySelector('.am-bar').innerText.replace(/\\s+/g,' ')"
  print(pg.evaluate("[WS.i,WS.hist.length,WS.hn]"),pg.evaluate(C))
  pg.evaluate("delete WS.hn")  # a session from before
  pg.click('#wPrev');pg.wait_for_timeout(300);c=pg.evaluate(C);print(c);assert '72/110' in c
  for want in ('71/110',):
    pg.click('#hPrev');pg.wait_for_timeout(200);assert want in pg.evaluate(C)
  pg.evaluate("WS.view=12;draw()");pg.wait_for_timeout(300);assert '13/110' in pg.evaluate(C)
  pg.click('#hPrev');pg.wait_for_timeout(300);assert '12/110' in pg.evaluate(C) and pg.locator('.am-histsnap .right').count()==1
  pg.evaluate("WS.view=0;draw()");pg.wait_for_timeout(300);assert '1/110' in pg.evaluate(C) and pg.evaluate("wHistAll()[0].k")==first and pg.locator('#hPrev').count()==0
  pg.reload();pg.wait_for_timeout(2500);print(pg.evaluate(C));assert pg.evaluate("wHistAll().length")==72
  pg.click('#hBack');pg.wait_for_timeout(300);assert '73/110' in pg.evaluate(C)
  assert not e,e;print('OK')
