# Dec 21 (her report): on "→ למילה הקודמת" in learning every button works (association, previous association, round chips, the word)
import json
from playwright.sync_api import sync_playwright
def gem(r):r.fulfill(status=500,body='x')
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const c=DW.find(x=>x.e==='effort');const c2=DW.find(x=>x.e==='realize');const k='c:'+c.id,k2='c:'+c2.id;AMS.w={};
   AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:3,lv:2,pv:2,due:0,log:[],t:1,used:[],as:'אסוציאציה ישנה',asSeen:['א1','אסוציאציה ישנה'],trc:{en:'Thanks for your effort.',he:'תודה על המאמץ שלך.',src:'ai'}};
   AMS.w[k2]={k:k2,e:c2.e,h:c2.h[0],st:0,lr:3,lv:2,pv:2,due:0,log:[],t:1,used:[]};
   WS={mode:'new',perWord:1,round:3,nv:1,step:'tr',list:[k,k2],all:[k,k2],i:0,hint:0,t0:Date.now(),res:{typed:'תודה על המאמץ',en:'Thanks for your effort.',he:'תודה על המאמץ שלך.',task:'tr',rec:1,ai:{ok:true,word_ok:true,feedback:'יפה'},snap:{}}};go({screen:'amwl'})})()""")
  pg.wait_for_timeout(800);pg.click('#wOn');pg.wait_for_timeout(800);pg.click('#wPrev');pg.wait_for_timeout(800)
  bs=pg.evaluate("""[...document.querySelectorAll('.am-histsnap button')].map(b=>[b.textContent.trim().slice(0,30),Object.keys(b.dataset).join(','),!!b.onclick,b.disabled])""");print(bs)
  dead=[x for x in bs if not x[2] and not x[1] and 'הגיוני' not in x[0]];assert not dead,dead
  pg.click('[data-hid="wPrevAs"]');pg.wait_for_timeout(500);assert 'א1' in pg.inner_text('.am-as1')
  pg.click('[data-hid="wGen1"]');pg.wait_for_timeout(1500);assert 'אסוציאציה' in pg.inner_text('.am-histsnap')
  assert not e,e;print('OK');b.close()
