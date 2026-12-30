# Dec 21 (her report: the check always starts at "try 2"): when every model is cooling down, the check waits as try 1 and then asks
import json
from playwright.sync_api import sync_playwright
N={'n':0}
def gem(r):
  if 'word_ok' in (r.request.post_data or ''):N['n']+=1
  r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps({"ok":True,"word_ok":True,"feedback":"טוב"},ensure_ascii=False)}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const ms=['gemini-flash-lite-latest','gemini-2.5-flash-lite','gemini-2.0-flash-lite','gemini-2.0-flash','gemini-2.5-flash','gemini-flash-latest'];window.GEMMODELS=ms;for(const m of ms)for(const k of gkList())GQM[gkId(k)+'|'+m]=Date.now()+5000;
     const c=DW.find(x=>x.e==='realize');const k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:3,lv:2,pv:2,due:0,log:[],t:1,used:[]};
     WS={mode:'new',perWord:1,round:3,nv:1,step:'tr',list:[k],all:[k],i:0,hint:0,t0:Date.now(),res:{typed:'לא הבנתי',en:'I did not realize it.',he:'לא הבנתי את זה.',task:'tr',pend:1}};TRLIVE[k]=1;go({screen:'amwl'});trCheck(AMS.w[k],'לא הבנתי',{en:WS.res.en,he:WS.res.he},k)})()""")
  pg.wait_for_timeout(1200);t=pg.inner_text('#app');print(N, pg.evaluate('JSON.stringify(WS.res)'), pg.evaluate('gqFreeIn()'));assert 'ניסיון 1 מתוך 5' in pg.evaluate('WS.res.wait') and N['n']==0
  pg.wait_for_timeout(8000);print(N['n']);assert pg.evaluate("!!(WS.res&&WS.res.ai)") and N['n']==1
  assert not e,e;print('OK');b.close()
