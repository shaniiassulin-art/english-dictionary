# Dec 23: a sentence from the reader says which book and which text number (also one stored before, without a label)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2000)
  r=pg.evaluate("""(()=>{const s='The public is also well aware of aquariums.';const n=AMD.rd.find(T=>T.en.join(' ').includes(s));return [srcLab({src:'rd',en:s,lab:''}),n&&n.n,sPoolX().filter(x=>x.src==='rd'&&!/^קטע \\d+$/.test(x.lab)).length]})()""")
  print(r);assert r[1] and f'יסודות אנגלית · קטע {r[1]}<' in r[0] and r[2]==0
  assert not e,e;print('OK')
