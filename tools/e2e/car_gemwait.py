# Dec 9: in car mode a Gemini voice clip that isn't ready is not waited for – the phone's voice reads the meaning at once
from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""async()=>{S.screen='car';heGem='Kore';const of=window.fetch;window.fetch=(u,o)=>String(u).includes('generativelanguage')?new Promise(r=>setTimeout(()=>r(new Response('{}',{status:503})),6000)):of(u,o);const t0=Date.now();const ok=await gemSay('בדיקה',1,'Kore',false,CARGW);return [ok,Date.now()-t0]}""")
  print(r);assert r[0] is False and r[1]<1500
  assert not e,e;print('OK')
