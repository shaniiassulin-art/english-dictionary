# Nov 30: a fix of "⚠️ המשפט לא הגיוני" passes the strict check before it is used; a rejected fix is asked again
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
N={'fix':0}
BAD='I usually the gym go morning in.';GOOD='I usually go to the gym in the morning.'
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'is not logical or not correct' in d:
      N['fix']+=1;e=BAD if N['fix']==1 else GOOD;j={"ok":False,"problem":"x","en":e,"he":"אני [[בדרך כלל]] הולכת לחדר כושר בבוקר." if e==GOOD else "אני [[בדרך כלל]] כושר הולכת."}
    elif 'strict native-English editor' in d:j={"ok":BAD not in d}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>c.e==='usually');const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]};WS=null;go({screen:'amw'});wStart('rev')})()""");pg.wait_for_timeout(2500)
  pg.click('#wBadS');pg.wait_for_timeout(3000)
  r=pg.evaluate("[N=Object.values(AMS.w)[0].rvh,WS.res]");print(N,r)
  assert N['fix']==2 and r[0]['en']==GOOD and r[1] is None
  assert not errs,errs;print('OK');b.close()
