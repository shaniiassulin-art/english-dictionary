# Dec 31 (her request): away over an hour -> the journey; within the hour -> exactly the same screen (reload = closed app, visibility = app in the background). And round counts move on a right answer.
from playwright.sync_api import sync_playwright
U='http://localhost:8765/'
with sync_playwright() as p:
  b=p.chromium.launch();cx=b.new_context(viewport={'width':390,'height':844});pg=cx.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
  pg.goto(U);pg.evaluate("amLoad()");pg.wait_for_timeout(2500);scr=lambda:pg.evaluate('S.screen')
  # a closed app: another page of the site's storage, then opened again after `m` minutes
  def reopen(m,q=''):
    pg.goto(U+'manifest.webmanifest');pg.evaluate("m=>localStorage.setItem('dictLastT',String(Date.now()-m*6e4))",m);pg.goto(U+q);pg.wait_for_timeout(1800)
  def back(m):
    pg.evaluate("""m=>{const f=v=>{Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))};f('hidden');const n=Date.now;Date.now=()=>n()+m*6e4;f('visible');Date.now=n;LASTT=n()}""",m);pg.wait_for_timeout(500)
  screens=['home','level','group','words','amqh','amp','amwm','sent','tr','days','wgt','ammt','amnw']
  for s in screens:
    pg.evaluate("s=>{if(s==='amnw'){const x=jrPlan(dayKey()).b?0:0}go({screen:s,l:3,g:1,wl:'group',filter:'u',wf:'all'})}",s) if s!='amnw' else pg.evaluate("(()=>{go({screen:'am'});const x=AMS.jp[dayKey()].b.find(b=>b.k==='new');go({screen:'amnw',jb:x.id})})()")
    pg.wait_for_timeout(300);a=pg.inner_text('#app .screen')[:300];sc=scr();assert sc==s,(s,sc)
    pg.evaluate("scrollTo(0,300)");pg.wait_for_timeout(400);y=pg.evaluate('scrollY')
    back(59);assert scr()==s,s
    reopen(59);assert scr()==s,(s,scr());assert abs(pg.evaluate('scrollY')-y)<5,(s,y,pg.evaluate('scrollY'))
    if s not in('amp','amnw','home'):assert pg.inner_text('#app .screen')[:300]==a,s
    back(61);assert scr()=='am',s
    pg.evaluate("s=>go({screen:s})",s);pg.wait_for_timeout(200);reopen(61);assert scr()=='am',s;assert pg.evaluate('scrollY')==0
  # quiz, result
  pg.evaluate("startQuiz(DW.slice(0,3),'בדיקה','home','TST')");pg.wait_for_timeout(300);reopen(30);assert scr()=='quiz';reopen(70);assert scr()=='am'
  assert pg.evaluate("!!SESS.TST")
  pg.evaluate("S.active='TST';loadQ('TST');Q.i=2;Q.mist=Q.list.slice(0,1);Q.done=1;go({screen:'result'})");pg.wait_for_timeout(300);t=pg.inner_text('#app');reopen(5);assert scr()=='result' and pg.inner_text('#app')==t
  pg.click('#back');pg.wait_for_timeout(300);assert scr()=='home'
  # a learning round with half-typed text; after an hour the round itself waits in place. An open sheet closes. Round counts.
  pg.evaluate("""(()=>{const T=dayKey(),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};WS=null;const cs=DW.filter(c=>c.l===3&&!/ /.test(c.e)).slice(0,13),ks=cs.map((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:i<11?2:3,due:now+1e8,t:1,add:1,pv:2,lv:3,log:[[now-9e7,'first',1,0]]};AMS.so[k]=1;return k});
    const x={id:T+'|new0',k:'new',m:32,n:13,d:13,done:0,used:0,sorted:1,ws:ks,srt:ks};AMS.jp[T]={b:[x],t:now,m1:1,w60:1,c30:1,w30:1};amSave();go({screen:'amnw',jb:x.id})})()""");pg.wait_for_timeout(500)
  n=lambda:pg.evaluate("[...document.querySelectorAll('[data-round] small')].map(x=>+x.textContent)")
  assert n()==[0,11,2,0];pg.click('#nwGo');pg.wait_for_timeout(500);assert n()==[0,11,2,0]
  pg.fill('#wAns','חצי');pg.wait_for_timeout(700);k=pg.evaluate("WS.list[WS.i]");reopen(20)
  assert scr()=='amwl' and pg.evaluate("WS.list[WS.i]")==k and pg.input_value('#wAns')=='חצי'
  pg.evaluate("amSheet('א','ב')");back(90);assert scr()=='am' and not pg.locator('#amSheet').count();assert pg.evaluate("WS.list[WS.i]")==k
  pg.evaluate("go({screen:'amwl'})");pg.wait_for_timeout(300)
  for i in range(4):
    pg.fill('#wAns',pg.evaluate("AMS.w[WS.list[WS.i]].h.split(/[,\\/]/)[0].trim()"));pg.click('#wGo');pg.wait_for_timeout(900);c=n();print(c);assert c[1]==10-i and c[2]==3+i,c
    pg.click('#wOn');pg.wait_for_timeout(500)
  pg.evaluate("go({screen:'amnw'})");pg.wait_for_timeout(300);assert n()==[0,7,6,0],n()
  # a simulation left open: its clock stops when she left
  pg.evaluate("(()=>{const s=Object.keys(AMD.q).slice(0,3);AQ={mode:'exam',ids:s,i:0,st:{},t0:Date.now()-6e4,name:'x'};amSaveQ()})()");reopen(120);p0=pg.evaluate("[(Date.now()-AQ.paused)/6e4,S.screen]");assert 119<p0[0]<122 and p0[1]=='am',p0
  # a notification after a long time still opens the work
  reopen(300,'?part=1');pg.wait_for_timeout(6000);print('part ->',scr());assert scr() in('amnw','amwl')
  assert not e,e;print('OK');b.close()
