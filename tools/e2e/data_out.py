# Dec 14: "📤 הנתונים שלי לClaude" downloads one file with the saved data (no Gemini keys)
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(accept_downloads=True);e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('dictGemKey','SECRET');amLoad()");pg.wait_for_timeout(1500)
  pg.evaluate("go({screen:'amp'})");pg.wait_for_timeout(800)
  with pg.expect_download() as d:pg.click('#dataOut')
  t=open(d.value.path()).read();o=json.loads(t)
  assert 'SECRET' not in t and 'dictAm' in o['ls'],list(o['ls'])
  assert not e,e;print('OK',len(t))
