# Dec 8 batch: reading passage, "learn another group" on the hub, review summary, "לא יודעת" keeps the sentence, pSense rejects other meanings
import json
from playwright.sync_api import sync_playwright
PASS="Dana had a busy morning. She tried to conduct a small survey at school and asked her friends many questions."
def gem(route):
  body=route.request.post_data or ''
  if 'simple, pleasant everyday story' in body:
    txt=json.dumps({"en":PASS,"he":"לדנה היה בוקר עמוס."})
  else: txt=json.dumps({"also_fit":[],"fit":[]})
  route.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":txt}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  # pSense: order (מסדר דתי) must not take a sentence whose translation says סדר
  r=pg.evaluate("""()=>{const w={e:'order',h:'מסדר דתי'};return [pSense(w,'הם עמדו בסדר הנכון'),pSense(w,'הוא הצטרף למסדר דתי'),pSense({e:'last',h:'אחרון'},'הפגישה נמשכה שעתיים'),pSense({e:'last',h:'אחרון'},'זה העמוד האחרון')]}""")
  print('pSense',r);assert r==[False,True,False,True]
  # reading passage
  pg.evaluate("""()=>{AMS.w={};const c=DW.find(c=>c.e==='conduct'),s=DW.find(c=>c.e==='survey');[c,s].forEach(x=>{const k='c:'+x.id;AMS.w[k]={k,e:x.e,h:x.h[0],st:1,lr:2,pv:2,due:0,log:[],t:1}});delete AMS.rp;amSave();go({screen:'amrp'})}""")
  pg.wait_for_timeout(2500);t=pg.inner_text('.screen');print(t[:500])
  assert 'פסקה 1' in t and pg.locator('.tw.rpw').count()>=2
  pg.locator('[data-rptr]').first.click();pg.wait_for_timeout(300);assert 'לדנה' in pg.inner_text('.screen')
  pg.locator('[data-rpback]').first.click();pg.wait_for_timeout(500)
  assert pg.evaluate("Object.values(AMS.w).filter(w=>w.st>=1).length")==1
  # hub: more words link when the day is done
  pg.evaluate("""()=>{const T=dayKey();Object.values(AMS.w).forEach(w=>{w.lr=5;w.st=0;w.due=0});AMS.js=AMS.js||T;const P=jrPlan(T);P.b.forEach(x=>{x.done=1});(AMS.tm=AMS.tm||{})[T]=70*6e4;amSave();go({screen:'am'})}""");pg.wait_for_timeout(1500)
  print('hub',pg.inner_text('.jh-hero')[:300]);assert pg.locator('#jrMoreW').count()==1
  # review summary
  pg.evaluate("""()=>{WS={mode:'rev',step:'recall',list:['a','b','a'],i:3,qok:2,qbad:1,from:'amw'};wDone()}""");t=pg.inner_text('.screen');print(t[:200])
  assert 'ענית על 3 שאלות' in t and '2 נכון' in t and '1 לא נכון' in t
  assert not e,e;print('OK')
