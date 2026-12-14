# Dec 14 (her question "this word didn't pass 4 reviews"): every word's reviews are worked out again from its log;
# a stage that doesn't match the log is shown (word page, "המילים שלי" → בחזרות) and can be fixed; graded answers now store the review they were at
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  r=pg.evaluate("""(()=>{const D=s=>Date.parse(s),mk=(i,st,log)=>{const c=DW[i];const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:Date.now()+3*864e5,log,t:Date.now()};return k};AMS.w={};
    const L0=[[D('2026-12-01T10:00:00Z'),'first',1,0],[D('2026-12-01T10:05:00Z'),'r2',1,0],[D('2026-12-01T10:06:00Z'),'r2',1,0]];
    const a=mk(10,3,[...L0,[D('2026-12-02T09:00:00Z'),'hecl',1,0],[D('2026-12-03T09:00:00Z'),'mc',1,0]]);
    const b=mk(11,4,[...L0,[D('2026-12-02T09:00:00Z'),'mc',1,0]]);/* like her "publish": one review passed, recorded at 4 */
    const c=mk(12,4,[[D('2026-11-01T10:00:00Z'),'first',1,0],[D('2026-11-02T09:00:00Z'),'hecl',1,0],[D('2026-11-03T09:00:00Z'),'mc',1,0],[D('2026-11-07T09:00:00Z'),'en2he',1,0],[D('2026-11-15T09:00:00Z'),'tr',1,0]]);/* old 6-review path: full 5 → 4 */
    const d=mk(13,2,[[D('2026-11-01T10:00:00Z'),'first',1,0],[D('2026-11-02T09:00:00Z'),'hecl',1,0],[D('2026-11-03T09:00:00Z'),'mc',1,0],[D('2026-11-10T09:00:00Z'),'en2he',0,0],[D('2026-11-25T09:00:00Z'),'hecl',1,0]]);/* 3 → two back (before Nov 23) = 1 → 2 */
    const t=mk(14,4,Array.from({length:40},(_,i)=>[D('2026-12-01T10:00:00Z')+i*1e3,'re',1,0]));/* cut log: unknown */
    return [a,b,c,d,t].map(k=>{const o=wReplayOff(AMS.w[k]);return [wReplay(AMS.w[k]).st,o&&o.log]})})()""")
  print(r);assert r==[[3,None],[2,2],[4,None],[2,None],[0,None]],r
  # the "my words" list shows the one wrong word, the word page shows its reviews
  pg.evaluate("amSave();go({screen:'amwm',wf:'rev'})");pg.wait_for_timeout(500)
  tx=pg.inner_text('#app');assert 'מילה רשומה בחזרה שלא מתאימה ליומן' in tx and 'לפי היומן חזרה 2' in tx,tx[:800]
  pg.screenshot(path='/tmp/claude-0/rpl1.png')
  k=pg.evaluate("Object.keys(AMS.w).find(k=>wReplayOff(AMS.w[k]))")
  pg.evaluate("go({screen:'amwd',wk:%r})"%k);pg.wait_for_timeout(500)
  tx=pg.inner_text('#app');assert 'החזרות שהמילה עברה' in tx and 'צריכה להיות בחזרה 2' in tx,tx[:1500]
  pg.click('[data-rplfix]');pg.wait_for_timeout(400)
  assert pg.evaluate("AMS.w[%r].st"%k)==2 and pg.evaluate("Object.values(AMS.w).filter(w=>wReplayOff(w)).length")==0
  # a graded answer now stores its review; the answered page's chip says 🧠, not "again"
  r=pg.evaluate("""(()=>{const k=Object.keys(AMS.w)[0],w=AMS.w[k];w.st=3;w.due=Date.now()-1000;WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,res:{task:'mc',ok:false}};wGrade(w,false,0);return [w.log[w.log.length-1][4],w.st,WS.res.redo]})()""")
  print(r);assert r==[3,2,0],r
  pg.evaluate("wSave();go({screen:'amwl'})");pg.wait_for_timeout(800)
  tx=pg.inner_text('#app');assert 'עוד פעם, כדי לחזק' not in tx,tx[:600]
  if pg.query_selector('[data-rpl]'):
    pg.click('[data-rpl]');pg.wait_for_timeout(400);assert 'חזרה 3' in pg.inner_text('#amSheet');pg.screenshot(path='/tmp/claude-0/rpl2.png')
  else:print('no rpl link on page');pg.screenshot(path='/tmp/claude-0/rpl2.png')
  assert not e,e;print('OK')
# Dec 14 (her data): a word made after the path switch and marked ✓ in the sorting had no pv and was mapped back from learned (5) to review 4
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  r=pg.evaluate("""(()=>{const c=DW[20],k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:c.e,h:c.h[0],st:0,due:0,add:Date.now(),log:[],t:Date.now()};wLog(AMS.w[k],'known',1,0);wMaster(AMS.w[k]);delete AMS.w[k].pv;amFixW();const a=AMS.w[k].st;
    /* and a word already pushed back (her 7 words) is put back as learned */const c2=DW[21],k2='c:'+c2.id;AMS.w[k2]={k:k2,e:c2.e,h:c2.h[0],st:4,pv:2,lr:null,due:0,log:[[Date.now()-5*864e5,'known',1,0],[Date.now()-1e5,'mc',0,0]],t:1};amFixW();return [a,AMS.w[k2].st]})()""")
  print(r);assert r==[5,5],r
  assert not e,e;print('OK 2')
