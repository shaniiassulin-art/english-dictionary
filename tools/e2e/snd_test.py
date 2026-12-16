# Dec 14: the sound sheet has a test per sound path (recording / online voice / device voice) that reports what happened
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/translate.google.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("sndPick()");pg.wait_for_timeout(300)
  for k in ['rec','net0','dev']:
    pg.locator(f'[data-sndt="{k}"]').click();pg.wait_for_timeout(4500 if k!='net0' else 2500);r=pg.inner_text(f'#sndR_{k}');print(k,r);assert r and '⏳' not in r
  assert '✓' in pg.inner_text('#sndR_rec') and '✗' in pg.inner_text('#sndR_net0')
  pg.screenshot(path='/tmp/claude-0/-home-claude/57ff57e9-f98a-5dad-a91a-88f510546bae/scratchpad/sndt.png')
  assert not e,e;print('OK')
