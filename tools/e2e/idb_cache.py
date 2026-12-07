# Dec 7 (her request – "find another way", explanations / word hints / sentences still slow):
# 1) Gemini answers are kept in IndexedDB (localStorage is small and failed silently) – after a reload an explanation is there, nothing asked again;
#    an old dictAmAi in localStorage is moved over and removed.
# 2) background requests wait while something she is looking at is being asked.
# 3) sentences from other dictionary cards (same meaning) – at once, no Gemini.
from playwright.sync_api import sync_playwright
import json,time
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
LOG=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or '';q=json.loads(d)['contents'][0]['parts'][0]['text'] if d else ''
    LOG.append((time.time(),q[:40]))
    if 'FG-SLOW' in q:time.sleep(2)
    r.fulfill(status=200,content_type='application/json',body=body({"ok":True,"x":q[:8]}))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1000)
  # an old cache in localStorage
  pg.evaluate("localStorage.setItem('dictAmAi',JSON.stringify({'s1|csc5-1':{translation:'ישן-מאוחסן',understand:[],steps:['צעד'],options:[],answer:'a',rule:'r',t:1}}))")
  pg.reload();pg.wait_for_timeout(2500)
  r=pg.evaluate("IDB.get('amai').then(v=>[!!(v&&v['s1|csc5-1']),localStorage.getItem('dictAmAi')])");print('moved',r)
  assert r==[True,None],r
  pg.evaluate("AMAI['xw1|test']={a:1,t:Date.now()};amAiSave()");pg.wait_for_timeout(1200);print(pg.evaluate("IDB.get('amai').then(v=>Object.keys(v||{}))"));pg.reload();pg.wait_for_timeout(1500)
  r=pg.evaluate("[!!AMAI['xw1|test'],!!AMAI['s1|csc5-1'],AMAIOK]");print('after reload',r);assert r==[True,True,True]
  n0=len(LOG);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  r=pg.evaluate("aiCached('s1|csc5-1','x').then(v=>v.translation)");print(r);assert r=='ישן-מאוחסן'
  # foreground first
  LOG.clear()
  pg.evaluate("aiRun('','',null,{prompt:'FG-SLOW please'});setTimeout(()=>aiRun('','',null,{prompt:'BG-LATER please',bg:1}),100)")
  pg.wait_for_timeout(4000);print(LOG)
  fg=[t for t,q in LOG if 'FG-SLOW' in q][0];bg=[t for t,q in LOG if 'BG-LATER' in q][0];assert bg-fg>=1.8,(bg-fg)
  # dictionary sentences
  LOG.clear()
  r=pg.evaluate("""(()=>{const c=DW.find(c=>c.e==='case'&&c.h[0]==='מקרה');const k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[c.s]};
     WS={mode:'rev',step:'recall',list:[k],i:0,t0:1,re:[],opts:{}};const w=AMS.w[k];const en=wRevSent(w);delete w.rv;WS.cur=null;const he=wHeRev(w);return [en&&en.en,en&&en.src,he&&he.he,he&&he.en,he&&he.src]})()""")
  print(r);assert r[0] and r[1]=='dict' and r[2] and '_____' in r[2] and r[4]=='dict2'
  pg.wait_for_timeout(800);print('gemini calls',LOG);assert not [q for t,q in LOG if 'sentence' in q.lower()]
  assert not errs,errs;print('OK');b.close()
