# "הפירוש בעברית": the word plays as soon as the question shows, in מצב רץ and רגיל, never in שקט (Dec 2, her request)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("window.SAID=[];amSay=function(t){SAID.push(t)}")
  def run(mode):
    pg.evaluate(f"""(()=>{{sndSet('{mode}');SAID.length=0;AMS.w={{}};const c=DW.find(c=>c.e==='usually');const k='c:'+c.id;AMS.w[k]={{k,e:c.e,h:c.h[0],st:3,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}};WS=null;WAUTOK='';go({{screen:'amw'}});wStart('rev')}})()""");pg.wait_for_timeout(1500)
    return pg.evaluate("[!!document.querySelector('.am-card.e2h'),SAID.slice()]")
  # a fresh page (no tap yet, as after a refresh): nothing plays until the first tap, then the word plays
  r0=run('off');pg.mouse.click(195,700);pg.wait_for_timeout(300);r0b=pg.evaluate("SAID.slice()");print(r0,r0b)
  assert r0==[True,[]] and r0b==['usually']
  r=[run('off'),run('auto'),run('mute')];print(r,errs)
  assert r[0]==[True,['usually']] and r[1]==[True,['usually']] and r[2]==[True,[]] and not errs
  print('OK');b.close()
