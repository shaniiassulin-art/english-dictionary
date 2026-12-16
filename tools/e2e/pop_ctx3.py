# Dec 16 (her screenshot: accounts → חשבונות while the page's translation says סיפורים): the known Hebrew translation of the sentence goes to Gemini
import json
from playwright.sync_api import sync_playwright
P={'pr':''}
def gem(r):
  t=json.loads(r.request.post_data)['contents'][0]['parts'][0]['text'];P['pr']=t
  r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"phrase":"","sent_he":"x","he":"סיפורים"},ensure_ascii=False)}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  S="They asked the writers not to include accounts of insignificant events."
  r=pg.evaluate("s=>{TRC['m|'+s.toLowerCase()]={h:'הם ביקשו מהכותבים לא לכלול סיפורים על אירועים שאינם חשובים.',src:'ai'};return amCtxTrans('accounts',s,['חשבון'])}",S)
  print(r,P['pr'][-400:]);assert r['h']=='סיפורים' and 'לא לכלול סיפורים' in P['pr']
  assert not e,e;print('OK')
