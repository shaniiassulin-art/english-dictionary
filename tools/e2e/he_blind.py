# Dec 16 (her screenshot: "הרופא המוכשר חייב ___ ניתוח" with perform and conduct – both fit): the option check of a Hebrew-sentence question is blind
# (answer not named, options shuffled) and also tries each option in the English original's gap; a fitting wrong option is replaced
from playwright.sync_api import sync_playwright
import json,re
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
G={'n':0,'pr':''}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1;window.BGGAP=0');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or '';t=json.loads(d)['contents'][0]['parts'][0]['text'] if d else ''
    if 'She sees ONLY this Hebrew sentence' in t:
      G['n']+=1;G['pr']=t;j={"fit":['perform','conduct']} if G['n']==1 else {"fit":['perform']}
    elif 'also_fit' in t:j={"results":[{"also_fit":[]}]*20}
    else:j={"ok":True}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};['perform','conduct','compare','mention','carry','achieve'].forEach((e,i)=>{const c=DW.find(c=>c.e===e);if(!c)return;const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:i?2:1,lr:5,pv:2,due:i?Date.now()+5*864e5:Date.now()-1000,log:[],t:Date.now(),used:[]}});
    WS=null;go({screen:'amw'});wStart('rev');const k=Object.keys(AMS.w)[0];WS.list=[Object.keys(AMS.w)[3],k];WS.i=0;WS.all=Object.keys(AMS.w);WS.optBan={};WS.opts={};WS.opts[k]=['perform','conduct','compare','mention'];wSave();draw();const r=wHeRev(AMS.w[k]);optCheck(AMS.w[k],r.he,true,r.en)})()""")
  pg.wait_for_timeout(3000);pg.evaluate("WS.i=1;WS.res=null;WS.cur=null;wSave();draw()");pg.wait_for_timeout(500)
  O=[o.strip() for o in pg.locator('[data-wmc]').all_inner_texts()];print(G['n'],O,pg.evaluate("wTaskNow(AMS.w[WS.list[1]])"))
  assert G['n']>=1 and 'perform' in O and 'conduct' not in O,O
  assert '"perform"' not in G['pr'].split('Options')[0] and 'same sentence in English' in G['pr'],G['pr'][:600]
  assert not errs,errs;print('OK');b.close()
