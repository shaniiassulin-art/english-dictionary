# Dec 25 (her request): a question of a finished step shows exactly the answered screen – also on another device (drawn again from the synced answer)
from playwright.sync_api import sync_playwright
import re
N=lambda t:re.sub('⏳ מתרגמת…|לא הצלחתי לתרגם עכשיו','',re.sub(r'\s+',' ',t)).strip()
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{window.gkList=()=>[];AMS.w={};AMS.js=dayKey();AMS.ka={[dayKey()]:[[],1]};['illness','brain','river','kitchen'].forEach((x,i)=>{const c=DW.find(c=>c.e===x),k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:[1,2,3,4][i],lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;const P=jrPlan(dayKey());P.b.find(x=>x.k==='reva').done=1;amSave();jrRun(P.b.find(x=>x.k==='rev'))})()""")
  TXT="(()=>{const d=document.createElement('div');d.innerHTML=wSnap();d.querySelectorAll('.am-altn,.am-badsent').forEach(e=>e.remove());return d.textContent})()"
  live=[]
  for i in range(4):
    pg.wait_for_selector('[data-wmc],#wAns');w=pg.evaluate("AMS.w[WS.list[WS.i]].e")
    if pg.locator('#wAns').count():pg.click('#wGive')
    else:
      o=[x for x in pg.evaluate("WS.opts[WS.list[WS.i]]") if (x==w)!=(i==1)][0];pg.locator(f'[data-wmc="{o}"]').click()
    pg.wait_for_timeout(800);live.append((w,pg.evaluate("WS.res.task"),N(pg.evaluate(TXT))));pg.click('#wOn');pg.wait_for_timeout(300)
  pg.click('#wBack');pg.wait_for_timeout(500);x=pg.evaluate("AMS.jp[dayKey()].b.find(x=>x.k==='rev').id")
  before=pg.evaluate("JSON.stringify(Object.values(AMS.w).map(w=>[w.st,w.log.length,w.t]))")
  assert pg.evaluate("Object.values(AMS.jv)[0].L.length")==4 and pg.evaluate("amMerge(AMS,JSON.parse(JSON.stringify(AMS))).jv['%s'].L.length"%x)==4
  # another device: no archive, no pages
  pg.evaluate("for(const k in JV)delete JV[k];for(const k in whh())delete whh()[k];draw()");pg.click(f'[data-jstep="{x}"]');pg.wait_for_timeout(400)
  for i,(w,t,l) in enumerate(live):
    pg.click(f'[data-jvq="{i}"]');pg.wait_for_timeout(300)
    s=N(pg.evaluate("(()=>{const d=app.querySelector('.am-histsnap').cloneNode(true);d.querySelectorAll('.am-altn,.am-badsent').forEach(e=>e.remove());return d.textContent})()"))
    print(w,t,s==l)
    if s!=l:print(' L',l,'\n S',s)
    assert s==l
  assert pg.evaluate("[S.screen,WS]")==['amjv',None] and pg.evaluate("JSON.stringify(Object.values(AMS.w).map(w=>[w.st,w.log.length,w.t]))")==before
  # answered before the archive: the sentence comes back from the word's used sentences
  pg.evaluate("AMS.jv={};AMS.jp[dayKey()].b=AMS.jp[dayKey()].b.filter(x=>x.k!=='reva');draw()");pg.wait_for_timeout(300);n=0
  for i,(w,t,l) in enumerate(live):
    pg.click(f'[data-jvq="{i}"]');pg.wait_for_timeout(250);a=pg.inner_text('#app');assert 'לפני שהאתר התחיל' in a;n+=pg.locator('.am-card').count()>1
  print('old with a sentence',n);assert n>=2;pg.screenshot(path='/tmp/old.png',full_page=True)
  # learning rounds: translation, meaning, Hebrew and English sentence
  r=pg.evaluate("""(()=>{const k=Object.keys(AMS.w)[1],w=AMS.w[k],O=['brain','river','illness','kitchen'],m=(mode,step,phase,round)=>({mode,step,phase,round,perWord:1,nv:1,hint:0});const T=[
    [{ok:true,rec:1,typed:'דגים טובים למוח',en:'Fish is good for the brain.',he:'דגים טובים למוח.',task:'tr',ai:{ok:true,feedback:'מצוין'}},m('new','tr','',3)],
    [{ok:true,typed:'מוח',task:'en2he'},m('r2','recall','e2h',4)],[{ok:false,typed:'river',he:'דגים טובים ל_____.',en:'Fish is good for the brain.',opts:O,task:'hecl'},m('r2','recall','he',1)],
    [{ok:true,typed:'brain',en:'Fish is good for the brain.',opts:O,task:'mc'},m('r2','recall','mc',2)]];const lr=w.lr;return T.map(([res,m])=>{w.lr=m.round;const s=jvReal({k,res,m,task:res.task});w.lr=lr;return s.length})})()""");print(r);assert all(x>300 for x in r)
  # questions: her ✗ reasons and marked words come back too
  q=pg.evaluate("""(()=>{const B=AMS.jp[dayKey()].b.find(x=>x.qt==='rs');jrRun(B);const id=AQ.ids[0],st=AQ.st[0];st.elim={2:'add'};st.unk=['camera'];amSaveQ();return [B.id,id]})()""");pg.wait_for_timeout(300)
  a=pg.evaluate("AMD.q['%s'].a"%q[1]);pg.locator('.ax-rad').nth(a-1).click();pg.click('#amChk');pg.wait_for_timeout(500)
  pg.evaluate("jvOpen(jrBlock('%s'))"%q[0]);pg.wait_for_timeout(500);assert pg.evaluate("[AQ.st[0].elim,AQ.st[0].unk]")==[{'2':'add'},['camera']],pg.evaluate("AQ.st[0]")
  assert 'פסלת' in pg.inner_text('#app');assert not e,e;print('OK');b.close()
