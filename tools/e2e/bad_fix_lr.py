# "⚠️ לבדוק ולתקן" in learning round 3 (Hebrew sentence) on the card's own sentence (Dec 2, her screenshot: toast "המשפט תוקן" but the same sentence stayed)
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'is not logical or not correct' in d:j={"ok":False,"problem":"x","en":"My house is bigger than your house.","he":"הבית שלי גדול [[מ]]הבית שלך."}
    elif 'strict native-English editor' in d:j={"ok":True}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{EXTRA.than=Object.assign({},EXTRA.than,{trm:'אחי מבוגר [[ממני]].'});AMS.w={};const c=DW.find(c=>c.e==='than');const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:1,lv:2,pv:2,due:Date.now()+9e7,log:[],t:Date.now(),used:[]};WS=null;go({screen:'amw'});wRound(1,[k])})()""");pg.wait_for_timeout(2500)
  print(pg.inner_text('.screen .am-card')[:200])
  pg.click('#wBadS');pg.wait_for_timeout(2500)
  t=pg.inner_text('.screen .am-card');print(t[:200])
  assert 'הבית שלך' in t,'fixed sentence shown'
  assert not errs,errs;print('OK');b.close()
