# review 2 (easy): never a sentence where the word is only part of a name, never a hard exam sentence (Dec 2, her screenshot: "the nonprofit Guide Horse Foundation")
from playwright.sync_api import sync_playwright
S="But acquiring and training the animals is very expensive – roughly $25,000 per horse – so the couple has established the nonprofit Guide Horse Foundation to raise money to help cover the costs."
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(S)=>{const w={e:'guide'};const pr=[wProper(S,w),wProper('He will guide us home.',w),wProper('Guide dogs help people.',w),wProper('Ask the Guide. Then the guide left.',w)];
    const c=DW.find(c=>c.e==='guide');const k='c:'+c.id;AMS.w={};AMS.w[k]={k,e:'guide',h:c.h[0],st:2,lr:5,due:amNow()-1,log:[],t:amNow(),rv:{st:2,en:S,he:'',src:'rc',lab:'x'}};
    WS={mode:'rev',step:'recall',list:[k],i:0,t0:amNow()};localStorage.removeItem('dictGemKey');const r=wRevSent(AMS.w[k]);
    const pool=(sPoolX()||[]).filter(p=>wHas(p.t,{e:'guide'})&&!wProper(p.t,{e:'guide'})).length;
    return {pr,en:r&&r.en,lv:r&&sLvl(r.en,r.src),dropped:!(r&&r.en===S),pool}}""",S)
  pg.wait_for_timeout(4000);r['after']=pg.evaluate("(()=>{const w=Object.values(AMS.w)[0];return w.rv&&[w.rv.en,sLvl(w.rv.en,w.rv.src),wProper(w.rv.en,w)]})()")
  print(r,e)
  assert r['pr']==[True,False,False,False] and r['dropped'] and r['after'] and r['after'][0]!=S and not r['after'][2] and not e
  print('OK')
