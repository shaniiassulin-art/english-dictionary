# Dec 20 (her screenshot): rat must not match "rated"; options never get impossible forms ("accordinged")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const W=e=>({e,h:'x'});return [
    wHas('participants rated it as important',W('rat')), !!blankOut('participants rated it',' rat'.trim()), wHas('The rat ran away',W('rat')), wHas('He ratted on us',W('rat')),
    wHas('She stopped the car',W('stop')), wHas('She decided to go',W('decide')), wHas('He rather likes it',W('rat')), wHas('They rated it',W('rate')),
    wHas('He began to sing',W('begin')), wTok('participants rated it','rat'), wFormMatch('decision','decide'),
    wRealW('accordinged'), wRealW('dated'), wRealW('typed')]})()""")
  print(r)
  assert r[:9]==[False,False,True,True,True,True,False,True,True] and r[9]=='' and r[10] is True and r[11:]==[False,True,True], r
  # the bad option is replaced
  r2=pg.evaluate("""(()=>{AMS.w={};['rat','date','type','according','mouse','rabbit'].forEach(e=>{const c=DW.find(c=>c.e===e);if(!c)return;const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:0,log:[],t:1,used:[]}});
     const w=Object.values(AMS.w).find(x=>x.e==='date');WS={mode:'rev',list:Object.keys(AMS.w),i:0,t0:1,opts:{}};
     const en='They dated for a year.';let bad=[];for(let t=0;t<30;t++){delete WS.opts[wK(w)];WS.optBan={};wFormFix(w,en);const LB=wOptLab(w,en);wOpts(w).forEach(o=>{if(!wRealW(LB(o)))bad.push(LB(o))})}return bad})()""")
  print(r2);assert not r2
  assert not errs,errs;print('OK');b.close()
