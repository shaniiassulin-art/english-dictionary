# Dec 16 (her screenshot: the translation check failed with "too many requests in the last minute" and stayed so): it retries by itself
import json
from playwright.sync_api import sync_playwright
N={'n':0}
def gem(r):
  d=r.request.post_data or ''
  if 'translation' in d.lower() and ('word_ok' in d):
    N['n']+=1
    if N['n']<=6:r.fulfill(status=429,content_type='application/json',body=json.dumps({'error':{'code':429,'message':'Quota exceeded for metric: generate_content_free_tier_requests, limit: 15 per minute','status':'RESOURCE_EXHAUSTED'}}));return
    r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"ok":True,"word_ok":True,"feedback":"טוב"},ensure_ascii=False)}]}}]}));return
  r.fulfill(status=500,body='x')
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const c=DW.find(x=>x.e==='realize');const k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:1,pv:2,due:0,log:[],t:1,used:[],trc:{en:'I did not realize the door was locked.',he:'לא קלטתי שהדלת הייתה נעולה.',src:'ai'}};
     WS={mode:'new',perWord:1,round:1,step:'tr',list:[k],all:[k],i:0,hint:0,t0:Date.now(),res:{typed:'לא הבנתי שהדלת נעולה',en:'I did not realize the door was locked.',he:'לא קלטתי שהדלת הייתה נעולה.',task:'tr',pend:1}};TRLIVE[k]=1;go({screen:'amwl'});trCheck(AMS.w[k],'לא הבנתי שהדלת נעולה',{en:WS.res.en,he:WS.res.he},k);return k})()""")
  seen=0
  for i in range(150):
    pg.wait_for_timeout(1000);t=pg.inner_text('#app')
    if 'בודקת שוב לבד' in t:seen=1
    if pg.evaluate("!!(WS.res&&WS.res.ai)"):break
  print(N['n'],seen);assert seen
  print(N['n'],pg.evaluate("[!!WS.res.ai,WS.res.tries]"));assert pg.evaluate("!!WS.res.ai")
  assert not e,e;print('OK')
