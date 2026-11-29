# the last review (a choice in an English sentence): after a right answer the word is learned (🏆) – the page keeps the sentence she answered
from playwright.sync_api import sync_playwright
import re
def gem(route):route.fulfill(status=500,body='x')
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  for st,right in [('WNR',1),('2',0)]:
    pg.evaluate(f"""(()=>{{const c=DW.find(c=>c.e==='however');const k='c:'+c.id;AMS.w={{}};AMS.w[k]={{k,e:c.e,h:c.h[0],st:{st},lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now()}};go({{screen:'amw'}});wStart('rev')}})()""")
    pg.wait_for_timeout(2200)
    before=pg.evaluate("(WS.cur&&WS.cur.en)||''");task=pg.evaluate("wTask(Object.values(AMS.w)[0])")
    o=pg.locator('[data-wmc="however"]') if right else pg.locator('[data-wmc]:not([data-wmc="however"])').first
    o.click();pg.wait_for_timeout(800)
    t=re.sub(r'\s+',' ',pg.locator('#app').inner_text());w=pg.evaluate("Object.values(AMS.w)[0].st")
    print(st,task,w,'|',before[:60]);assert task=='mc' and before
    sent=before.split()[:4];assert all(x in t for x in sent[1:3]),(before,t[:500])
  assert not errs,errs;print('OK');b.close()
