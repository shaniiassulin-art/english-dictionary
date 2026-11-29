# "⚠️ המשפט לא הגיוני" checks and fixes the sentence on screen (Nov 29): a Hebrew sentence is fixed in place; a fine sentence keeps the answer
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
MODE={'ok':False}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'is not logical or not correct' in d:j={"ok":True} if MODE['ok'] else {"ok":False,"problem":"הסדר לא טבעי","en":"I usually go to the gym in the morning.","he":"אני [[בדרך כלל]] הולכת לחדר כושר בבוקר."}
    elif 'strict native-English editor' in d:j={"ok":True}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>c.e==='usually');const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]};WS=null;go({screen:'amw'});wStart('rev')})()""");pg.wait_for_timeout(2500)
  print(pg.evaluate("wTaskNow(Object.values(AMS.w)[0])"))
  # before answering (Nov 29, her request): the link is there and fixes the sentence in place, still unanswered
  assert pg.locator('.screen .am-card #wBadS').count()==1,'link before answering'
  pg.click('#wBadS');pg.wait_for_timeout(1500)
  r=pg.evaluate("[WS.res,(Object.values(AMS.w)[0].rvh||{}).he||'']");print('before',r);assert r[0] is None and r[1]=='אני _____ הולכת לחדר כושר בבוקר.'
  pg.evaluate("delete Object.values(AMS.w)[0].rvh;Object.values(AMS.w)[0].used=[];draw()");pg.wait_for_timeout(1500)
  pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(800)
  assert pg.locator('.screen .am-card #wBadS').count()==1
  pg.click('#wBadS');pg.wait_for_timeout(1500)
  r=pg.evaluate("[WS.res,(Object.values(AMS.w)[0].rvh||{}).he||'',Object.values(AMS.w)[0].st]");print(r)
  assert r[0] is None and r[1]=='אני _____ הולכת לחדר כושר בבוקר.' and r[2]==1
  t=pg.inner_text('#app');assert 'הולכת לחדר כושר בבוקר' in t
  # a fine sentence: the answer stays, the link goes away
  MODE['ok']=True;pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(800);pg.click('#wBadS');pg.wait_for_timeout(1500)
  r=pg.evaluate("[!!WS.res,WS.res&&WS.res.badChk]");print(r);assert r==[True,'ok'] and pg.locator('#wBadS').count()==0
  assert not errs,errs;print('OK');b.close()
