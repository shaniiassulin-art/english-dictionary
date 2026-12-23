# Dec 23 (her request): known words that came back (w.kn) – only reviews 1 and 3, their own category on the progress page, marked on the word page / popup / review
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for h in ['firestore.googleapis.com','generativelanguage.googleapis.com']:pg.route('**/'+h+'/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{AMS.js=dayKey();AMS.ka={[dayKey()]:[[],1]};AMS.w={};const one=DW.filter(c=>DIX[c.e.toLowerCase()].length===1&&/^[a-z]{5,}$/.test(c.e));
    const mk=(c,o)=>{KNOW[c.id]=['y',1];const k='c:'+c.id;AMS.w[k]=Object.assign({k,e:c.e,h:c.h[0],st:1,lr:5,pv:2,kn:1,due:Date.now()-1,log:[],used:[],t:1},o);return AMS.w[k]};
    const a=mk(one[5],{}),o=mk(one[6],{kn:undefined}),old=mk(one[7],{st:2}),nx=mk(one[8],{kn:undefined,st:WMAST,log:[[1,'first',1],[2,'mc',1]]});
    const g=(w,ok)=>{WS={mode:'rev',list:[wK(w)],i:0,step:'recall',hint:0,ok:0,bad:0,res:{task:'mc'}};wGrade(w,ok,0);return w.st};
    const out={a:[g(a,true)],o:g(o,true)};const d=(a.due-Date.now())/864e5;out.a.push(g(a,false),g(a,true));amFixW();out.old=old.st;out.d=Math.round(d);
    out.rows=wReplay(a).rows.map(r=>[r.from,r.to]);out.lab=[a,o,old,nx].map(w=>amDbLabel(dictFind(w.e)));out.P=progWords();window.K=wK(old);
    out.tr=wTrack(Object.assign({},old),{free:0}).replace(/<[^>]+>/g,' ');WS=null;return out})()""")
  print(r)
  assert r['a']==[3,3,5] and r['o']==2 and r['old']==3 and r['d']==3 and r['rows']==[[1,3],[3,3],[3,5]]
  assert 'חזרה לחיזוק' in r['lab'][2] and r['lab'][1]=='✓ למדת · בחזרות' and r['P']['kn']==1 and r['P']['knD']==1 and r['P']['rev']==1 and r['P']['mast']==1
  pg.evaluate("go({screen:'amp'})");pg.wait_for_timeout(700);assert 'ידעת וחזרו לחיזוק' in pg.inner_text('#app');pg.locator('[data-wf0="kn"]').scroll_into_view_if_needed();pg.screenshot(path='/tmp/k1.png')
  pg.click('[data-wf0="kn"]');pg.wait_for_timeout(500);t=pg.inner_text('#app');assert 'חזרה 3' in t and '🏆 סיימו' in t;pg.screenshot(path='/tmp/k2.png')
  pg.evaluate("go({screen:'amwd',wk:K})");pg.wait_for_timeout(500);t=pg.inner_text('#app');assert 'מילה שכבר ידעת' in t and 'חזרה 2' not in t;pg.screenshot(path='/tmp/k3.png')
  pg.evaluate("amPop(AMS.w[K].e)");pg.wait_for_timeout(500);t=pg.inner_text('#amPop');print(t);assert 'חזרה לחיזוק' in t and 'סימנת שאת יודעת' not in t;pg.evaluate("AMPOP=null;amPopDraw()")
  pg.evaluate("AMS.w[K].st=1;AMS.w[K].due=1;wStart('rev')");pg.wait_for_timeout(1200);t=pg.inner_text('#app');assert 'מילה שכבר ידעת' in t and 'ראשונה מתוך 2' in t,t;pg.screenshot(path='/tmp/k4.png')
  assert not e,e;print('OK');b.close()
