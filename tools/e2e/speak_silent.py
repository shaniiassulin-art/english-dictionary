# Dec 14 (her request – a tap must sound on silent): a word without a recording goes to the online voice (<audio>) before the phone's voice
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/translate.google.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  pg.evaluate("""()=>{window.__p=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__p.push(this.src);return o.call(this)};window.__t=[];speechSynthesis.speak=u=>__t.push(u.text)}""")
  pg.evaluate("speak('zzqq notaword sentence here')");pg.wait_for_timeout(3000)
  r=pg.evaluate("[__p.filter(x=>!x.startsWith('data:')),__t]");print(r)
  assert any('translate_tts' in x for x in r[0]) and [x for x in r[1] if x.strip()]==['zzqq notaword sentence here']
  i=[x for x in r[0]].index(next(x for x in r[0] if 'translate_tts' in x));assert i>0  # after the recording tries
  assert not e,e;print('OK')
