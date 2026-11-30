# the word plays whenever its meaning shows, in מצב רץ and רגיל, never in שקט (Nov 30, her request)
from playwright.sync_api import sync_playwright
import json
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body=body({"en":"I usually walk to work.","he":"אני בדרך כלל הולכת לעבודה.","w_he":"בדרך כלל","ok":True})))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("window.SAID=[];const s0=speak;speak=function(t){SAID.push(t);};const a0=amSay;amSay=function(t){SAID.push(t)}")
  def run(mode):
    pg.evaluate(f"""(()=>{{sndSet('{mode}');SAID.length=0;AMS.w={{}};const c=DW.find(c=>c.e==='usually');const k='c:'+c.id;AMS.w[k]={{k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:Date.now()-1000,log:[],t:Date.now(),used:[]}};WS=null;WAUTOK='';go({{screen:'amw'}});wStart('rev')}})()""");pg.wait_for_timeout(2500)
    pg.evaluate("SAID.length=0");pg.locator('[data-wmc]').first.click();pg.wait_for_timeout(800)
    return pg.evaluate("SAID.slice()")
  r_off=run('off');r_mute=run('mute');print(r_off,r_mute)
  assert r_off==['usually'] and r_mute==[]
  # dictionary cards flip
  pg.evaluate("sndSet('off');SAID.length=0;C={key:'x',deck:[DW.find(c=>c.e==='usually')],i:0,open:false,from:'home'};go({screen:'cards'})");pg.wait_for_timeout(500)
  pg.click('#card');pg.wait_for_timeout(300);r=pg.evaluate("SAID.slice()");print(r);assert 'usually' in r
  assert not errs,errs;print('OK');b.close()
