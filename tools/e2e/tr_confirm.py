# Nov 30: "בדיקה" in a translation step opens a window with her translation – back keeps the page unanswered, an edited text + "אישור" is what gets checked
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
SEEN=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'word_ok' in d:SEEN.append(d);j={"ok":True,"word_ok":True,"feedback":"טוב"}
    else:j={"ok":True}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};const c=DW.find(c=>c.e==='usually');const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,lr:1,due:0,log:[],t:Date.now(),used:[]};WS=null;wStart('collect',[k])})()""");pg.wait_for_timeout(2500)
  pg.wait_for_selector('#gsTr');pg.click('#gsTr');pg.wait_for_selector('#trIn',timeout=15000);pg.fill('#trIn','אני בדרך כלל הולך');pg.click('#trChk');pg.wait_for_timeout(300)
  assert pg.locator('#trCf').count()==1 and pg.input_value('#trCfIn')=='אני בדרך כלל הולך'
  pg.click('#trCfNo');pg.wait_for_timeout(300);assert pg.locator('#trCf').count()==0 and pg.evaluate("WS.res")is None
  pg.click('#trChk');pg.wait_for_timeout(300);pg.fill('#trCfIn','אני בדרך כלל הולכת לעבודה');pg.click('#trCfOk');pg.wait_for_timeout(2500)
  r=pg.evaluate("WS.res&&WS.res.typed");print(r);assert r=='אני בדרך כלל הולכת לעבודה' and any('הולכת לעבודה' in d for d in SEEN)
  assert not errs,errs;print('OK');b.close()
