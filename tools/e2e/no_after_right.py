# Dec 23 (her request): "לא יודעת" after a RIGHT answer – review (stays, tomorrow), undo, learning round 4 (stays in the round, dictionary ✓ taken back), learning round 1
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for h in ['firestore.googleapis.com','generativelanguage.googleapis.com']:pg.route('**/'+h+'/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  setup="""st=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)&&DIX[x.e.toLowerCase()].length===1).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;KNOW[x.id]=['u',1];AMS.w[kk]=Object.assign({k:kk,e:x.e,h:x.h[0],st:2,lr:5,pv:2,due:i<2?Date.now()-1000:Date.now()+9e8,log:[],t:1,used:[]},st)})}"""
  pg.evaluate(setup,{});pg.evaluate("WS=null;go({screen:'amw'});wStart('rev');draw()");pg.wait_for_timeout(7500)
  k=pg.evaluate("WS.list[WS.i]");W=lambda:pg.evaluate("k=>{const w=AMS.w[k],c=wCard(w);return [w.st,w.log.length,w.log.length?w.log[w.log.length-1][2]:null,Math.round((w.due-Date.now())/864e5),WS.qok||0,WS.qbad||0,WS.list.length,lrOf(w),KNOW[c.id][0]]}",k)
  ans=pg.evaluate("k=>AMS.w[k].e",k)
  assert pg.locator('#wNoK').count()==0
  pg.locator(f'[data-wmc="{ans}"]').click(force=True);pg.wait_for_timeout(900);r=W();print('right',r);assert r[0]==3 and r[4:6]==[1,0]
  pg.locator('#wNoK').scroll_into_view_if_needed();pg.screenshot(path='/tmp/n1.png')
  pg.click('#wNoK');pg.wait_for_timeout(900);r=W();print('no',r);assert r[:6]==[2,1,0,1,0,1] and r[6]==2
  t=pg.inner_text('#app');assert 'סימנת "לא יודעת"' in t and 'נשארת בחזרה 2' in t and 'לא מתאימה' not in t;pg.locator('#wNoU').scroll_into_view_if_needed();pg.screenshot(path='/tmp/n2.png')
  assert pg.locator(f'.am-opt.right[data-wmc="{ans}"]').count()==1 and pg.locator('.am-opt.bad,.am-opt.wrong').count()==0
  pg.click('#wNoU');pg.wait_for_timeout(900);r=W();print('undo',r);assert r[:6]==[3,1,1,3,1,0]
  pg.click('#wNoK');pg.wait_for_timeout(900);pg.click('#wOn');pg.wait_for_timeout(1500);assert W()[0]==2 and pg.evaluate("WS.i")==1
  # learning round 4: the right answer finishes learning + dictionary ✓; "לא יודעת" takes both back and the word comes again in the round
  pg.evaluate(setup,{'st':1,'lr':2,'tp':1});pg.evaluate("WS=null;const L=Object.keys(AMS.w);wRound(2,L,{from:'amw'});go({screen:'amwl'});draw()");pg.wait_for_timeout(7500)
  k=pg.evaluate("WS.list[WS.i]");ans=pg.evaluate("k=>AMS.w[k].e",k);n=W()[6]
  pg.locator(f'[data-wmc="{ans}"]').click(force=True);pg.wait_for_timeout(900);r=W();print('r4 right',r);assert r[7]==5 and r[8]=='y'
  pg.click('#wNoK');pg.wait_for_timeout(900);r=W();print('r4 no',r);assert r[7]==2 and r[8]!='y' and r[6]==n+1
  # learning round 1 (translation): right → back to round 1, once more in the list, counted once
  pg.evaluate(setup,{'st':1,'lr':3,'lv':2});pg.evaluate("WS=null;const M=Object.keys(AMS.w);wRound(3,M,{from:'amw'});draw()");pg.wait_for_timeout(1500)
  k=pg.evaluate("WS.list[WS.i]");pg.evaluate("k=>{AMS.nd={};WS.res={typed:'x',ai:{ok:true,feedback:''},en:'The x.',he:'א'};wTrDone(AMS.w[k],true);draw()}",k);pg.wait_for_timeout(900);r=W();print('r1 right',r);assert r[7]==4
  pg.click('#wNoK');pg.wait_for_timeout(900);r=W();nd=pg.evaluate("AMS.nd[dayKey()]||0");print('r1 no',r,nd);assert r[7]==3 and r[6]==7 and pg.evaluate("WS.step")=='tr'
  pg.click('#wNoU');pg.wait_for_timeout(700);assert W()[7]==4 and W()[6]==6
  assert not e,e;print('OK');b.close()
