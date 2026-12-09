# Dec 9 (her screenshot: learning round 4 showed "We will ship your order tomorrow." – the card's example she had in round 1): when no fresh
# English sentence can be had (Gemini down, nothing new in the pool), the sentence she already had never comes back – the task falls back
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1');e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  bad=[]
  for e_ in ['ship','publish','improve']:
    s=pg.evaluate("""(e)=>{const c=DW.find(c=>c.e===e&&c.s&&!Array.isArray(c.s));AMS.w={};const k='c:'+c.id;const P=(sPoolX()||[]).filter(p=>wHas(p.t,{e:c.e,h:c.h[0]})).map(p=>p.t);
      AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:4,log:[],t:1,used:P.slice(0,24),trs:[{en:c.s,ok:1,t:1}]};Object.keys(RVERR).forEach(x=>delete RVERR[x]);Object.keys(HEERR).forEach(x=>delete HEERR[x]);
      WS=null;go({screen:'amw'});wRound(4,[k],{from:'amw'});return c.s}""",e_)
    pg.wait_for_timeout(5000)
    t=pg.inner_text('#app');task=pg.evaluate("(document.querySelector('[data-task]')||{}).dataset?.task||(document.querySelector('.am-card.e2h')?'en2he':'')")
    tail=s.split(' ',2)[-1][:15];print(e_,task,'|',s,'| repeated:',tail in t)
    if tail in t and task=='mc':bad.append(e_)
  assert not bad,bad
  assert not e,e;print('OK')
