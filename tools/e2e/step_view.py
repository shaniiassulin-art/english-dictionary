# Dec 24 (her request): finished tiles of the daily journey open too – every question answered in the step, moving between them; nothing is graded again
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();cx=b.new_context(viewport={'width':390,'height':844});pg=cx.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};AMS.js=dayKey();AMS.ka={[dayKey()]:[[],1]};['illness','brain','river','kitchen'].forEach((x,i)=>{const c=DW.find(c=>c.e===x),k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:i<2?2:1,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}});WS=null;const P=jrPlan(dayKey());amSave();jrRun(P.b.find(x=>x.k==='reva'))})()""")
  pg.wait_for_selector('[data-wmc]');want=[]
  for i in range(4):
    pg.wait_for_selector('[data-wmc]');w=pg.evaluate("AMS.w[WS.list[WS.i]].e");wrong=i==1
    o=[x for x in pg.evaluate("WS.opts[WS.list[WS.i]]") if (x==w)!=wrong][0];s=pg.evaluate("WS.shown.he||WS.shown.en")
    pg.locator(f'[data-wmc="{o}"]').click();pg.wait_for_timeout(750);want.append((w,not wrong,s));pg.click('#wOn');pg.wait_for_timeout(300)
  pg.click('#wBack');pg.wait_for_timeout(500)
  x=pg.evaluate("(()=>{const x=AMS.jp[dayKey()].b.find(x=>x.k==='reva');return [x.id,!!x.done]})()");assert x[1],x
  pg.wait_for_timeout(1200);before=pg.evaluate("JSON.stringify(Object.values(AMS.w).map(w=>[w.st,w.log.length]))")
  def look():
    pg.wait_for_selector(f'[data-jstep="{x[0]}"]');pg.click(f'[data-jstep="{x[0]}"]');pg.wait_for_timeout(500)
    assert pg.evaluate("S.screen")=='amjv' and pg.locator('[data-jvq]').count()==4
    for i,(w,ok,s) in enumerate(want):
      pg.click(f'[data-jvq="{i}"]');pg.wait_for_timeout(250);t=pg.inner_text('#app');print(i,w,ok,pg.evaluate("[S.jvi,app.querySelectorAll('.am-histsnap .am-opt').length]"))
      assert w in t and pg.locator('.am-histsnap .am-opt').count()==4 and pg.locator('.am-histsnap .am-opt.wrong').count()==(0 if ok else 1)
    pg.click('[data-jvm="-1"]');pg.wait_for_timeout(200);assert pg.evaluate("S.jvi")==2
    pg.locator('.am-histsnap [data-wmc]').first.click(force=True);pg.wait_for_timeout(300);assert pg.evaluate("S.screen")=='amjv';pg.click('#popX')
  look();pg.screenshot(path='/tmp/sv.png')
  pg.reload();pg.wait_for_timeout(3000);assert pg.evaluate("[S.screen,S.jvi]")==['amjv',2] and pg.locator('.am-histsnap .am-opt').count()==4
  pg.click('#bk');pg.wait_for_timeout(500);look();pg.click('#hBack');pg.wait_for_timeout(300)
  assert pg.evaluate("JSON.stringify(Object.values(AMS.w).map(w=>[w.st,w.log.length]))")==before
  # another device: only the words' log
  pg.evaluate("delete JV['%s'];AMS.jv={};for(const k in whh())delete whh()[k];draw()"%x[0]);pg.click(f'[data-jstep="{x[0]}"]');pg.wait_for_timeout(400)
  assert pg.locator('[data-jvq]').count()==4 and 'לפני שהאתר התחיל' in pg.inner_text('#app');pg.click('#bk');pg.wait_for_timeout(300)
  # questions: a finished step shows its answers; a half-done one goes on where it was
  q=pg.evaluate("""(()=>{const P=AMS.jp[dayKey()],A=P.b.find(x=>x.qt==='sc'),B=P.b.find(x=>x.qt==='rs');const ids=amDayIds(4,'sc');ids.forEach((id,i)=>{AMS.a[id]={h:[[i?AMD.q[id].a:(AMD.q[id].a%4)+1,i?1:0,900,Date.now()]]}});A.qs=ids;A.qv=2;A.d=A.n;A.done=Date.now();
    jrRun(B);AQ.i=2;amSaveQ();go({screen:'am'});return [A.id,B.id,AQ.ids[2]]})()""");pg.wait_for_timeout(300)
  pg.click(f'[data-jstep="{q[0]}"]');pg.wait_for_timeout(500);assert pg.evaluate("[S.screen,AQ.i,AQ.ids.length,!!AQ.st[0].done]")==['amq',0,4,True]
  assert pg.locator('[data-qj].ok').count()==3;pg.click('[data-qj="2"]');pg.wait_for_timeout(300);assert pg.evaluate("AQ.i")==2
  pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(300);pg.click(f'[data-jstep="{q[1]}"]');pg.wait_for_timeout(400)
  assert pg.evaluate("[AQ.jr,AQ.i,AQ.ids[2]]")==[q[1],2,q[2]]
  assert not e,e;print('OK');b.close()
