# another group of words never sends the journey back (Nov 30, her request): the extra tile sits before the day's check, the first words tile stays done;
# Hebrew sent as broken bytes ("×d×e×9…") is rejected
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const T=dayKey(),P=jrPlan(T);jrNorm(T,P);const x=P.b.find(b=>b.k==='new');const cs=DW.filter(c=>c.l===4&&!isY(c)&&!isN(c)).slice(0,3);
    x.ws=cs.map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,due:wNextMorning(),log:[[amNow(),'mc',1,0]],t:amNow()};return k});x.d=x.n;x.done=amNow();
    P.b.forEach(b=>{if(b.k==='rev'||b.k==='rev2')b.done=amNow()});amSave();return x.id})()""")
  pg.evaluate("xid=>go({screen:'amnw',jb:xid})",r);pg.wait_for_timeout(800);pg.click('#nwMore');pg.wait_for_timeout(2500)
  # the new group's words start learning (in its own ws)
  st=pg.evaluate("""(()=>{const T=dayKey(),P=AMS.jp[T],nx=P.b.find(b=>b.more);const cs=DW.filter(c=>c.l===5&&!isY(c)&&!isN(c)).slice(0,2);
    nx.ws=(nx.ws||[]).concat(cs.map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:2,due:0,log:[[amNow(),'tr',1,0]],t:amNow()};return k}));amSave();
    jrCurKey();return P.b.filter(b=>!b.bo).map(b=>[b.k,!!b.more,!!b.done])})()""")
  print(st)
  ks=[x[0] for x in st];first=[x for x in st if x[0]=='new' and not x[1]][0]
  assert first[2],'the first words tile stays done'
  assert ks.index('rev')>max(i for i,x in enumerate(st) if x[1]),'extra group before the day check'
  pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(600);t=pg.inner_text('.jh-steps');print(t.replace('\n',' | '))
  assert pg.locator('[data-jstep*="|new"]').count()==1 and pg.locator('.jh-st.on[data-jstep*="|new"]').count()==1
  m=pg.evaluate("[MOJI.test('d×e×d×9 ×4×9×6×e×d×9'),MOJI.test('אני הולכת 3×4 פעמים'),MOJI.test('×\u0094×\u0099')]");print(m);assert m==[True,False,True]
  assert not e,e;print('OK')
