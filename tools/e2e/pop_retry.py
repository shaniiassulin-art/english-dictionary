# Dec 9 (her screenshot: mural – "לא נמצא תרגום"): when every translation service fails, the popup says so and offers "לנסות שוב", which asks again
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());st={'ok':0}
  def tr(route):
    if st['ok']:route.fulfill(status=200,content_type='application/json',body='[[["ציור קיר","mural",null,null,1]],null,"en"]')
    else:route.abort()
  pg.route('**/translate.googleapis.com/**',tr);pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  pg.evaluate("amPop('mural','','','The artist painted a big mural on the wall.')");pg.wait_for_timeout(1500)
  t=pg.inner_text('body');assert 'לנסות שוב' in t,t[-300:]
  st['ok']=1;pg.locator('[data-popre]').click();pg.wait_for_timeout(1500);t=pg.inner_text('body');print(t[-200:]);assert 'ציור קיר' in t
  assert not e,e;print('OK')
