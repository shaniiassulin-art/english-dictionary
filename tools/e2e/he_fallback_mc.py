# a review whose Hebrew sentence can't be made falls back to an English sentence to choose in (mc), not "הפירוש בעברית"
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  t=pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>c.id==='case#0');const k='c:'+c.id;const s=wHeSent({k,e:c.e,h:c.h[0]});AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,due:Date.now()-1000,log:[],t:Date.now(),used:['he:'+s]};const c2=DW.find(c=>c.e==='however');AMS.w['c:'+c2.id]={k:'c:'+c2.id,e:c2.e,h:c2.h[0],st:2,lr:5,due:Date.now()-500,log:[],t:Date.now()};
    HEERR[k]=1;WS=null;go({screen:'amw'});wStart('rev');return wTaskNow(AMS.w[k])})()""");print(t)
  assert t=='mc',t
  pg.wait_for_timeout(2500);n=pg.locator('.am-fbnote').inner_text();print(n);assert 'משפט בעברית' in n and 'משפט באנגלית' in n
  # the note stays with the answer: "→ למילה הקודמת" shows it (also without the stored snapshot)
  pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(600);pg.locator('#wOn,#wNext').first.click();pg.wait_for_timeout(1500)
  pg.locator('#wPrev').click();pg.wait_for_timeout(600);n=pg.locator('.am-fbnote');print('hist',n.count());assert n.count()==1 and 'משפט בעברית' in n.inner_text()
  pg.evaluate("localStorage.removeItem('dictWsHistH');draw()");pg.wait_for_timeout(500);n=pg.locator('.am-fbnote');print('hist no snap',n.count());assert n.count()==1
  pg.locator('#hBad').click();pg.wait_for_timeout(500);u=pg.evaluate("AMS.w['c:case#0'].used");print('bad',u[-1:]);assert any(not x.startswith('he:') for x in u) and pg.locator('#hBad').count()==0
  assert not errs,errs;print('OK');b.close()
