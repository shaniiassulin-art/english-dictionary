# Dec 21 (her request): every day 10 dictionary-✓ words that appear most in the questions and are hardest join the reviews (review 1), once a day, synced
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{AMS.w={};AMS.js=dayKey();DW.forEach(c=>{KNOW[c.id]=['y',1]});
     wKnownDaily();const ks=AMS.ka[dayKey()][0];const ws=ks.map(k=>AMS.w[k]);
     const fr=ws.map(w=>wFreqW(w)*(wCard(w).l||1)**2);
     /* every chosen word scores at least as high as every ✓ word left out */
     const left=DW.filter(c=>!ks.includes('c:'+c.id)).map(c=>wFreqW({e:c.e,k:'c:'+c.id})*(c.l||1)**2);
     const n1=ks.length;wKnownDaily();const n2=Object.keys(AMS.w).length;
     const due=wDue().filter(w=>w.kn).length;
     const m=amMerge({ka:{[dayKey()]:[ks,5]}},{ka:{}});
     return {n1,n2,min:Math.min(...fr),maxLeft:Math.max(...left),due,all:ws.every(w=>w.st===1&&w.lr===5&&w.kn),words:ws.map(w=>w.e),merged:!!m.ka[dayKey()]}})()""")
  print(r)
  assert r['n1']==10 and r['n2']==10 and r['min']>=r['maxLeft'] and r['due']==10 and r['all'] and r['merged']
  assert not e,e;print('OK');b.close()
