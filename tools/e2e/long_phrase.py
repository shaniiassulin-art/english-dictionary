# Dec 20 (her screenshot): "in order" (תקין) must not get an "in order to" sentence; "fact"/"order" inside longer phrases don't count
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""()=>{const W=e=>({e});return [
    wHas('In order to create pure sugar, there are two processes.',W('in order')),
    wHas('Everything in the room is in order.',W('in order')),
    wHas('In order to win, train.',W('in order to')),
    wHas('In fact, he left.',W('fact')),
    wHas('That fact surprised me.',W('fact')),
    blankOut('In fact, the fact is simple.','fact'),
    wHas('I will order a pizza in order to eat.',W('order')),
    wBadSense(W('in order'),{en:'In order to create pure sugar, there are two processes.'})]}""")
  print(r);assert r==[False,True,True,False,True,'In fact, the ____ is simple.',True,True],r
  # the review pool never gives "in order" a sentence with "in order to"
  bad=pg.evaluate("""()=>{const out=[];for(const x of (typeof sPoolX==='function'?sPoolX():[]))if(wHas(x.t||x.en||'',{e:'in order'})&&/in order to/i.test(x.t||x.en||''))out.push(x.t||x.en);return out.length}""")
  print('pool bad',bad);assert bad==0
  assert not errs,errs;print('OK');b.close()
