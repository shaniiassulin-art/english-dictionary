# the bottom word card lists every meaning of the word (Dec 9, her request)
from playwright.sync_api import sync_playwright
import json
def gem(r):
  return r.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'parts':[{'text':json.dumps({'ok':True,'word_ok':True,'feedback':'מעולה'})}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad();window.BGGAP=0");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const x=DIX['commercial'][0];const kk='c:'+x.id;
    AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:1,lr:3,lv:2,pv:2,due:0,log:[],t:1,add:1,trc:{en:'I saw a funny commercial on TV.',he:'ראיתי פרסומת מצחיקה בטלוויזיה.',src:'card'}};
    WS=null;go({screen:'amw'});wRound(3,[kk]);draw()}""");pg.wait_for_timeout(1500)
  pg.locator('#trIdk').click();pg.wait_for_timeout(1500)
  t=pg.inner_text('.am-allm');print(t)
  assert 'מסחרי' in t and 'פרסומת' in t and 'לומדים עכשיו' in t
  assert not e,e;print('OK')
