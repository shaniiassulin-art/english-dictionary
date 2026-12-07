# Dec 7: explanations written ahead (src/amxpl → amiram.json "xp") show at once on the method page, no Gemini request for them
from playwright.sync_api import sync_playwright
import json
N={'solve':0}
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'just answered this' in d and 'facial' in d:N['solve']+=1;return
    r.fulfill(status=200,content_type='application/json',body=body({}))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("amStart(['csc5-1'],'t','learn','am','sc')");pg.wait_for_timeout(1500)
  a=pg.evaluate("AMD.q['csc5-1'].a");pg.locator('.ax-rad').nth(a-1).click(force=True);pg.wait_for_timeout(200)
  if pg.locator('#amChk').count():pg.click('#amChk')
  pg.wait_for_timeout(800)
  for _ in range(4):
    if pg.locator('#amMeth').count():break
    pg.click('#amNext');pg.wait_for_timeout(500)
  m=pg.locator('#amMeth').inner_text();print(m[:600])
  assert 'facial' in m and 'בדרך' not in m and 'של הפנים' in m and 'face' in m, m
  assert N['solve']==0,N
  assert not errs,errs;print('OK',N);b.close()
