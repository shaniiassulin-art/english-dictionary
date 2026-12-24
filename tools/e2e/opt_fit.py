# wrong options that also fit the sentence are replaced before the options show (Dec 1, her screenshot: rat / rodent)
from playwright.sync_api import sync_playwright
import json,re
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
G={'n':0,'bad':None}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'You do NOT know which option' in d:
      G['n']+=1;m=re.search(r'Options: (\[[^\]]*\])',json.loads(d)['contents'][0]['parts'][0]['text']);opts=[o for o in json.loads(m.group(1)) if o!='usually']
      assert 'usually' in json.loads(m.group(1)) and 'Correct answer' not in d  # blind: the answer isn't named
      if G['n']==1:G['bad']=opts[0];j={"fit":['usually',opts[0]]}
      else:j={"fit":['usually']}
    elif ('Write ONE English sentence' in d or 'Write English sentence' in d):j={"en":"I usually walk to work.","he":"אני בדרך כלל הולכת לעבודה ברגל.","w_he":"בדרך כלל"}
    elif 'strict native-English editor' in d:j={"ok":True}
    else:j={"he":"משהו"}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};[['usually',2],['important',3]].forEach(([e,st])=>{const c=DW.find(c=>c.e===e);const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;go({screen:'amw'});WS={mode:'rev',step:'recall',list:Object.keys(AMS.w).reverse(),i:0,hint:0,res:null,re:[],opts:{},ok:0,bad:0,t0:Date.now(),hist:[],from:'amw'};wSave();go({screen:'amwl'});draw();const ku=Object.keys(AMS.w)[0];optCheck(AMS.w[ku],blankOut((wRevSent(AMS.w[ku])||{en:'I usually walk to work.'}).en,'usually'),false,'');window.KU=ku})()""")
  pg.wait_for_timeout(500);seen_wait=pg.locator('text=מכינה תשובות').count()+pg.locator('text=מכינה משפט').count()
  pg.wait_for_timeout(4000);pg.evaluate("WS.i=1;WS.res=null;WS.cur=null;wSave();draw()");pg.wait_for_timeout(300)
  O=pg.locator('[data-wmc]').all_inner_texts();print(G,O,seen_wait)
  assert G['n']==1 and len(O)==4 and G['bad'] not in [o.strip() for o in O] and 'usually' in [o.strip() for o in O]
  # reload: checked options stay, no new check
  pg.reload();pg.wait_for_timeout(3000);O2=pg.locator('[data-wmc]').all_inner_texts();print(O2,G['n'])
  assert sorted(O2)==sorted(O) and G['n']==1
  assert not errs,errs;print('OK');b.close()
