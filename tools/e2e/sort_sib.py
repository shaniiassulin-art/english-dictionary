# sorting quiz: when another meaning of the word is already ✓, the question says it asks a different meaning (Dec 2, her report)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  r=pg.evaluate("""(()=>{const d=dictFind('case');const [a,b]=d.cards;setKnow(a.id,'y');startQuiz([b],'מיון','amnw','JSx');draw();
    const s=document.querySelector('.sibk');const t1=s&&s.textContent;startQuiz([b],'x','home','Gx');draw();return [t1,a.h[0],!!document.querySelector('.sibk')]})()""")
  print(r,errs)
  assert r[0] and r[1] in r[0] and r[2]==False and not errs
  print('OK');b.close()
