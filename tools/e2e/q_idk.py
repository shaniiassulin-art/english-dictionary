# "לא יודעת" in a practice question: counts as wrong and opens the answer page
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  for u in ['firestore','generativelanguage','translate']:pg.route(f'**/{u}.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const id=Object.keys(AMD.q).find(i=>/^c/.test(i)&&AMD.q[i].t==='sc');window._id=id;amStart([id],'t','learn','am','sc')})()""");pg.wait_for_timeout(1200)
  if pg.locator('#amMf').count():pg.click('#amMf');pg.wait_for_timeout(500)
  t=pg.inner_text('#amIdk');pg.click('#amIdk');pg.wait_for_timeout(800)
  r=pg.evaluate("[AQ.st[0].done,AQ.st[0].ok,!!document.querySelector('.am-verdict'),document.querySelector('#amIdk')]")
  print(t,r,e);assert t.strip()=='לא יודעת' and r[0] and not r[1] and r[2] and r[3] is None and not e;print('OK')
