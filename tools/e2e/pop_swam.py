# Dec 9 (her screenshot: swam – no translation): an irregular form finds its dictionary word; Google's second address is asked when the first fails
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.route('**/translate.googleapis.com/**',lambda r:r.abort())
  pg.route('**/clients5.google.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[["ציור קיר","en"]]'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("[dictFind('broke')&&dictFind('broke').e, dictFind('bitten')&&dictFind('bitten').e]");print(r)
  assert r==['break','bite']
  pg.evaluate("amPop('mural','','','The artist painted a big mural on the wall.')");pg.wait_for_timeout(1500)
  t=pg.inner_text('body');assert 'ציור קיר' in t,t[-300:]
  assert not e,e;print('OK')
