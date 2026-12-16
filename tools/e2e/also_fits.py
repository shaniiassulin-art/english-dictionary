# Dec 16 (her request – "don't count it as a mistake, just write why my answer doesn't fit"): a wrong choice is checked by Gemini by itself;
# if her option fits the sentence too it is graded as right on the same page ("✓ גם X מתאימה למשפט – נחשב נכון"); if not, the reason shows right under the options.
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
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:2,lr:5,pv:2,due:i<2?Date.now()-1000:Date.now()+9e8,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(3000)
  def pick():
    k=pg.evaluate("WS.list[WS.i]");wr=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)");return k,wr
  k,wrong=pick();st0=pg.evaluate(f"AMS.w['{k}'].st")
  pg.locator(f'[data-wmc="{wrong}"]').click(force=True);pg.wait_for_timeout(1500)
  r=pg.evaluate(f"[AMS.w['{k}'].st,WS.res&&WS.res.ok,WS.res&&WS.res.also,WS.qbad||0,WS.qok||0,WS.list.length,WS.list[WS.i]]");print(r)
  assert r[0]==st0+1 and r[1] is True and r[2]==wrong and r[3]==0 and r[4]==1 and r[6]==k,r
  t=pg.inner_text('#app');assert 'נחשב נכון' in t,t[:800]
  assert pg.locator(f'.am-opt.right[data-wmc="{wrong}"]').count()==1
  pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_timeout(2500)
  # doesn't fit -> stays a mistake, the reason right under the options
  F[0]=False;k,wrong=pick()
  pg.locator(f'[data-wmc="{wrong}"]').click(force=True);pg.wait_for_timeout(1500)
  r=pg.evaluate("[!!WS.res,WS.res&&WS.res.ok,WS.qbad||0]");print(r);assert r==[True,False,1]
  t=pg.inner_text('#app');assert 'לא מתאימה:' in t and 'לא נשמע טבעי' in t,t[-600:]
  pos=pg.evaluate("(()=>{const a=document.querySelector('.am-altn'),o=document.querySelector('.am-opts');return a&&o&&o.nextElementSibling===a})()");assert pos,'note right under the options'
  assert not e,e;print('OK')
