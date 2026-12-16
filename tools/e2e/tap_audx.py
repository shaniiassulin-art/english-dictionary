# Dec 16 (her report: a tapped word in a sentence sounded only seconds later): word forms from the exam texts / example sentences have their own recordings (AUDX),
# so a tapped "abandoned" / "Published" plays a file at once instead of the online voice
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());U=[]
  pg.on('request',lambda r:U.append(r.url) if ('.mp3' in r.url or 'translate_tts' in r.url) else None)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  w=pg.evaluate("[...AUDX].find(x=>x.length>6)");print(w,pg.evaluate("AUDX.size"))
  pg.evaluate(f"amSay({w!r})");pg.wait_for_timeout(800)
  h=pg.evaluate(f"fnv({w!r})");print(U)
  assert any(('/audio/w/'+h+'.mp3') in u for u in U) and not any('translate_tts' in u for u in U)
  U.clear();pg.evaluate("amSay('Abandoned')");pg.wait_for_timeout(800);h2=pg.evaluate("fnv('abandoned')");print(U)
  assert any(h2 in u for u in U) or not pg.evaluate("AUDX.has('abandoned')")
  assert not e,e;print('OK')
