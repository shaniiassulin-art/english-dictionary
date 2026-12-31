# Dec 31 (her report): a message ("✓ מילים חדשות – הושלם") covered the whole screen in green on the pages with the tab bar
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch()
  for sz in ((428,845),(820,1180)):
    pg=b.new_context(viewport={'width':sz[0],'height':sz[1]}).new_page();pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    pg.goto('http://localhost:8765/');pg.evaluate("amLoad()");pg.wait_for_timeout(2200)
    for s in ('am','home','amqh','amp','wgt','level','amw','sent'):
      pg.evaluate("s=>{go({screen:s,l:3});document.querySelectorAll('.toast').forEach(x=>x.remove());amToast('✓ מילים חדשות – הושלם')}",s);pg.wait_for_timeout(200)
      r=pg.evaluate("(()=>{const r=document.querySelector('.toast').getBoundingClientRect();return [r.top,r.height]})()");assert r[0]<40 and r[1]<90,(sz,s,r)
  print('OK');b.close()
