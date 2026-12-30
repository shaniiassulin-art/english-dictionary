# Dec 29 (her requests): round 1 = type the word's meaning from the sentence (Dec 30, was a choice of 3); groups of 4; the day = new words, then one review step with today's words last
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
  o=pg.evaluate("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>x.k+x.m)");print(o);assert o==['reva18','new18','typ14','rev10'],o
  # the typing step (Dec 30): the day's words after their two choosing rounds, 4 at a time
  pg.evaluate("(()=>{DW.filter(c=>c.l===2&&!/ /.test(c.e)&&(AMD.sb||{})[c.id]).slice(0,8).forEach(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:3,lv:2,pv:2,due:Date.now()+9e7,log:[[Date.now()-1000,'r2',1,0]],t:Date.now(),used:[],add:1}});jrRun(AMS.jp[dayKey()].b.find(x=>x.k==='typ'))})()");pg.wait_for_selector('#gsIn');total=8
  assert pg.evaluate("[WS.list.length,WS.pool.length,WS.round]")==[4,8,3]
  t=pg.inner_text('#app');assert 'תרגום לעברית' not in t and 'הסתרת התרגום' not in t and pg.locator('#trIn').count()==0 and pg.locator('[data-gs]').count()==0 and pg.locator('#wOn').count()==0
  pg.screenshot(path='/tmp/g2.png')
  seen=[];n=0;first=None
  def ans(sel):
    pg.locator(sel).click();pg.wait_for_timeout(750)
  while pg.evaluate("S.screen")=='amwl' and n<9:
    n+=1;s=pg.evaluate("({r:WS.round,i:WS.i,n:WS.list.length,k:WS.list[WS.i],e:AMS.w[WS.list[WS.i]].e,h:AMS.w[WS.list[WS.i]].h})");seen.append(s['r'])
    if s['r']==3:
      if n==1:
        # Gemini: slow, then wrong – the meaning is already on screen, the draft survives a reload before that
        pg.fill('#gsIn','שולחן');pg.evaluate("window.aiRun=(a,b,c,o)=>!/verdict/.test(o&&o.prompt||'')?Promise.resolve({why:'quota'}):new Promise(z=>window.REL=()=>z({j:{verdict:'wrong',feedback:'שולחן זה table'}}));0");pg.click('#gsGo');pg.wait_for_timeout(200)
        t=pg.inner_text('#app');assert 'בודקת את התשובה' in t and s['h'] in t and pg.locator('#wOn').count()==0
        pg.evaluate("REL()");pg.wait_for_timeout(750);assert pg.evaluate("WS.list.length")==5;first=s['k'];t=pg.inner_text('#app')
        assert 'הסתרת התרגום' in t and s['h'] in t and 'שולחן זה' in t and 'מה שכתבת' in t;pg.screenshot(path='/tmp/g3.png',full_page=True)
      elif n==2:
        pg.click('#gsTr');pg.wait_for_selector('#trIn');pg.reload();pg.wait_for_timeout(2500);assert pg.locator('#trIn').count()==1
        # no answer from Gemini → she marks herself
        pg.evaluate("window.aiRun=async()=>({why:'quota'});WS.trw='';draw()");pg.fill('#gsIn','משהו');pg.click('#gsGo');pg.wait_for_selector('#gsY');pg.click('#gsY');pg.wait_for_timeout(750)
        pg.evaluate("window.aiRun=async(a,b,c,o)=>/verdict/.test(o&&o.prompt||'')?{j:{verdict:'right',feedback:''}}:{why:'quota'};0")
      elif n==3:pg.fill('#gsIn','מילה נרדפת');pg.click('#gsGo');pg.wait_for_timeout(900);assert pg.evaluate("WS.res.ok")
      else:pg.fill('#gsIn',s['h'].split(',')[0].split('/')[0].strip());pg.keyboard.press('Enter');pg.wait_for_timeout(750);assert pg.evaluate("WS.res.ok&&!WS.res.ai")
    elif s['r']==4:pg.fill('#wAns',s['h']);pg.click('#wGo');pg.wait_for_selector('#wOn');pg.wait_for_timeout(700)
    else:ans(f'[data-wmc="{s["e"]}"]') if pg.locator('[data-wmc]').count() else (pg.fill('#wAns',s['h']),pg.click('#wGo'),pg.wait_for_timeout(750))
    pg.click('#wOn');pg.wait_for_timeout(250)
  # another meaning of the word isn't graded; לא יודעת is
  print(seen);assert seen==[3]*5+[4]*4
  assert pg.evaluate("[WS.round,WS.list.length,wTyp().length]")==[3,4,4]  # the next group starts by itself
  pg.screenshot(path='/tmp/g4.png')
  # looking back at round 1 draws the same page
  r=pg.evaluate("Object.values(AMS.jv)[0].L.filter(x=>x.task==='gs').map(x=>jvReal(x).includes('מה שכתבת'))");assert r==[True]*5,r;pg.evaluate("draw()")
  # the reviews: today's words last
  pg.evaluate("wTyp().forEach(k=>delete AMS.w[k]);wR1Release();WS=null;AMS.jp[dayKey()].b.filter(x=>x.k==='reva'||x.k==='new'||x.k==='typ').forEach(x=>{x.done=1});go({screen:'am'})");pg.wait_for_timeout(600);pg.set_default_timeout(4000);pg.locator('[data-jstep$="rev20"]').click();pg.wait_for_timeout(500)
  l=pg.evaluate("WS.list.map(k=>wLrnToday(AMS.w[k]))");print(l);assert l==[False]*3+[True]*4
  # finished reviews + more words learned later → the review tile lights up again, and a merge with the older copy keeps it lit
  r=pg.evaluate("""(()=>{const T=dayKey(),x=AMS.jp[T].b.find(x=>x.k==='rev');WS=null;Object.values(AMS.w).forEach(w=>{if(w.st>=1&&w.st<5)w.due=Date.now()+3*864e5});x.done=Date.now()-1000;const old=JSON.parse(JSON.stringify(AMS.jp[T]));jrCurKey();const a=!!x.done;
    Object.values(AMS.w).find(w=>w.st===1).due=Date.now();jrCurKey();const y=AMS.jp[T].b.find(x=>x.k==='rev');AMS.jp[T].t+=5;return [a,!!y.done,!!jpMerge(old,AMS.jp[T]).b.find(x=>x.k==='rev').done]})()""");assert r==[True,False,False],r
  assert not e,e;print('OK');b.close()
