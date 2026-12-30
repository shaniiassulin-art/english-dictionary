# "לא יודעת" in a review / learning step only opens the answer – the same sentence (Dec 8, her request); the translation step has it too
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  for st in [1,2]:
    pg.evaluate("""(st)=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:i?3:st,lr:5,pv:2,due:i?Date.now()+9e8:Date.now()-1000,log:[],t:1,used:[]}});
      WS=null;go({screen:'amw'});wStart('rev');draw()}""",st);pg.wait_for_timeout(2500)
    task=pg.evaluate("(document.querySelector('[data-task]')||{}).dataset?.task")
    before=pg.inner_text('.screen .am-card');print(st,task,before[:150])
    pg.locator('#wGive').click();pg.wait_for_timeout(1200)
    after=pg.inner_text('.screen');print('after',after[:300])
    import re
    key=[l for l in before.split('\n') if '___' in l or '?' in l]
    if key: assert any(k.split('___')[0].strip()[:15] in after for k in key),'same sentence'
    assert pg.evaluate("WS.res&&WS.res.ok===false"),'graded wrong'
  # translation step: לא יודעת
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,3);cs.forEach(x=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:1,lr:3,lv:2,pv:2,due:0,log:[],t:1,add:1}});
    WS=null;go({screen:'amw'});wRound(3,Object.keys(AMS.w));draw()}""");pg.wait_for_timeout(2000)
  print(pg.inner_text('.screen')[:300])
  pg.locator('#trIdk').click();pg.wait_for_timeout(800);t=pg.inner_text('.screen');print(t[:300])
  assert 'עכשיו את מכירה אותה' in t
  assert not e,e;print('OK')
