# Hebrew-sentence choice: no wrong option with the same Hebrew meaning (which / who = אשר); "הפירוש בעברית" plays the word only before answering (Dec 2, her requests)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""(()=>{const c=DW.find(c=>c.e==='which'&&/אשר/.test(c.h[0]));const w={k:'c:'+c.id,e:'which',h:c.h[0]};
    WS={list:[w.k],i:0,opts:{},optBan:{}};AMS.w[w.k]=w;WS.opts[w.k]=['which','who','as','given'];heClashFix(w);
    return [heClash(w,'who'),heClash(w,'given'),WS.opts[w.k].map(x=>x.toLowerCase()).includes('who'),WS.opts[w.k].length]})()""")
  print(r,e);assert r[0] and not r[1] and not r[2] and r[3]==4 and not e
  print('OK')
