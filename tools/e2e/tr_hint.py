# Learning round 1 (translation): "💡 רמז למילה" / tapping the word gives a hint without the meaning (Dec 3, her request)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  info=pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>(EXTRA[c.id]||{}).tip&&c.s&&c.e.length>4&&!c.e.includes(' '));const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:1,log:[],t:1,src:'dict:'+c.id};WS=null;go({screen:'amw'});wRound(1,[k]);return [c.e,c.h[0]]})()""");pg.wait_for_timeout(2500)
  print(info);assert pg.locator('#trHint').count()==1
  pg.click('#trHint');pg.wait_for_timeout(800);t=pg.inner_text('.am-hints');print(t)
  assert t.strip() and info[1] not in t,'hint without meaning'
  assert pg.locator('#trHint').is_disabled()
  assert not e,e;print('OK')
