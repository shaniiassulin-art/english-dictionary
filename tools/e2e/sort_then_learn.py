# Dec 31 (her questions): sorted yesterday, not learned -> today they can be learned at once, never sorted again, also when today's batch already holds carried words + 12 unsorted; and sorted words never wait for the rest to be sorted
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
  pg.goto('http://localhost:8765/');pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  def setup(ns,carry):
    return pg.evaluate("""([ns,carry])=>{const T=dayKey(),Y=kAdd(T,-1),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};SESS={};WS=null;wSave();KNOW={};
      const cs=DW.filter(c=>c.l===3&&!/ /.test(c.e)),mk=(a,z,o)=>cs.slice(a,z).map(c=>{const k='c:'+c.id;AMS.w[k]=Object.assign({k,e:c.e,h:c.h[0],st:0,t:1,add:now-9e7},o);return k});
      const so=mk(0,ns);so.forEach(k=>AMS.so[k]=now-8e7);const ca=mk(20,20+carry,{st:1,lr:2,pv:2,lv:3,due:now+1e8,log:[[now-9e7,'first',1,0]]}),un=mk(40,52);
      AMS.jp[Y]={b:[{id:Y+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0,ws:so.slice(),srt:so.slice(),sorted:now-8e7}],t:1,m1:1,w60:1,c30:1,w30:1};
      const x={id:T+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0,ws:ca.concat(un),carry:ca};AMS.jp[T]={b:[x],t:now,m1:1,w60:1,c30:1,w30:1};amSave();go({screen:'amnw',jb:x.id});
      return {so,ca,un,inB:so.every(k=>x.ws.includes(k)),toS:jsToSort(x).length,n:x.ws.length}}""",[ns,carry])
  R=setup(12,2);pg.wait_for_timeout(400);assert R['inB'] and R['toS']==0 and R['n']==14,R;assert not pg.locator('#jsGo').count() and pg.locator('#nwGo').count()
  for ns,ca in ((5,2),(5,0),(1,0)):
    R=setup(ns,ca);pg.wait_for_timeout(400);assert R['inB'] and R['toS']==12-ns and R['n']==12+ca,R
    print(pg.inner_text('.jh-hero'));assert pg.locator('#jsGo').count()==1;pg.screenshot(path='/tmp/sl.png')
    N="[...document.querySelectorAll('[data-round] small')].map(x=>+x.textContent)";c=pg.evaluate(N);assert c==[ns,ca,0,0],c;pg.click('#nwGo');pg.wait_for_timeout(500);assert pg.evaluate(N)==c;g=pg.evaluate("[S.screen,WS.all]");assert g[0]=='amwl' and len(g[1])==min(5 if ns+ca==5 else 4,ns+ca) and set(g[1])<=set(R['so']+R['ca']),g
  # sorting the rest is still there; stopping it in the middle -> the marked ones can be learned at once
  R=setup(0,0);pg.wait_for_timeout(400);assert R['toS']==12 and pg.locator('#nwGo').count()==0
  pg.click('#jsGo');pg.wait_for_timeout(400)
  for i in range(3):pg.evaluate("(()=>{Q.checked=true;qMark('n')})()")
  pg.evaluate("go({screen:'amnw'})");pg.wait_for_timeout(400);assert '3' in pg.inner_text('#nwGo') and pg.locator('#jsGo').count()==1
  pg.click('#jsGo');pg.wait_for_timeout(400);assert pg.evaluate("[S.screen,Q.i,Q.list.length]")==['quiz',3,12]
  assert not e,e;print('OK');b.close()
