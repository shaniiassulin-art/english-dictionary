# Dec 16 (her request – replaces "misses until right"): a wrong review answer keeps the word in its review (Dec 23) and it comes back tomorrow –
# it is NOT added again to the same review round (learning rounds still repeat a missed word)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  r=pg.evaluate("""(()=>{const c=DW[30];AMS.w={};const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:3,lr:5,pv:2,due:Date.now()-1000,log:[],t:1};
    WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,re:[],res:{task:'mc'}};wGrade(AMS.w[k],false,0);return [WS.list.length,(WS.re||[]).length,AMS.w[k].st,AMS.w[k].due>Date.now()+20*3600e3]})()""")
  print(r);assert r==[1,0,3,True]
  assert not e,e;print('OK')
