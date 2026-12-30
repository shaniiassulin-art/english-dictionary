# "לא יודעת" in the translation step on a sentence with no stored Hebrew (reading passage): the right translation must arrive (Dec 9, her screenshot)
from playwright.sync_api import sync_playwright
import json
def gem(r):
  body=r.request.post_data or ''
  return r.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'parts':[{'text':json.dumps({'he':'חוץ מאלה שהוזכרו למעלה, יש בעולם עוד מעט ערי מדינה.'})}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad();window.BGGAP=0");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const x=DW.find(c=>c.e==='mention');const kk='c:'+x.id;
    AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:1,lr:3,lv:2,pv:2,due:0,log:[],t:1,add:1,trc:{en:'Other than those mentioned above, few other city-states exist in the world.',he:'',src:'rd'}};
    WS=null;go({screen:'amw'});wRound(3,[kk]);draw()}""");pg.wait_for_timeout(1500)
  pg.locator('#trIdk').click();pg.wait_for_timeout(2500);t=pg.inner_text('.screen');print(t[:500])
  assert 'שהוזכרו' in t,'translation shown'
  assert not e,e;print('OK')
