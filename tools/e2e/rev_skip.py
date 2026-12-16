# Dec 16 (her requests): "המילה הבאה ←" beside "→ למילה הקודמת" in the reviews skips a word (no chips – they showed the answer);
# "→ למילה הקודמת" right after it brings the word back; after leaving and coming back the skipped words come first
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(2500)
  L0=pg.evaluate("WS.list.slice()");a=L0[0]
  assert pg.locator('#wSkip').inner_text().startswith('המילה הבאה')
  pg.click('#wSkip');pg.wait_for_timeout(1200)
  r=pg.evaluate("[WS.list[WS.i],WS.skip,WS.list[WS.list.length-1]]");print(r);assert r[0]==L0[1] and r[1]==[a] and r[2]==a
  t=pg.inner_text('#app');assert pg.evaluate(f"AMS.w['{a}'].e") not in t.split('איזו')[0],'the skipped word must not show'
  # back to it with "→ למילה הקודמת"
  pg.click('#wPrev');pg.wait_for_timeout(1200)
  r=pg.evaluate("[WS.list[WS.i],WS.skip.slice()]");print(r);assert r[0]==a and r[1]==[]
  # skip twice, leave and come back -> the skipped ones first
  pg.click('#wSkip');pg.wait_for_timeout(800);pg.click('#wSkip');pg.wait_for_timeout(800)
  sk=pg.evaluate("WS.skip.slice()");pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(800);pg.evaluate("go({screen:'amwl'})");pg.wait_for_timeout(1500)
  r=pg.evaluate("WS.list.slice(WS.i,WS.i+2)");print(sk,r);assert r==sk
  assert not e,e;print('OK')
