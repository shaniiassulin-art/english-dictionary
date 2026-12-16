# Dec 16 (her request): review 4 (hard sentence) with no exam sentence → Gemini writes a MEDIUM sentence (Nov 30 it was easy); an exam sentence is still used first
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
L=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'strict native-English editor' in d:j={"ok":True}
    elif ('Write ONE English sentence' in d or 'Write English sentence' in d):
      L.append('EASY' if 'Level: EASY' in d else 'HARD' if 'Level: HARD' in d else 'MED');j={"en":"I keep my case of pens on the desk." ,"he":"אני שומרת את קלמר העטים שלי על השולחן.","w_he":"קלמר"}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  def run(st,pool):
    L.clear()
    pg.evaluate("""(([st,pool])=>{AMS.w={};const c=DW.find(c=>c.id==='case#0');const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,due:Date.now()-1000,log:[],t:Date.now(),used:[]};
      SPOOLX=pool?[{t:'Although the case was complicated, the lawyers eventually reached an agreement that satisfied both sides.',he:'אף שהיה זה מקרה מסובך, עורכי הדין הגיעו להסכם.',src:'sc',lab:'x',lvl:3}]:[];SPXL=null;Object.keys(RVERR).forEach(k=>delete RVERR[k]);WS=null;go({screen:'amw'});wStart('rev')})""",[st,pool]);pg.wait_for_timeout(3000)
    return pg.evaluate("(Object.values(AMS.w)[0].rv||{}).en"),list(L)
  r4=run(4,False);print(pg.evaluate('[S.screen,WS&&WS.list,Object.values(AMS.w)[0].st,WS&&WS.step]'));print('review 4, no exam sentence',r4);assert r4[1]==['MED'] and r4[0].startswith('I keep')
  r2=run(2,False);print('review 2',r2);assert r2[1]==['EASY']
  r4b=run(4,True);print('review 4, exam sentence',r4b);assert r4b[1]==[] and r4b[0].startswith('Although')
  assert not errs,errs;print('OK');b.close()
