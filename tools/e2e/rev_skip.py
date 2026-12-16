# Dec 16 (her request): skip a word in the reviews, answer others, come back to it from the chips; after leaving and coming back the skipped words come first
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(2500)
  L0=pg.evaluate("WS.list.slice()");a=L0[0]
  pg.click('#wSkip');pg.wait_for_timeout(1200)
  r=pg.evaluate("[WS.list[WS.i],WS.skip,WS.list[WS.list.length-1]]");print(r);assert r[0]==L0[1] and r[1]==[a] and r[2]==a
  assert pg.locator(f'[data-skipgo="{a}"]').count()==1
  # skip the second too, then go back to the first from its chip
  b2=pg.evaluate("WS.list[WS.i]");pg.click('#wSkip');pg.wait_for_timeout(1200)
  pg.click(f'[data-skipgo="{a}"]');pg.wait_for_timeout(1200)
  r=pg.evaluate("[WS.list[WS.i],WS.skip.slice()]");print(r);assert r[0]==a and b2 in r[1]
  # the word now on screen (a) is skipped by leaving: go out and come back -> skipped words first
  pg.click('#wSkip');pg.wait_for_timeout(800)
  pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(800);pg.evaluate("go({screen:'amwl'})");pg.wait_for_timeout(1500)
  r=pg.evaluate("[WS.list[WS.i],WS.skip.slice(),WS.list.slice(WS.i,WS.i+WS.skip.length)]");print(r);assert len(r[1])==3 and set(r[2])==set(r[1]) and r[0] in r[1]
  assert not e,e;print('OK')
