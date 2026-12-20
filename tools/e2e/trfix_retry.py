# Dec 20 (her screenshot): "לתקן" on a translation retries by itself when Gemini is busy, and a failure says why
from playwright.sync_api import sync_playwright
import json
N={'n':0,'fail':2}
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or ''
    if 'Check the Hebrew translation very carefully' in d:
      N['n']+=1
      if N['n']<=N['fail']:return r.fulfill(status=503,body='{"error":{"code":503,"message":"overloaded"}}')
      return r.fulfill(status=200,content_type='application/json',body=body({"he":"עלינו לשמור על מבנים ישנים.","changed":True,"why":"x"}))
    r.fulfill(status=200,content_type='application/json',body=body({}))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("window.BGGAP=0")
  pg.evaluate("trFix('We must preserve old buildings.','עלינו לשמר מבנים ישנים.')");pg.wait_for_timeout(25000)
  r=pg.evaluate("(TRC['we must preserve old buildings.']||{}).h");print(N,r);assert r=='עלינו לשמור על מבנים ישנים.' and N['n']>=3,N
  # all fail → reason shown
  N['n']=0;N['fail']=99;toasts=[]
  pg.evaluate("window.__t=[];const o=amToast;amToast=m=>{window.__t.push(m);o(m)};trFix('We must keep the old maps.','עלינו לשמור את המפות.')");pg.wait_for_timeout(40000)
  t=pg.evaluate("window.__t");print(t);assert any('ניסיון 2' in x for x in t) and any(x.startswith('לא הצלחתי לבדוק את התרגום:') for x in t)
  assert not errs,errs;print('OK');b.close()
