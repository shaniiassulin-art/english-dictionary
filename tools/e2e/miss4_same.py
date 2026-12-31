# A mistake in review 4 keeps its sentence for the next day (options drawn anew); a right answer uses it up; reviews 1-2 still get another sentence (her request, Jan 1)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':393,'height':852});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad().then(()=>0)");pg.wait_for_timeout(1500)
  def setup(st):
    pg.evaluate("amLoad().then(()=>0)")
    return pg.evaluate("""(st)=>{AMS.w={};const cs=DW.filter(c=>c.l<=3&&AMD.sb[c.id]&&wPos(c.e,c.h[0])===wPos('house','בית')).slice(0,14);cs.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,lv:3,due:i?Date.now()+9e8:Date.now()-1000,log:[[Date.now()-9e8,'first',1,0]],t:Date.now(),add:Date.now()-9e8}});
      const k='c:'+cs[0].id;WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,from:'amw',t0:Date.now()};wSave();go({screen:'amwl'});return k}""",st)
  def shown():
    pg.wait_for_selector('[data-wmc]',timeout=8000);return pg.evaluate("[WS.shown.task,WS.shown.en||WS.shown.he,[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc)]")
  def answer(k,right):
    pg.evaluate("([k,r])=>{[...document.querySelectorAll('[data-wmc]')].find(x=>(x.dataset.wmc===AMS.w[k].e)===r).click()}",[k,right]);pg.wait_for_timeout(300)
  def again(k):  # the next day, after a reload
    pg.evaluate("(k)=>{AMS.w[k].due=Date.now()-1000;WS=null;wSave();amSave()}",k);pg.wait_for_timeout(300);pg.reload();pg.wait_for_timeout(2500)
    pg.evaluate("(k)=>{WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,from:'amw',t0:Date.now()};wSave();go({screen:'amwl'})}",k)
  k=setup(4);a=shown();opts=[sorted(a[2])]
  for n in range(3):
    answer(k,False);txt=pg.inner_text('#app');assert 'אותו משפט ותשובות אחרות' in txt,txt[:500]
    again(k);c=shown();assert c[:2]==a[:2],(a,c);opts.append(sorted(c[2]))
  print(a[:2],opts);assert len({tuple(o) for o in opts})>1
  assert 'כבר היה אצלך' not in pg.inner_text('#app')
  # right, then "I don't know": also kept; cancel -> graded right again
  answer(k,True);pg.wait_for_timeout(700);pg.click('#wNoK');pg.wait_for_timeout(300);q=pg.evaluate("k=>[AMS.w[k].st,AMS.w[k].rv&&AMS.w[k].rv.en,WS.res]",k);assert q[:2]==[4,a[1]]
  pg.wait_for_timeout(700);pg.click('#wNoU');pg.wait_for_timeout(300);r=pg.evaluate("k=>[AMS.w[k].st,!!AMS.w[k].rv,(AMS.w[k].used||[]).includes(AMS.w[k].e)]",k);assert r[0]==5 and not r[1],r
  # Hebrew sentence in review 4 (fallback): kept too
  h=pg.evaluate("""()=>{const k=Object.keys(AMS.w)[1],w=AMS.w[k];WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,res:{task:'hecl',he:'זה _____ גדול.',en:'This is it.',src:'dict',ok:false,st0:4}};wAfter(w,false);WS.res=null;return [wTaskNow(w),(wHeRev(w)||{}).he,w.used||[]]}""")
  print(h);assert h[0]=='hecl' and h[1]=='זה _____ גדול.' and 'he:זה _____ גדול.' not in h[2]
  # review 2 still changes its sentence
  k=setup(2);a=shown();answer(k,False);assert 'עם שאלה אחרת' in pg.inner_text('#app');again(k);c=shown();print(a[1],'->',c[1]);assert a[1]!=c[1]
  assert not e,e;print('OK')
