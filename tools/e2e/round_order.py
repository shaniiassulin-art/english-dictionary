# Dec 31 (her screenshot: round 3 open while 3 words wait in round 2): the next round opens only when none of the day's started words waits in an earlier one
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
  pg.goto('http://localhost:8765/');pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  setup="""([a,c,nw])=>{const T=dayKey(),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};WS=null;KNOW={};const cs=DW.filter(c=>c.l===3&&!/ /.test(c.e)&&heBlank).slice(0,a+c+nw),ks=cs.map((c0,i)=>{const k='c:'+c0.id;AMS.w[k]=i<a+c?{k,e:c0.e,h:c0.h[0],st:1,lr:i<a?2:3,due:now+1e8,t:1,add:1,pv:2,lv:3,log:[[now-9e7,'first',1,0]]}:{k,e:c0.e,h:c0.h[0],st:0,t:1,add:1};AMS.so[k]=1;return k});
    const x={id:T+'|new0',k:'new',m:32,n:13,d:0,done:0,used:0,sorted:1,ws:ks,srt:ks};AMS.jp[T]={b:[x],t:now,m1:1,w60:1,c30:1,w30:1};amSave();go({screen:'amnw',jb:x.id});return ks}"""
  N="[...document.querySelectorAll('[data-round] small')].map(x=>+x.textContent)"
  S="[S.screen,WS&&WS.round,WS&&WS.list.length]"
  ans="(()=>{const w=AMS.w[WS.list[WS.i]];WS.res={ok:true,typed:'x',task:wTaskNow(w)};wAfter(w,true);wNextWord()})()"
  # exactly her state: an open round 3 of 4 words, 3 of the day's words in round 2, 10 in round 3
  ks=pg.evaluate(setup,[3,10,0]);pg.evaluate("ks=>{WS={jr:S.jb,from:'amnw',t0:Date.now(),all:ks.slice(3,7),pool:ks,perWord:1,round:3,list:ks.slice(3,7),i:0,mode:'r2',step:'recall',phase:'he',hist:[],counted:[],hint:0,res:null};wSave();go({screen:'amwl'})}",ks);pg.wait_for_timeout(700)
  r=pg.evaluate(S);print(r,pg.evaluate(N));assert r==['amwl',2,3],r
  seq=[]
  for i in range(3+13+13+2):
    r=pg.evaluate(S)
    if r[0]!='amwl' or r[1] is None or pg.evaluate('WS.i>=WS.list.length'):break
    c=pg.evaluate(N)
    if not seq or seq[-1][0]!=r[1]:seq.append((r[1],c))
    assert sum(c[:r[1]-1])==0,(r,c);pg.evaluate(ans);pg.wait_for_timeout(120)
  print(seq);assert seq==[(2,[0,3,10,0]),(3,[0,0,13,0]),(4,[0,0,0,13])],seq
  # tapping a round herself opens it and stays there; afterwards the earlier one comes back
  pg.evaluate(setup,[3,10,0]);pg.wait_for_timeout(400);pg.click('[data-round="3"]');pg.wait_for_timeout(500);assert pg.evaluate(S)==['amwl',3,10]
  pg.reload();pg.wait_for_timeout(2500);assert pg.evaluate(S)==['amwl',3,10],pg.evaluate(S)
  for i in range(10):pg.evaluate(ans);pg.wait_for_timeout(100)
  assert pg.evaluate(S)[1:]==[2,3],pg.evaluate(S)
  # all the day's words together, no groups: 8 new -> round 1 for 8; 5+2 started and 4 new -> round 1 for the 4 new ones, then round 2 for 9, 3 for 11, 4 for 11
  pg.evaluate(setup,[0,0,8]);pg.wait_for_timeout(400);pg.click('#nwGo');pg.wait_for_timeout(500);assert pg.evaluate(S)==['amwl',1,8]
  pg.evaluate(setup,[5,2,4]);pg.wait_for_timeout(400);assert '11' in pg.inner_text('#nwGo');pg.click('#nwGo');pg.wait_for_timeout(500);assert pg.evaluate(S)==['amwl',1,4]
  pg.evaluate("WS.list.forEach(k=>{const w=AMS.w[k];w.st=1;w.lr=2;w.log=[[Date.now(),'gs',1,0]]});wRoundNext(1)");pg.wait_for_timeout(300);assert pg.evaluate(S)==['amwl',2,9]
  assert 'בקבוצה' not in pg.inner_text('#app')
  # her third screenshot: an open round 1 of 4 words, 6 sorted + 6 to sort, nothing learned yet -> sorting is offered first, learning now is the second button
  pg.evaluate(setup,[0,0,12]);pg.evaluate("(()=>{const x=jrBlock(S.jb),L=x.ws;x.srt=L.slice(0,6);x.n=12;L.slice(6).forEach(k=>delete AMS.so[k]);WS={jr:S.jb,from:'amnw',t0:Date.now(),all:L.slice(0,4),pool:L,perWord:1,round:1,list:L.slice(0,4),i:0,mode:'new',step:'tr',hist:[],counted:[],hint:0,res:null};wSave();draw()})()");pg.wait_for_timeout(400)
  print(pg.inner_text('.jh-hero'));assert 'למיין 6' in pg.inner_text('#jsGo') and 'jh-go' in pg.get_attribute('#jsGo','class') and '6' in pg.inner_text('#nwGo');pg.screenshot(path='/tmp/so.png')
  pg.click('#jsGo');pg.wait_for_timeout(400);assert pg.evaluate("Q.list.length")==6
  for i in range(6):pg.evaluate("(()=>{Q.checked=true;qMark('n')})()")
  pg.wait_for_timeout(500);print(pg.inner_text('.jh-hero'));assert pg.locator('#jsGo').count()==0;pg.click('#nwGo');pg.wait_for_timeout(500);assert pg.evaluate(S)==['amwl',1,12],pg.evaluate(S)
  assert not e,e;print('OK');b.close()
