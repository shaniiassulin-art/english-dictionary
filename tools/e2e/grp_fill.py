# Dec 31 (her screenshot): a word left in round 2 doesn't make a group of its own – new words fill the group, round 1 comes first, and in round 2 the old word says when round 1 was done
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const T=dayKey(),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};WS=null;const mk=(e,o)=>{const c=DW.find(c=>c.e===e),k='c:'+c.id;AMS.w[k]=Object.assign({k,e:c.e,h:c.h[0],st:0,t:1,add:1,pv:2,lv:3},o);AMS.so[k]=1;return k};
    const cu=mk('custom',{st:1,lr:2,due:now+1e8,log:[[now-864e5,'gs',1,0]]}),f=['illness','brain','river','valley','bridge','desert'].filter(e=>DW.some(c=>c.e===e)).map(e=>mk(e));
    const x={id:T+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0,sorted:1,ws:[cu,...f],srt:[cu,...f]};AMS.jp[T]={b:[x],t:now,m1:1,w60:1,c30:1,w30:1};
    go({screen:'amnw',jb:x.id});window.CU=cu;return jnGrp(x).length})()""");assert r==7,r
  pg.wait_for_timeout(500);pg.click('#nwGo');pg.wait_for_timeout(700)
  r=pg.evaluate("[WS.round,WS.list.length,WS.all.includes(CU),WS.list.includes(CU)]");print(r);assert r==[1,6,True,False],r
  pg.evaluate("WS.list.forEach(k=>{const w=AMS.w[k];w.st=1;w.lr=2;w.log=[[Date.now(),'gs',1,0]]});wRoundNext(1)");pg.wait_for_timeout(700)
  r=pg.evaluate("[WS.round,WS.list.length,WS.list.includes(CU)]");print(r);assert r==[2,7,True],r
  pg.evaluate("WS.i=WS.list.indexOf(CU);draw()");pg.wait_for_timeout(400);t=pg.locator('.am-bef').inner_text();print(t);assert 'סבב 1 כבר עשית' in t;pg.screenshot(path='/tmp/bef.png')
  pg.evaluate("WS.i=WS.list.findIndex(k=>k!==CU);draw()");pg.wait_for_timeout(400);assert pg.locator('.am-bef').count()==0
  assert not e,e;print('OK')
