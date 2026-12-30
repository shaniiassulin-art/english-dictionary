# no icon drawn over an emoji may be hidden, in every sound mode and main screen (Dec 30: the 🔇 button was an empty pill)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=[]
    for m in ('auto','off','mute'):
        cx=b.new_context(viewport={'width':393,'height':852});cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        pg=cx.new_page();pg.goto('http://localhost:8765/');pg.evaluate("m=>localStorage.setItem('dictSnd',m)",m);pg.reload();pg.evaluate('amLoad()');pg.wait_for_timeout(2500)
        def chk(n):
            pg.wait_for_timeout(500)
            r=pg.evaluate("""()=>[...document.querySelectorAll('#app .ic,.am-sheet .ic')].filter(e=>{const p=e.parentElement;return !p.closest('.jh-st:not(.row) .m')&&p.offsetParent&&!e.querySelector('svg').getBoundingClientRect().width&&getComputedStyle(p).display!=='none'}).map(e=>e.parentElement.outerHTML.slice(0,120)).concat([...document.querySelectorAll('#app .autob')].filter(e=>e.offsetParent&&![...e.querySelectorAll('svg')].some(s=>s.getBoundingClientRect().width>8)).map(e=>'EMPTY '+e.outerHTML.slice(0,120)))""")
            if n in('am','home') and m=='mute':pg.screenshot(path=f'/tmp/ic_{n}.png')
            bad.extend((m,n,x) for x in r if not '<h2' in x)
        for s in ('start','home','am','amqh','amp','amgap','amwp','amw','amls','sent','tr','ampath'):pg.evaluate("s=>go({screen:s})",s);chk(s)
        pg.evaluate("go({screen:'group',l:3,g:0})");chk('group');pg.locator('.panel .btn').first.click();chk('quiz')
        pg.evaluate("amStart(['csc3-2','csc3-3'],'x','learn','amqh','sc')");chk('amq')
        pg.evaluate("sndPick(()=>{})");chk('sheet');cx.close()
    print(*bad,sep='\n');assert not bad;print('OK');b.close()
