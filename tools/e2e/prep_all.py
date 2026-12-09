# Dec 7: a review round prepares every word's sentence (+ option check) in the background from the start, not only the next 3
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'Check each candidate' in d:
      q=json.loads(d)['contents'][0]['parts'][0]['text'];L=[x for x in q.split('\n') if x[:2] in ('1.','2.','3.')];j={"results":[{"ok":True} for x in L]}
    elif 'THREE different candidates' in d:
      q=json.loads(d)['contents'][0]['parts'][0]['text'];import re;m=re.search(r'word "([^"]+)"',q);w=m.group(1) if m else 'x'
      j={"items":[{"en":f"Every morning I {w} with my small brother at home.","he":"","w_he":""}]}
    elif 'also_fit' in d or 'You do NOT know' in d:j={"also_fit":[],"fit":[]}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  n=pg.evaluate("""(()=>{AMS.w={};SPOOLX=[];const C=DW.filter(c=>c.l===3&&!/\\s/.test(c.e)).slice(0,8);C.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,due:Date.now()-1000,log:[],t:Date.now()-i,used:[c.s]}});
    WS=null;go({screen:'amw'});wStart('rev');return WS.list.length})()""")
  pg.wait_for_timeout(12000)
  r=pg.evaluate("WS.list.map(k=>!!(AMS.w[k].rv&&AMS.w[k].rv.en))");print(n,r)
  assert sum(r)>=6,'most of the round is ready ahead'
  assert not errs,errs;print('OK');b.close()
