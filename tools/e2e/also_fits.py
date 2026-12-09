# Dec 9 (her request – no "my answer fits too" button): a wrong choice is checked by Gemini by itself; if her option fits the sentence too,
# the miss is undone, the option is banned and the same sentence comes again with other options. When it doesn't fit, the miss stays.
import json
from playwright.sync_api import sync_playwright
F=[True]
def gem(r):
  d=r.request.post_data or ''
  if 'a student chose' in d:j={"fits":F[0],"why":"זה לא נשמע טבעי במשפט הזה"}
  elif 'You do NOT know' in d:j={"fit":[]}
  else:j={}
  r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j)}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:i?3:2,lr:5,pv:2,due:i?Date.now()+9e8:Date.now()-1000,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(3000)
  k=pg.evaluate("WS.list[WS.i]");st0=pg.evaluate(f"AMS.w['{k}'].st")
  sent=pg.inner_text('.screen .am-card');wrong=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)")
  pg.locator(f'[data-wmc="{wrong}"]').click(force=True);pg.wait_for_timeout(1500)
  assert pg.locator('#wAlso').count()==0
  r=pg.evaluate(f"[AMS.w['{k}'].st,WS.res,WS.qbad||0,(WS.optBan['{k}']||[]),[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc)]");print(r)
  assert r[0]==st0 and r[1] is None and r[2]==0 and wrong.lower() in r[3] and wrong not in r[4]
  s2=pg.inner_text('.screen .am-card');assert sent.split('\n')[1][:20]==s2.split('\n')[1][:20]
  # doesn't fit -> stays a mistake
  F[0]=False;wrong=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)")
  pg.locator(f'[data-wmc="{wrong}"]').click(force=True);pg.wait_for_timeout(1500)
  r=pg.evaluate("[!!WS.res,WS.res&&WS.res.ok,WS.qbad||0]");print(r);assert r==[True,False,1]
  t=pg.inner_text('#app');assert 'בדקתי:' in t and 'לא מתאימה למשפט' in t and 'לא נשמע טבעי' in t,t[-400:]
  assert not e,e;print('OK')
