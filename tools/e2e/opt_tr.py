# 🌐 translate the answer options after answering (Nov 30, her request): exam questions (Gemini in context, Google fallback) and review choices (dictionary)
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
G={'n':0}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'Translate each answer option' in d:G['n']+=1;j={"o":["אופציה א","אופציה ב","אופציה ג","אופציה ד"]}
    elif 'Write ONE English sentence' in d:j={"en":"I usually walk to work.","he":"אני בדרך כלל הולכת לעבודה ברגל.","w_he":"בדרך כלל"}
    elif 'strict native-English editor' in d:j={"ok":True}
    else:j={"he":"משהו"}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem);pg.route('**/translate.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const id=Object.keys(AMD.q).find(i=>/^c/.test(i)&&AMD.q[i].t==='rc'&&AMD.q[i].o.length===4);window._id=id;amStart([id],'t','learn','am','rc')})()""");pg.wait_for_timeout(1200)
  assert pg.locator('#amOtr').count()==0,'no translation before answering'
  pg.locator('.ax-rad').first.click();pg.wait_for_timeout(300);pg.click('#amChk');pg.wait_for_timeout(1000)
  if pg.locator('#amOtr').count()==0:
    pg.evaluate("for(const b of document.querySelectorAll('button'))if(/^חזרה לשאלה|לתשובה/.test(b.innerText)){b.click();break}");pg.wait_for_timeout(600)
  print(pg.evaluate("AQ.st[AQ.i].fb"),pg.locator('#amOtr').count())
  pg.click('#amOtr');pg.wait_for_timeout(2500)
  t=pg.locator('.ax-opts').inner_text();print(t[:200]);assert 'אופציה' in t and G['n']==1
  pg.click('#amOtr');pg.wait_for_timeout(300);assert 'אופציה' not in pg.locator('.ax-opts').inner_text()
  pg.click('#amOtr');pg.wait_for_timeout(500);assert G['n']==1,'cached'
  # review choice
  pg.evaluate("""(()=>{AMS.w={};[['usually',2],['important',2]].forEach(([e,st])=>{const c=DW.find(c=>c.e===e);const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;go({screen:'amw'});wStart('rev')})()""");pg.wait_for_timeout(3000)
  assert pg.locator('#wOtr').count()==0
  pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(800);pg.click('#wOtr');pg.wait_for_timeout(400)
  m=pg.locator('.am-opt small.am-otr').all_inner_texts();print(m);assert len(m)>=2 and any(m)
  assert not errs,errs;print('OK');b.close()
