# Dec 16 (her report "a word I don't know should go back ONE review, not 2"): through the real buttons – a wrong choice, "לא יודעת",
# the redo at the end of the round (wrong again) and leaving + coming back – the word drops exactly one review
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,5);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:i<2?4:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(2500)
  seen={}
  for step in range(12):
    k=pg.evaluate("WS&&WS.list[WS.i]")
    if not k or pg.locator('#wOn').count()==0 and pg.locator('[data-wmc]').count()==0 and pg.locator('#wGive').count()==0:break
    st=pg.evaluate(f"AMS.w['{k}'].st")
    if k not in seen:seen[k]=st
    wrong=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)")
    if wrong:pg.locator(f'[data-wmc="{wrong}"]').click(force=True)
    elif pg.locator('#wGive').count():pg.click('#wGive')
    else:break
    pg.wait_for_timeout(1200)
    if step==2:pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(600);pg.reload();pg.wait_for_timeout(2500);pg.evaluate("go({screen:'amwl'})");pg.wait_for_timeout(1500)
    if pg.locator('#wOn').count():pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_timeout(1500)
  r=pg.evaluate("Object.values(AMS.w).map(w=>[w.k,w.st])");print(seen,r)
  for k,st in r:
    if k in seen:assert st==max(1,seen[k]-1),(k,seen[k],st)
  assert not e,e;print('OK')
