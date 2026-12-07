# the in-context meaning comes from Gemini's own translation of the sentence; a prefix answer (ל־) is kept (Nov 30, her screenshot: into = "אל תוך" in "Cut the paper into fine pieces")
import json
from playwright.sync_api import sync_playwright
P={}
def gem(route):
  bd=route.request.post_data or ''
  if 'sent_he' in bd: P['b']=bd
  route.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'parts':[{'text':json.dumps({'sent_he':'גזרי את הנייר לחתיכות דקיקות עם מספריים.','he':'ל־ (לחתיכות)'},ensure_ascii=False)}]},'finishReason':'STOP'}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem);pg.route('**/translate.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  pg.evaluate("amPop('into','','x','Cut the paper into fine pieces with scissors.')");pg.wait_for_timeout(2500)
  t=pg.inner_text('#amPop');print(t)
  assert 'ל- (לחתיכות)' in t and 'sent_he' in P['b'] and 'ONLY if it is exactly' in P['b']
  assert not errs,errs;print('OK');b.close()
