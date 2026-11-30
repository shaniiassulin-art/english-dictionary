# Nov 30: the sorting quiz (JS…) plays each word by itself in מצב רץ and רגיל, not in שקט; other quizzes in רגיל stay silent
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  def run(mode,key):
    return pg.evaluate("""([m,k])=>{sndSet(m);window._sp=[];const o=speak;speak=(e)=>{window._sp.push(e)};startQuiz(DW.slice(0,3),'t','home',k);go({screen:'quiz'});autoSay();qNext&&0;const r=window._sp.slice();speak=o;return r}""",[mode,key])
  r1=run('off','JSx1');r2=run('mute','JSx2');r3=run('off','G1-1');r4=run('auto','G1-2');print(r1,r2,r3,r4)
  assert len(r1)>=1 and r2==[] and r3==[] and len(r4)>=1
  assert not errs,errs;print('OK');b.close()
