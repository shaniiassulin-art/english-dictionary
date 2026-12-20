# Dec 20 (her requests): the reading passage is ONE short passage (8 most recent words), replaced only on "קטע חדש"; every word not in learning has "להחזיר ללמידה"
from playwright.sync_api import sync_playwright
import json
N={'n':0};WS9=[]
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'short reading passage' in d:
      N['n']+=1;r.fulfill(status=200,content_type='application/json',body=body({"en":"Dana had a plan. "+" ".join(f"She saw the {w} today." for w in WS9),"he":"דנה"}))
    else:r.fulfill(status=200,content_type='application/json',body=body({}))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);WS9.extend(pg.evaluate("DW.filter(c=>c.l===3&&!/[\\s#]/.test(c.e+c.id)).slice(0,9).map(c=>c.e)"));pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};DW.filter(c=>c.l===3&&!/[\s#]/.test(c.e+c.id)).slice(0,9).map(c=>c.e).forEach((e,i)=>{const c=DW.find(c=>c.e===e);const k=i==0?wKey(e):'c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:i==1?2:5,pv:2,due:0,log:[[Date.now()-i*1000,'mc',1]],t:Date.now()-i*1000,used:[]}});
    AMS.rp={p:[{en:'old 1',he:'',ws:[],t:1},{en:'old 2',he:'',ws:[],t:2}],t:2};amSave();go({screen:'amrp'})})()""")
  pg.wait_for_timeout(2500)
  r=pg.evaluate("[AMS.rp.p.length,document.querySelectorAll('.am-rp').length,document.querySelectorAll('[data-rpback]').length,document.body.innerText.includes('בלמידה עכשיו'),rpWords().length]")
  print(r,N);assert r==[1,1,7,True,8] and N['n']==1,r
  pg.evaluate("draw()");pg.wait_for_timeout(1500);assert N['n']==1
  pg.click('#rpNew');pg.wait_for_timeout(2500);print(N);assert N['n']==2 and pg.evaluate("AMS.rp.p.length")==1
  assert not errs,errs;print('OK');b.close()
