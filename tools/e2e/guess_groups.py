# Dec 29 (her requests): round 1 = pick the word's meaning out of 3; groups of 4; the day = new words, then one review step with today's words last
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for h in ['firestore.googleapis.com','generativelanguage.googleapis.com']:pg.route(f'**/{h}/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  # a plan made in the morning by the older version (rev · new · rev2)
  pg.evaluate("""(()=>{window.aiRun=async(a,b,c,o)=>/verdict/.test(o&&o.prompt||'')?{j:{verdict:'right',feedback:''}}:{why:'quota'};
    const T=dayKey(),B=(k,m,n)=>({id:T+'|'+k+m,k,m,n:n||0,d:0,done:0,used:0});AMS.w={};AMS.js=T;AMS.ka={[T]:[[],1]};
    AMS.jp={[T]:{b:[B('rev',20),B('new',32,12),B('rev2',8)],t:Date.now(),c30:1,w30:1,w60:1}};
    ['illness','brain','river'].forEach(x=>{const c=DW.find(c=>c.e===x),k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});amSave();go({screen:'am'})})()""");pg.wait_for_timeout(500)
  o=pg.evaluate("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>x.k+x.m)");print(o);assert o==['new32','rev28'],o
  pg.screenshot(path='/tmp/g0.png');pg.click('#jrGo');pg.wait_for_selector('#jsSkip');pg.click('#jsSkip');pg.wait_for_timeout(400);pg.screenshot(path='/tmp/g1.png')
  total=pg.evaluate("jnPend(jrBlock(S.jb)).length");pg.click('#nwGo');pg.wait_for_selector('[data-gs]')
  assert pg.evaluate("[WS.list.length,WS.pool.length]")==[4,total]
  t=pg.inner_text('#app');assert 'תרגום לעברית' not in t and 'הסתרת התרגום' not in t and pg.locator('#trIn').count()==0 and pg.locator('[data-gs]').count()==3
  pg.screenshot(path='/tmp/g2.png')
  seen=[];n=0;first=None
  def ans(sel):
    pg.locator(sel).click();pg.wait_for_timeout(750)
  while pg.evaluate("S.screen")=='amwl' and n<60:
    n+=1;s=pg.evaluate("({r:WS.round,i:WS.i,n:WS.list.length,k:WS.list[WS.i],e:AMS.w[WS.list[WS.i]].e,h:AMS.w[WS.list[WS.i]].h})");seen.append(s['r'])
    if s['r']==1:
      O=pg.evaluate("WS.gopts[WS.list[WS.i]]");assert len(set(O))==3 and s['h'] in O,O
      if n==1:
        ans(f'[data-gs="{[i for i,x in enumerate(O) if x!=s["h"]][0]}"]');assert pg.evaluate("WS.list.length")==5;first=s['k']
        assert 'הסתרת התרגום' in pg.inner_text('#app') and s['h'] in pg.inner_text('#app');pg.screenshot(path='/tmp/g3.png',full_page=True)
      elif n==2:
        pg.click('#gsTr');pg.wait_for_selector('#trIn');pg.reload();pg.wait_for_timeout(2500);assert pg.locator('#trIn').count()==1
        pg.evaluate("window.aiRun=async(a,b,c,o)=>/verdict/.test(o&&o.prompt||'')?{j:{verdict:'right',feedback:''}}:{why:'quota'};WS.trw='';draw()");pg.wait_for_selector('[data-gs]')
        O=pg.evaluate("WS.gopts[WS.list[WS.i]]");ans(f'[data-gs="{O.index(s["h"])}"]')
      else:ans(f'[data-gs="{O.index(s["h"])}"]')
    elif s['r']==2:pg.fill('#wAns',s['h']);pg.click('#wGo');pg.wait_for_selector('#wOn');pg.wait_for_timeout(700)
    else:ans(f'[data-wmc="{s["e"]}"]') if pg.locator('[data-wmc]').count() else (pg.fill('#wAns',s['h']),pg.click('#wGo'),pg.wait_for_timeout(750))
    pg.click('#wOn');pg.wait_for_timeout(250)
  print(seen);assert seen==[1]*5+[2]*4+[3]*4+[4]*4
  assert pg.evaluate("[S.screen,jnPend(jrBlock(S.jb)).length,jrBlock(S.jb).d,wDue().length]")==['amnw',total-4,4,7]
  pg.screenshot(path='/tmp/g4.png')
  # looking back at round 1 draws the same page
  r=pg.evaluate("Object.values(AMS.jv)[0].L.filter(x=>x.task==='gs').map(x=>jvReal(x).includes('data-gs'))");assert r==[True]*5,r;pg.evaluate("draw()")
  # the reviews: today's words last
  pg.evaluate("document.querySelector('#bk').click()");pg.wait_for_timeout(600);pg.set_default_timeout(4000);pg.locator('[data-jstep*="rev"]').click();pg.wait_for_timeout(500)
  l=pg.evaluate("WS.list.map(k=>wLrnToday(AMS.w[k]))");print(l);assert l==[False]*3+[True]*4
  # finished reviews + more words learned later → the review tile lights up again, and a merge with the older copy keeps it lit
  r=pg.evaluate("""(()=>{const T=dayKey(),x=AMS.jp[T].b.find(x=>x.k==='rev');WS=null;Object.values(AMS.w).forEach(w=>{if(w.st>=1&&w.st<5)w.due=Date.now()+3*864e5});x.done=Date.now()-1000;const old=JSON.parse(JSON.stringify(AMS.jp[T]));jrCurKey();const a=!!x.done;
    Object.values(AMS.w).find(w=>w.st===1).due=Date.now();jrCurKey();const y=AMS.jp[T].b.find(x=>x.k==='rev');AMS.jp[T].t+=5;return [a,!!y.done,!!jpMerge(old,AMS.jp[T]).b.find(x=>x.k==='rev').done]})()""");assert r==[True,False,False],r
  assert not e,e;print('OK');b.close()
