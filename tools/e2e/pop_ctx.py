# a tapped dictionary word inside a sentence shows its meaning in this sentence and the dictionary's meanings (Nov 29, her request)
import json
from playwright.sync_api import sync_playwright
def gem(route):
  body=route.request.post_data or ''
  he='משרה' if 'post' in body else 'x'
  route.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'parts':[{'text':json.dumps({'he':he})}]},'finishReason':'STOP'}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  pg.evaluate("amPop('post','','x','She applied for the post of manager at the bank.')");pg.wait_for_timeout(1500)
  t=pg.locator('.am-pop,#amPop').first.inner_text() if pg.locator('.am-pop,#amPop').count() else pg.inner_text('body')
  print(t[:300])
  assert 'בהקשר של המשפט' in t and 'משרה' in t and 'כל הפירושים במילון' in t
  pg.evaluate("amPop('post','','x','')");pg.wait_for_timeout(800);t=pg.inner_text('body');assert 'בהקשר של המשפט' not in t
  assert not errs,errs;print('OK');b.close()
