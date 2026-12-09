# Dec 9 (her request): learning round 3 never shows the sentence of round 1 – when no Hebrew sentence can be made and it falls back to an
# English sentence, that sentence is a fresh one (slot L3), not the card's example she just translated
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=500,body='x'))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  bad=[]
  for e_ in ['usually','important','problem','decide','famous']:
    r=pg.evaluate("""(e)=>{const c=DW.find(c=>c.e===e&&c.s&&!Array.isArray(c.s));AMS.w={};const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:3,log:[],t:1,used:[],trs:[{en:c.s,ok:1,t:1}]};
      Object.keys(HEERR).forEach(x=>delete HEERR[x]);WS=null;go({screen:'amw'});wRound(3,[k],{from:'amw'});return blankOut(c.s,c.e)}""",e_)
    pg.wait_for_timeout(2500)
    t=pg.inner_text('#app');task=pg.evaluate("(document.querySelector('[data-task]')||{}).dataset?.task||''")
    print(e_,task,'|',r[:50]);
    if r[-18:] in t:bad.append(e_)
  assert not bad,bad
  assert not e,e;print('OK')
