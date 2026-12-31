# order = מסדר דתי never gets "four orders of french fries" (her screenshot, Jan 1); a stored one is dropped although a review-4 miss keeps its sentence; good sentences stay
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':393,'height':852});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for h in ['firestore','generativelanguage']: pg.route(f'**/{h}.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad().then(()=>0)")
  r=pg.evaluate("""()=>{const P=sPoolX(),bad=[];for(const id in AMD.bs){const c=DW.find(x=>x.id===id);if(!c){bad.push(['no card',id]);continue}const w={k:'c:'+id,e:c.e,h:c.h[0],st:4,lr:5};
     for(const p of P)if((AMD.bs[id]===1||AMD.bs[id].includes(p.t))&&pPosOk(w,p.t))bad.push([id,p.t])}
     const u=DW.find(x=>x.id==='use#0'),uw={k:'c:use#0',e:'use',h:u.h[0],st:4};return [bad,P.filter(p=>wHas(p.t,uw)&&pPosOk(uw,p.t)).length]}""");print(r);assert not r[0] and r[1]>5
  s=pg.evaluate("""()=>{const t=sPoolX().find(p=>/four orders of french/.test(p.t));const c=DW.find(x=>x.id==='order#0'),k='c:order#0',n=Date.now();AMS.w={};
     AMS.w[k]={k,e:c.e,h:c.h[0],st:4,lr:5,pv:2,lv:3,due:n-1000,log:[[n-9e8,'first',1,0],[n-9e7,'mc',0,0,4,4]],t:n,add:n-9e8,kp:'mc',rv:{st:4,en:t.t,he:'x',src:t.src,lab:t.lab}};
     WS={mode:'rev',list:[k],i:0,step:'recall',hint:0,ok:0,bad:0,from:'amw',t0:n};wSave();go({screen:'amwl'});return t.t}""")
  pg.wait_for_timeout(1500);q=pg.evaluate("[WS.shown&&(WS.shown.en||WS.shown.he),WS.shown&&WS.shown.task]");print(q);assert q[0] and q[0]!=s and 'fries' not in q[0]
  assert not e,e;print('OK')
