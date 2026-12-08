# Dec 8 (her requests): a review sentence that came before says so; a Hebrew sentence is never the Hebrew of an English sentence she already saw
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  # 1) Hebrew sentence: the card's example was seen in English -> not used; dictionary sentences already seen -> not used
  r=pg.evaluate("""()=>{window.DSOFF=0;const c=DW.find(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)&&wHeSent({e:x.e,h:x.h[0],k:'c:'+x.id}));const k='c:'+c.id;
     AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:5,pv:2,due:0,log:[],t:1,used:[]};const w=AMS.w[k];const a=wHeRev(w);
     w.used=[c.s];delete w.rvh;const b=wHeRev(w);
     const ds=dSents(w).map(p=>p.t);w.used=[c.s,...ds];delete w.rvh;HEERR[k]=1;const d=wHeRev(w);
     return [!!(a&&a.en===c.s), b&&b.en===c.s, d&&d.en, heSeenEn(w,c.s), wHeOk(w)]}""")
  print(r);assert r[0] and not r[1] and not r[2] and r[3] and r[4] is False
  # 2) review note: the English sentence was already in an earlier review
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:i?3:2,lr:5,pv:2,due:i?Date.now()+9e8:Date.now()-1000,log:[],t:1,used:[]}});
     const w=AMS.w['c:'+cs[0].id];const s=cs[0].s;w.used=[s];w.rv={st:2,en:s,he:'',src:'dict',lab:''};
     WS=null;go({screen:'amw'});wStart('rev');WS.cur={k:wK(w),st:2,en:s,he:'',src:'dict',lab:''};draw()}""");pg.wait_for_timeout(2500)
  t=pg.inner_text('.screen');print(t[:400]);assert 'כבר היה אצלך בחזרה קודמת' in t
  pg.locator('[data-wmc]').first.click(force=True);pg.wait_for_timeout(1200);t=pg.inner_text('.screen');assert 'כבר היה אצלך בחזרה קודמת' in t
  # a fresh sentence has no note
  pg.evaluate("""()=>{const w=Object.values(AMS.w)[1];w.due=Date.now()-1000;w.used=[];delete w.rv;Object.values(AMS.w).forEach((x,i)=>{if(i!==1)x.due=Date.now()+9e8});WS=null;wStart('rev');draw()}""");pg.wait_for_timeout(2500)
  t=pg.inner_text('.screen');print(t[:200]);assert 'כבר היה אצלך' not in t
  assert not e,e;print('OK')
