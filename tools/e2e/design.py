# the look: icons drawn over emojis keep the text, the tab bar moves between the main pages, nothing keeps rewriting the page while she types a sentence
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H in ((393,852),(393,700),(360,640),(1024,768)):
        cx=b.new_context(viewport={'width':W,'height':H},has_touch=True);cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));pg.goto('http://localhost:8765/');pg.evaluate('amLoad()');pg.wait_for_timeout(2500)
        for t in ('home','am','amqh','amp','start'):
            pg.locator(f'[data-tab={t}]').click();pg.wait_for_timeout(500)
            assert pg.evaluate('S.screen')==t and pg.locator('.ds-tabs').is_visible() and pg.locator(f'[data-tab={t}].on').count()==1
            sc=pg.evaluate('document.documentElement.scrollHeight-innerHeight');ov=pg.evaluate('document.documentElement.scrollWidth-innerWidth');print(W,H,t,'scroll',sc,'overflow',ov);assert ov<=0
            # the last thing on the page isn't hidden behind the bar
            last=pg.evaluate("(()=>{scrollTo(0,1e6);const c=[...document.querySelectorAll('#app button')].filter(x=>x.offsetParent).pop().getBoundingClientRect().bottom;const t=document.querySelector('.ds-tabs>div').getBoundingClientRect().top;scrollTo(0,0);return t-c})()");assert last>=-1,(t,last)
        pg.evaluate("go({screen:'am'})");pg.wait_for_timeout(300);assert '📊' in pg.evaluate("app.textContent") and pg.locator('.jh-foot .ic svg').count()>=3
        pg.evaluate("go({screen:'sent'})");pg.wait_for_timeout(500);assert not pg.locator('.ds-tabs').is_visible()
        pg.locator('textarea').first.click();pg.evaluate("window.__n=0;new MutationObserver(m=>{window.__n+=m.length}).observe(app,{childList:true,subtree:true,characterData:true});0");pg.wait_for_timeout(5000)
        n=pg.evaluate('__n');print('sentence page changes while idle',n);assert n<=4;assert not E,E;cx.close()
    print('OK');b.close()
