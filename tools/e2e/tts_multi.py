# Dec 16 (her report: the online voice never comes on her phone): several online voices are tried one after another; the one that worked is tried first next time
import base64
from playwright.sync_api import sync_playwright
mp3=open('audio/w/'+__import__('subprocess').check_output(['python3','-c',"import sys;sys.path.insert(0,'tools');from audio_util import fnv;print(fnv('house'))"]).decode().strip()+'.mp3','rb').read()
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.route('**/translate_tts**',lambda r:r.fulfill(status=404,body='no'))
  pg.route('**/api.streamelements.com/**',lambda r:r.fulfill(status=200,body=mp3,headers={'Content-Type':'audio/mpeg'}))
  U=[];pg.on('request',lambda r:U.append(r.url) if ('translate_tts' in r.url or 'streamelements' in r.url) else None)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("playUrl(enUrl('zzqq notaword'))");print(r,[u[:60] for u in U])
  assert r is True and 'streamelements' in U[-1] and pg.evaluate("TTSOK")==2
  U.clear();pg.evaluate("playUrl(enUrl('another zzqq'))");pg.wait_for_timeout(1500);print([u[:60] for u in U])
  assert 'streamelements' in U[0]
  assert not e,e;print('OK')
