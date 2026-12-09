# Dec 7: the "how to solve" page shows the book's explanation at once and Gemini's (one short request) replaces it when ready;
# a marked word's hints are asked the moment it is marked; sentences: 3 candidates in one request + one check request
from playwright.sync_api import sync_playwright
import json,time
N={'solve':0,'old':0,'unk':0,'unk_t':None,'ans_t':None}
S1={"translation":"תרגום-גמיני","book_wrong":"","understand":["הבנה"],"steps":["צעד-גמיני"],"options":[{"he":"א","why":"ס"},{"he":"ב","why":"ס"},{"he":"ג","why":"ס"},{"he":"ד","why":"ס"}],"answer":"למה-גמיני","rule":"כלל-גמיני"}
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  HOLD={'on':True}
  def gem(r):
    d=r.request.post_data or ''
    if 'just answered this' in d:
      N['solve']+=1
      if HOLD['on']:return  # never answers while held (slow Gemini)
      j=S1
    elif 'Explain this question after' in d or 'using the course method' in d:N['old']+=1;j={}
    elif 'marked words she did not know' in d:N['unk']+=1;N['unk_t']=N['unk_t'] or time.time();j={"words":[{"en":"x","hints":["רמז-למילה"],"meaning":"פירוש"}]}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad();window.BGGAP=0");pg.wait_for_timeout(2500);pg.evaluate("AMD.xp={}")
  pg.evaluate("amStart(['crs5-1'],'t','learn','am','rs')");pg.wait_for_timeout(1500)
  # mark a word through the popup, before answering
  w=pg.evaluate("(()=>{const q=AMD.q['crs5-1'];return (q.q.match(/[a-z]{6,}/g)||[])[0]})()")
  pg.evaluate(f"amPop('{w}','','q')");pg.wait_for_timeout(400)
  pg.click('#popUnk');pg.wait_for_timeout(800)
  assert N['unk']==1,('asked at marking',N)
  pg.keyboard.press('Escape');pg.evaluate("document.querySelectorAll('.am-pop,.am-popw').forEach(e=>e.remove())")
  a=pg.evaluate("AMD.q['crs5-1'].a");pg.locator('.ax-rad').nth(a-1).click(force=True);pg.wait_for_timeout(200)
  if pg.locator('#amChk').count():pg.click('#amChk')
  pg.wait_for_timeout(1000)
  u=pg.locator('.am-unkbox').inner_text();print(u);assert 'רמז-למילה' in u and N['unk']==1
  for _ in range(4):
    if pg.locator('#amMeth').count():break
    pg.click('#amNext');pg.wait_for_timeout(600)
  m=pg.locator('#amMeth').inner_text();print(m[:400])
  assert 'בדרך' in m and 'התשובות' in m and 'גמיני' not in m,'book explanation at once'
  assert N['solve']>=1 and N['old']==0,N
  # Gemini answers now
  HOLD['on']=False;pg.evaluate("delete AIP['s1|crs5-1'];Object.keys(SOLVEERR).forEach(k=>delete SOLVEERR[k])")
  pg.evaluate("amSolveReq('crs5-1').then(()=>amLateRedraw('crs5-1',1))");pg.wait_for_timeout(2000)
  m=pg.locator('#amMeth').inner_text();print(m[:400]);assert 'צעד-גמיני' in m and 'תרגום-גמיני' in m and 'בדרך' not in m
  assert not errs,errs;print('OK',N);b.close()
