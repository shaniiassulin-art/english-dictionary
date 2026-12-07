# Nov 30 (her report): the translation fix works from the shown text, a sentence fix keeps the options, a tap right after answering doesn't skip the word
from playwright.sync_api import sync_playwright
import json,re
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'is not logical or not correct' in d:j={"ok":False,"problem":"x","en":"I usually drink coffee in the morning.","he":"אני [[בדרך כלל]] שותה קפה בבוקר."}
    elif 'strict native-English editor' in d:j={"ok":True}
    elif 'Check the Hebrew translation' in d:j={"he":"תרגום מתוקן","changed":True}
    elif ('Write ONE English sentence' in d or 'Write English sentence' in d):j={"en":"I usually walk to work.","he":"אני בדרך כלל הולכת לעבודה ברגל.","w_he":"בדרך כלל"}
    else:j={"he":"משהו"}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};[['usually',2],['important',3]].forEach(([e,st])=>{const c=DW.find(c=>c.e===e);const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;go({screen:'amw'});wStart('rev')})()""");pg.wait_for_timeout(3000)
  O=lambda:pg.locator('[data-wmc]').all_inner_texts()
  o1=O();pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(100)
  pg.locator('#wOn').click();pg.wait_for_timeout(300);r=pg.evaluate("[WS.i,!!WS.res]");print('quick 2nd tap',r);assert r==[0,True],'a tap right after answering is ignored'
  # the translation button works with only the translation shown on the page (TRC emptied, as after a reload)
  pg.evaluate("Object.keys(TRC).forEach(k=>delete TRC[k])");pg.locator('[data-trfix]').first.click();pg.wait_for_timeout(1500)
  r=pg.evaluate("Object.keys(TRC).filter(k=>TRC[k].src==='תוקן')");print('fixed',r);assert r==['i usually walk to work.']
  pg.click('#wBadS');pg.wait_for_timeout(2000);o2=O();print(o1,o2);assert sorted(o1)==sorted(o2),'options kept after the sentence fix'
  assert not errs,errs;print('OK');b.close()
