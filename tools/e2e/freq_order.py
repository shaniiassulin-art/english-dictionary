# The day's new words are the first in line by frequency, no skipping ahead for a similar-meaning group (Dec 23); no Gemini request for choosing them
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());req=[]
  pg.route('**/generativelanguage.googleapis.com/**',lambda r:(req.append(r.request.post_data or ''),r.abort()))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const T=dayKey(),x=jrPlan(T).b.find(b=>b.k==='new');const want=uniqE(wQueue(200)).slice(0,x.n).map(w=>w.e);window.X=x;jrRun(x);
    return {n:x.n,want,got:(x.ws||[]).map(k=>AMS.w[k].e),f:(x.ws||[]).map(k=>wFreqW(AMS.w[k])),scr:S.screen}})()""");print(r)
  assert r['got']==r['want'] and len(r['got'])==r['n'] and r['scr']=='amnw' and r['f']==sorted(r['f'],reverse=True)
  pg.wait_for_timeout(800);assert not any('form ONE group' in q for q in req) and pg.locator('#jsGo').count()==1
  # she knew them all → the added words are the next in line
  r=pg.evaluate("""(()=>{const x=X;x.ws.forEach(k=>setKnow(k.slice(2),'y'));const have=x.ws.map(k=>AMS.w[k].e);const nx=uniqE(wQueue(200)).filter(w=>!have.includes(w.e)).slice(0,x.n).map(w=>w.e);const a=jsSorted(x);return {a,nx,got:x.ws.slice(-a).map(k=>AMS.w[k].e)}})()""");print(r)
  assert r['got']==r['nx'];assert not e,e;print('OK')
