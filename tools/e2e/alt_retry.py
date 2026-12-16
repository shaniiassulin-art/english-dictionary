# Dec 16 (her report: "לנסות שוב" of the check of a wrong answer seemed to do nothing): a failed check retries by itself (3 tries, ⏳ meanwhile),
# the error says how many tries; the retry button shows ⏳ at once and asks again
import json
from playwright.sync_api import sync_playwright
N={'n':0}
def gem(r):
  d=r.request.post_data or ''
  if 'a student chose' in d:N['n']+=1;r.fulfill(status=500,body='x');return
  r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"fit":[]})}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,4);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:1,used:[]}});WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(3000)
  k=pg.evaluate("WS.list[WS.i]");wr=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)")
  pg.locator(f'[data-wmc="{wr}"]').click(force=True);pg.wait_for_timeout(2000)
  assert 'בודקת' in pg.locator('.am-altn').inner_text()
  for i in range(40):
    pg.wait_for_timeout(1000)
    if pg.locator('#wAltRe').count():break
  t=pg.locator('.am-altn').inner_text();print(t);assert 'ניסיתי 3 פעמים' in t
  n=N['n'];pg.click('#wAltRe');pg.wait_for_timeout(300);assert 'בודקת' in pg.locator('.am-altn').inner_text();pg.wait_for_timeout(1500);assert N['n']>n
  assert not e,e;print('OK')
