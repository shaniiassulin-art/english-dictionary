# Dec 31 (her request): the widget is off – nothing is sent or taken, grey tab, a page that only says so, ?wg=1 opens the site as usual; and the round counts inside a round = the new-words page
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];hit=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.on('request',lambda r:hit.append(r.url) if '/api/widget' in r.url else 0)
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
  pg.goto('http://localhost:8765/?wg=1');pg.wait_for_timeout(2500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("SYNC.state='ok';go({screen:'wgt'})");pg.wait_for_timeout(700);t=pg.inner_text('#app');assert 'כבוי' in t and pg.locator('#app .wg-r,#wgGo,#wgUp').count()==0;assert pg.locator('.ds-tabs .dead').count()==1;pg.screenshot(path='/tmp/off.png')
  r=pg.evaluate("""(()=>{const T=dayKey(),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};WS=null;const cs=DW.filter(c=>c.l===3&&!/ /.test(c.e)).slice(0,14),ks=cs.map((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:i<11?2:3,wc:i<2?1:null,due:now+1e8,t:1,add:1,pv:2,lv:3,log:[[now-9e7,'first',1,0],[now-8e7,'first',1,0]]};AMS.so[k]=1;return k});
    const bad=ks[13];AMS.w[bad].lr=2;AMS.w[bad].log=[[now-9e7,'r2',1,0]];amFixW();const back=AMS.w[bad].lr;AMS.w[bad].st=5;ks.pop();
    const x={id:T+'|new0',k:'new',m:32,n:13,d:13,done:0,used:0,sorted:1,ws:ks,srt:ks};AMS.jp[T]={b:[x],t:now,m1:1,w60:1,c30:1,w30:1};go({screen:'amnw',jb:x.id});return back})()""");assert r==1,r
  pg.wait_for_timeout(500);n=lambda:pg.evaluate("[...document.querySelectorAll('[data-round] small')].map(x=>+x.textContent)")
  a=n();pg.click('#nwGo');pg.wait_for_timeout(700);c=n();print(a,c,pg.locator('.am-bar').inner_text());assert a==c==[0,11,2,0] and 'בקבוצה' not in pg.locator('.am-bar').inner_text()
  # a right answer of a word that passed a choosing round on the widget goes to round 3, like every word
  assert pg.evaluate("(()=>{const w=AMS.w[WS.list[WS.i]];w.wc=1;WS.res={ok:true,typed:'x'};wAfter(w,true);return lrOf(wLive(w))})()")==3
  pg.evaluate("WS.res=null;wRoundSwitch(3)");pg.wait_for_timeout(500);assert pg.evaluate("WS.round")==3
  assert not hit,hit;assert not e,e;print('OK')
