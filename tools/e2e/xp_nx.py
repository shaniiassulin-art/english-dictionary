# Dec 7: the exam's extra parts (wf / gc / lc / lq) have written-ahead explanations too – the method page shows them at once, no Gemini
from playwright.sync_api import sync_playwright
import json
N={'n':0}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'just answered this' in d:N['n']+=1
    r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":"{}"}]}}]}))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  ids=pg.evaluate("Object.keys(AMD.q).filter(k=>k[0]=='n'&&AMD.q[k].t!='wr')")
  miss=pg.evaluate("Object.keys(AMD.q).filter(k=>k[0]=='n'&&AMD.q[k].t!='wr'&&!AMD.xp[k])");assert not miss,miss
  for qid,want in [('ngc1-1','had had'),('nlc1-1','חרקים'),('nlq1-1','רחב מדי')]:
    pg.evaluate(f"amStart(['{qid}'],'t','learn','am','{qid[1:3]}')");pg.wait_for_timeout(1200)
    a=pg.evaluate(f"AMD.q['{qid}'].a");pg.locator('.ax-rad').nth(a-1).click(force=True);pg.wait_for_timeout(200)
    if pg.locator('#amChk').count():pg.click('#amChk')
    pg.wait_for_timeout(600)
    for _ in range(4):
      if pg.locator('#amMeth').count():break
      pg.click('#amNext');pg.wait_for_timeout(500)
    m=pg.locator('#amMeth').inner_text();print(qid,m[:200].replace('\n',' | '))
    assert want in m and 'בדרך' not in m,m
  assert N['n']==0,N
  assert not errs,errs;print('OK',len(ids));b.close()
