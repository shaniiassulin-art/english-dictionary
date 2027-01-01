# more words light the words step again (one row), and when they are finished the reviews light up by themselves; every row can be tapped (her request, Jan 1)
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':393,'height':852});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for h in ['firestore','generativelanguage']: pg.route(f'**/{h}.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad().then(()=>0)");pg.wait_for_timeout(1500)
  MK="""(n,lv,st,lr,log)=>DW.filter(c=>c.l===lv&&!isY(c)&&!AMS.w['c:'+c.id]).slice(0,n).map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr,pv:2,lv:3,due:wNextMorning(),log,t:amNow(),used:[]};return k})"""
  pg.evaluate("""(()=>{window.gkList=()=>[];window.MK=%s;AMS.w={};AMS.js=dayKey();AMS.ka={[dayKey()]:[[],1]};const T=dayKey(),P=jrPlan(T);jrNorm(T,P);const x=P.b.find(b=>b.k==='new'&&!b.bo);
    x.ws=MK(3,4,1,5,[[amNow(),'r2',1,0]]);x.d=x.n;x.used=20*6e4;AMS.tm={[T]:70*6e4};WS=null;amSave();go({screen:'am'})})()"""%MK)
  pg.wait_for_timeout(600)
  ST="[...document.querySelectorAll('.jh-st.row')].map(b=>[b.dataset.jstep.split('|')[1].replace(/\\d+$/,''),b.classList.contains('on')?'blue':'grey'])"
  s=pg.evaluate(ST);print('words finished, left without סיום:',s);assert s==[['new','grey'],['rev','grey']]   # nothing due yet
  pg.screenshot(path='/tmp/sb/hub1.png')
  # a review is waiting: reviews are blue, and more words can still be chosen
  pg.evaluate("(()=>{const k=MK(1,5,2,5,[])[0];AMS.w[k].due=amNow()-1000;amSave();draw()})()");s=pg.evaluate(ST);print('review due:',s);assert s==[['new','grey'],['rev','blue']]
  pg.screenshot(path='/tmp/sb/hub2.png')
  # the grey words row: more words / what I answered
  pg.click('[data-jstep*="|new"]');pg.wait_for_timeout(300);assert pg.locator('#nsMore').count()==1 and pg.locator('[data-nsv]').count()==1
  pg.click('#nsMore');pg.wait_for_timeout(600);assert pg.evaluate("S.screen")=='amnw'
  pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(400);s=pg.evaluate(ST);print('more words chosen:',s);assert s==[['new','blue'],['rev','grey']]
  assert pg.locator('#jrMoreW').count()==0;pg.screenshot(path='/tmp/sb/hub3.png')
  pg.click('[data-jstep*="|rev"]');pg.wait_for_timeout(500);assert pg.evaluate("S.screen")=='amwl','the grey reviews open too'
  pg.evaluate("WS=null;wSave();go({screen:'am'})")
  # the extra words are finished (left without סיום) -> reviews blue, words grey
  pg.evaluate("""(()=>{const x=jrPlan(dayKey()).b.find(b=>b.more&&!b.bo);x.ws=MK(2,6,1,5,[[amNow(),'r2',1,0]]);x.ws.forEach(k=>AMS.w[k].due=amNow()-1000);x.d=2;amSave();draw()})()""")
  s=pg.evaluate(ST);print('more words finished:',s);assert s==[['new','grey'],['rev','blue']]
  # again, from the link
  pg.click('#jrMoreW');pg.wait_for_timeout(500);assert pg.evaluate("S.screen")=='amnw';pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(300);assert pg.evaluate(ST)==[['new','blue'],['rev','grey']]
  assert pg.evaluate("jrGap().days")==0 and pg.evaluate("(()=>{const P=jrPlan(dayKey());P.b.forEach(x=>{if(x.k==='rev')x.done=1});return jrDone(P)})()")
  assert not e,e;print('OK')
