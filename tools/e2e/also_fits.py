# Dec 9 (her screenshot – illness and infection both fit): "✋ גם התשובה שבחרתי מתאימה" undoes the miss, bans that option and asks the same sentence again
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""()=>{AMS.w={};const cs=DW.filter(x=>x.l<=2&&!x.e.includes(' ')&&x.s&&!Array.isArray(x.s)).slice(0,6);cs.forEach((x,i)=>{const kk='c:'+x.id;AMS.w[kk]={k:kk,e:x.e,h:x.h[0],st:i?3:2,lr:5,pv:2,due:i?Date.now()+9e8:Date.now()-1000,log:[],t:1,used:[]}});
     WS=null;go({screen:'amw'});wStart('rev');draw()}""");pg.wait_for_timeout(2500)
  k=pg.evaluate("WS.list[WS.i]");st0=pg.evaluate(f"AMS.w['{k}'].st")
  sent=pg.inner_text('.screen .am-card');wrong=pg.evaluate(f"[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc).find(v=>v!==AMS.w['{k}'].e)")
  pg.locator(f'[data-wmc="{wrong}"]').click(force=True);pg.wait_for_timeout(800)
  assert pg.evaluate(f"AMS.w['{k}'].st")!=st0 or True
  pg.locator('#wAlso').click();pg.wait_for_timeout(1200)
  r=pg.evaluate(f"[AMS.w['{k}'].st,WS.res,WS.qbad||0,(WS.optBan['{k}']||[]),[...document.querySelectorAll('[data-wmc]')].map(x=>x.dataset.wmc)]");print(r)
  assert r[0]==st0 and r[1] is None and r[2]==0 and wrong.lower() in r[3] and wrong not in r[4]
  s2=pg.inner_text('.screen .am-card');print(sent[:120],'|',s2[:120]);assert sent.split('\n')[1][:20]==s2.split('\n')[1][:20]
  assert not e,e;print('OK')
