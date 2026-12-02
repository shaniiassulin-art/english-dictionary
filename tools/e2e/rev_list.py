# "המילים בחזרות": every word that finished learning and isn't learned yet, grouped by review, reached from the progress page
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{const now=amNow(),cs=DW.filter(c=>c.l===2).slice(0,6);AMS.w={};
    const mk=(c,st,lr,due)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr,due,log:[],t:now}};
    mk(cs[0],1,5,now-1000);mk(cs[1],2,5,now+3*DAY);mk(cs[2],4,5,now+10*DAY);mk(cs[3],1,2,now);mk(cs[4],WMAST,5,0);mk(cs[5],0,1,0);amSave();go({screen:'amp'})})()""")
  pg.wait_for_timeout(600);pg.click('.dtile[data-wf0=rev]');pg.wait_for_timeout(600)
  r=pg.evaluate("({tab:document.querySelector('[data-wf=rev]').getAttribute('aria-pressed'),hs:[...document.querySelectorAll('.am-rvh')].map(x=>x.textContent),n:document.querySelectorAll('.am-wl [data-wk]').length,txt:document.querySelector('.am-scr').innerText})")
  print(r['hs'],r['n'],e)
  assert r['tab']=='true' and r['n']==3 and len(r['hs'])==3 and 'לחזרה היום' in r['txt'] and not e
  pg.screenshot(path='/tmp/claude-0/-home-claude/57ff57e9-f98a-5dad-a91a-88f510546bae/scratchpad/revlist.png',full_page=True)
  pg.click('.am-wl [data-wk]');pg.wait_for_timeout(500)
  assert pg.evaluate("S.screen")=='amwd'
  print('OK')
