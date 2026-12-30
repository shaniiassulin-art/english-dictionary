# Options show at once, never waiting for Gemini, and never change under her finger; close words are left out locally (Dec 24).
# A translation that holds the word's meaning is graded at once; Gemini's notes join later.
from playwright.sync_api import sync_playwright
import json,time
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
held=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:held.append(r))  # Gemini never answers
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  mk="""(st=>{AMS.w={};['illness','infection','disease','teacher','river','kitchen','doctor','brain'].forEach(e=>{const c=DW.find(c=>c.e===e);if(!c)return;const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;go({screen:'amw'});wStart('rev')})"""
  for st in (2,1):
    pg.evaluate(mk+f"({st})")
    n=pg.evaluate("WS.list.length")
    for i in range(n):
      pg.evaluate("i=>{WS.i=i;WS.res=null;WS.cur=null;WS.hint=0;draw()}",i)
      t=time.time()
      try:pg.wait_for_selector('[data-wmc]',timeout=700)
      except Exception:print(st,pg.evaluate("AMS.w[WS.list[WS.i]].e"),pg.inner_text('#app')[-120:]);assert 0
      e=pg.evaluate("AMS.w[WS.list[WS.i]].e");O=pg.evaluate("WS.opts[WS.list[WS.i]]");print(st,e,O,round(time.time()-t,2))
      near=pg.evaluate("e=>AMD.nr.s[e]||[]",e);assert len(O)==4 and not set(near)&set(O)
      if e=='illness':assert not {'infection','disease'}&set(O)  # same family out while the group has others
      if i==0:
        pg.wait_for_timeout(7000);assert pg.evaluate("WS.opts[WS.list[WS.i]]")==O and pg.locator('[data-wmc]').count()==4
  # translation
  pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>c.e==='illness'),k='c:'+c.id;window.TC=c;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:3,lv:2,t:Date.now(),log:[]};WS={mode:'new',perWord:1,round:3,nv:1,step:'tr',list:[k],all:[k],i:0,hint:0,res:null,ok:0,bad:0,t0:Date.now(),hist:[],from:'amw',opts:{}};wSave();go({screen:'amwl'});draw()})()""")
  pg.wait_for_selector('#gsTr');pg.click('#gsTr');pg.wait_for_selector('#trIn');held.clear();pg.fill('#trIn',pg.evaluate("TC.h[0].split(',')[0]")+' גדול');pg.click('#trChk');pg.click('#trCfOk');pg.wait_for_timeout(200)
  tx=pg.inner_text('#app');assert 'נכון! ✓' in tx and pg.locator('#wOn').count()==1,tx
  pg.wait_for_timeout(300);r=[x for x in held if 'word_ok' in (x.request.post_data or '')];assert r
  r[0].fulfill(status=200,content_type='application/json',body=body({"ok":True,"word_ok":True,"feedback":"הערה מג׳מיני"}));pg.wait_for_timeout(500)
  assert 'הערה מג׳מיני' in pg.inner_text('#app') and pg.evaluate("Object.values(AMS.w)[0].lr")==4
  assert not errs,errs;print('OK');b.close()
