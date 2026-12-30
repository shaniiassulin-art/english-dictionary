# texts about the review path match the real reviews (no week / month / 30 / 55 days while the translation reviews are archived)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852})
    cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    pg.goto('http://localhost:8765/');pg.evaluate('amLoad()');pg.wait_for_timeout(2500)
    assert pg.evaluate('WLEARN')==18
    T=lambda:pg.evaluate("document.getElementById('app').textContent")
    pg.evaluate("(()=>{const c=DW.find(w=>w.e==='brain')||DW[50],k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,pv:2,due:Date.now()+9e7,add:1,log:[],t:1};WS={mode:'rev',step:'recall',list:[k],i:1,ok:1,bad:0,qok:1,qbad:0,t0:Date.now(),from:'am',hist:[]};go({screen:'amwl'})})()")
    pg.wait_for_timeout(700);t=T();i=t.find('מה עכשיו');print(t[i:i+200])
    assert 'אחרי שבועיים' in t and 'וחודש' not in t
    pg.evaluate("WS=null;go({screen:'ampath'})");pg.wait_for_timeout(500);t=T();assert 'כ־18 יום' in t and '55 יום' not in t
    pg.evaluate("go({screen:'amp'})");pg.wait_for_timeout(700);t=T();i=t.find('הכל נלמד');print(t[i:i+80]);assert i>=0 and '30 יום' not in t
    h=pg.evaluate("AMHELP.schedule[3]");print(h[:420]);assert '55' not in h and '${' not in h
    print('OK' if not E else E);assert not E;b.close()
