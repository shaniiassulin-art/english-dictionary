# Dec 20 (her request): on "→ למילה הקודמת" every button of the answered page works – translation toggle, options open a meaning popup (no new answer)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};['important','however'].forEach(e=>{const c=DW.find(c=>c.e===e);const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,due:Date.now()-1000,log:[],t:Date.now()}});go({screen:'amw'});wStart('rev')})()""")
  pg.wait_for_timeout(1500)
  w=pg.evaluate("AMS.w[WS.list[WS.i]].e");k0=pg.evaluate("WS.list[WS.i]")
  opts=pg.locator('[data-wmc]')
  for i in range(opts.count()):
    if opts.nth(i).get_attribute('data-wmc')==w:opts.nth(i).click();break
  pg.wait_for_timeout(700);st=pg.evaluate(f"AMS.w['{k0}'].st")
  pg.click('#wOn');pg.wait_for_timeout(2000);pg.click('#wPrev');pg.wait_for_timeout(700)
  tb=pg.locator('.am-histsnap [data-wtr]').first;before=tb.inner_text();tb.click();pg.wait_for_timeout(300);after=tb.inner_text()
  print('toggle',before,'->',after);assert before!=after
  o=pg.locator('.am-histsnap [data-wmc]').nth(1);o.click(force=True);pg.wait_for_timeout(800)
  pop=pg.locator('.am-pop').count();print('popup',pop);assert pop>0
  assert pg.evaluate(f"AMS.w['{k0}'].st")==st and pg.evaluate("WS.view")!=None
  assert not errs,errs;print('OK')
