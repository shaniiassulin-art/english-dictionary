# Dec 17 (her screenshot: "בודקת שוב לבד בעוד 25 שנ׳" never moved, no retry): countdown runs, the retry fires even after the session object
# was replaced (a sync), the wait follows Google's retryDelay, and a per-day limit named only in error.details is read as daily
import json,sys
from playwright.sync_api import sync_playwright
MODE=sys.argv[1] if len(sys.argv)>1 else 'rate'
N={'n':0}
def gem(r):
  d=r.request.post_data or ''
  if 'word_ok' in d:
    N['n']+=1
    if N['n']<=(99 if MODE=='day' else 6):
      q='GenerateRequestsPerDayPerProjectPerModel-FreeTier' if MODE=='day' else 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier'
      r.fulfill(status=429,content_type='application/json',body=json.dumps({'error':{'code':429,'message':'You exceeded your current quota. Quota exceeded for metric: generate_content_free_tier_requests, limit: 20','status':'RESOURCE_EXHAUSTED',
        'details':[{'@type':'type.googleapis.com/google.rpc.QuotaFailure','violations':[{'quotaId':q}]},{'@type':'type.googleapis.com/google.rpc.RetryInfo','retryDelay':'4s'}]}}));return
    r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"ok":True,"word_ok":True,"feedback":"טוב"},ensure_ascii=False)}]}}]}));return
  r.fulfill(status=500,body='x')
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const c=DW.find(x=>x.e==='realize');const k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:1,pv:2,due:0,log:[],t:1,used:[],trc:{en:'I did not realize the door was locked.',he:'לא קלטתי שהדלת הייתה נעולה.',src:'ai'}};
     WS={mode:'new',perWord:1,round:1,step:'tr',list:[k],all:[k],i:0,hint:0,t0:Date.now(),res:{typed:'לא הבנתי שהדלת נעולה',en:'I did not realize the door was locked.',he:'לא קלטתי שהדלת הייתה נעולה.',task:'tr',pend:1}};TRLIVE[k]=1;go({screen:'amwl'});trCheck(AMS.w[k],'לא הבנתי שהדלת נעולה',{en:WS.res.en,he:WS.res.he},k)})()""")
  if MODE=='day':
    pg.wait_for_timeout(8000);t=pg.inner_text('#app');print(N['n'],t[t.find('הבדיקה'):][:120])
    assert 'הבדיקה החכמה לא הצליחה' in t and 'בודקת שוב' not in t and N['n']<=12
    assert pg.evaluate("Object.keys(JSON.parse(localStorage.dictGemQD||'{}')).length>0")
    assert pg.evaluate("aiRun('','',null,{prompt:'x',bg:1}).then(r=>r.why)")=='quota'
    assert not e,e;print('OK day');sys.exit()
  vals=[];swapped=0
  for i in range(120):
    pg.wait_for_timeout(500)
    v=pg.evaluate("(document.querySelector('[data-left]')||{}).textContent||''")
    if v:vals.append(v)
    if v and not swapped:pg.evaluate("WS=JSON.parse(JSON.stringify(WS))");swapped=1
    if pg.evaluate("!!(WS.res&&WS.res.ai)"):break
  print(N['n'],vals[:12])
  assert len(set(vals))>1, 'countdown did not move'
  assert pg.evaluate("!!WS.res.ai"), 'no retry'
  assert not e,e;print('OK')
