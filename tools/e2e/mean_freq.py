"""Frequency per meaning: keep = 'חלק מהמצודה' must rank far below keep = 'לשמור' (Dec 9, her screenshot)."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
    r=pg.evaluate("""async()=>{await amLoad();const f=(e,i)=>{const c=DIX[e][i];return wFreqW({e,h:c.h[0],k:'c:'+c.id})};
      const q=wQueue(60).map(w=>w.e+'|'+w.h);return {k0:f('keep',0),k1:f('keep',1),s0:f('study',0),s1:f('study',1),castle:q.some(x=>x.includes('מצודה'))}}""")
    print(r)
    assert r['k0']>10*r['k1'] and r['s1']>10*r['s0'] and not r['castle'] and not errs, (r,errs)
    print('OK')
