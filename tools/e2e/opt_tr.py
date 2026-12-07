# after answering, tapping an answer option shows its translation in the popup (Nov 30, her request – no translations under every option):
# exam questions (book note / Gemini in context / Google), review choices (the word popup)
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
    elif ('Write ONE English sentence' in d or 'Write English sentence' in d):j={"en":"I usually walk to work.","he":"אני בדרך כלל הולכת לעבודה ברגל.","w_he":"בדרך כלל"}
    elif 'strict native-English editor' in d:j={"ok":True}
    else:j={"he":"משהו","sent_he":"x"}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem);pg.route('**/translate.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const id=Object.keys(AMD.q).find(i=>/^c/.test(i)&&AMD.q[i].t==='rc'&&AMD.q[i].o.length===4);amStart([id],'t','learn','am','rc')})()""");pg.wait_for_timeout(1200)
  pg.locator('.ax-rad').first.click();pg.wait_for_timeout(300);pg.click('#amChk');pg.wait_for_timeout(1000)
  for _ in range(3):
    if pg.locator('.ax-opt').count():break
    pg.evaluate("for(const b of document.querySelectorAll('button'))if(/^חזרה לשאלה|לתשובה/.test(b.innerText)){b.click();break}");pg.wait_for_timeout(600)
  t=pg.locator('.ax-opts').inner_text();assert 'אופציה' not in t and pg.locator('#amOtr').count()==0,'no translations under the options'
  pg.locator('.ax-opt .ax-rad').nth(2).click(force=True);pg.wait_for_timeout(2500)
  t=pg.inner_text('#amPop');print(t);assert 'אופציה ג' in t and G['n']==1
  pg.click('#popX');pg.locator('.ax-opt .ax-rad').nth(1).click(force=True);pg.wait_for_timeout(800);assert 'אופציה ב' in pg.inner_text('#amPop') and G['n']==1,'cached'
  pg.click('#popX')
  # sc option (book note) – the option is one word → the word popup
  pg.evaluate("""(()=>{const id=Object.keys(AMD.q).find(i=>/^c/.test(i)&&AMD.q[i].t==='rs');amStart([id],'t','learn','am','rs')})()""");pg.wait_for_timeout(1200)
  pg.locator('.ax-rad').first.click();pg.wait_for_timeout(300);pg.click('#amChk');pg.wait_for_timeout(1000)
  for _ in range(3):
    if pg.locator('.ax-opt').count():break
    pg.evaluate("for(const b of document.querySelectorAll('button'))if(/^חזרה לשאלה|לתשובה/.test(b.innerText)){b.click();break}");pg.wait_for_timeout(600)
  he=pg.evaluate("AMD.q[AQ.cur].oh[1]");pg.locator('.ax-opt .ax-rad').nth(1).click(force=True);pg.wait_for_timeout(600)
  t=pg.inner_text('#amPop');print(t[:120]);assert he[:6] in t and 'מהספר' in t
  pg.click('#popX')
  # review choice
  pg.evaluate("""(()=>{AMS.w={};[['usually',2],['important',2]].forEach(([e,st])=>{const c=DW.find(c=>c.e===e);const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;go({screen:'amw'});wStart('rev')})()""");pg.wait_for_timeout(3000)
  pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(800);assert pg.locator('#wOtr').count()==0 and pg.locator('.am-otr').count()==0
  o=pg.locator('[data-wmc]').nth(1).get_attribute('data-wmc');pg.wait_for_timeout(700);pg.locator('[data-wmc]').nth(1).click(force=True);pg.wait_for_timeout(800)
  t=pg.inner_text('#amPop');print(o,t[:100]);assert o in t
  assert not errs,errs;print('OK');b.close()
