# a tapped word not in the dictionary never shows a MyMemory guess ("fed" = פדרל ריזרב, Nov 30, her report); Gemini fails → Google
import json
from playwright.sync_api import sync_playwright
G={'ok':False}
def goog(route):
  if not G['ok']:return route.abort()
  route.fulfill(status=200,content_type='application/json',body=json.dumps([[['האכיל','fed',None,None]],None,'en']))
def mem(route):
  route.fulfill(status=200,content_type='application/json',body=json.dumps({'responseData':{'translatedText':'פדרל ריזרב'},'matches':[]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=429,body='{}'))
  pg.route('**/translate.googleapis.com/**',goog);pg.route('**/mymemory.translated.net/**',mem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  pg.evaluate("amPop('fed','','x','The pet store worker fed the hungry puppies.')");pg.wait_for_timeout(6000)
  t=pg.inner_text('body');assert 'פדרל' not in t,t[-400:]
  G['ok']=True;pg.evaluate("AMPOP=null;amPopDraw();amPop('fed','','x','The pet store worker fed the hungry kittens.')");pg.wait_for_timeout(6000)
  t=pg.inner_text('body');print(t[-200:]);assert 'האכיל' in t and 'פדרל' not in t
  assert not errs,errs;print('OK');b.close()
