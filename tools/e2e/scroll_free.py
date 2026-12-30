# the Home Screen app on iPhone (safe areas imitated): no page locks scrolling, nothing hides under the tab bar, the journey is the first tab
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H in ((428,926),(390,844),(375,667)):
        cx=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True)
        def rt(r):
            u=r.request.url
            if 'localhost' not in u:return r.abort()
            if u.split('?')[0].endswith('8765/'):return r.fulfill(body=open('index.html').read().replace('env(safe-area-inset-top,0px)','47px').replace('env(safe-area-inset-bottom,0px)','34px'),content_type='text/html')
            return r.continue_()
        cx.route('**/*',rt);pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));pg.goto('http://localhost:8765/');pg.evaluate('amLoad()');pg.wait_for_timeout(2500);cd=cx.new_cdp_session(pg)
        assert pg.evaluate("[...document.querySelectorAll('.ds-tabs [data-tab]')].map(x=>x.dataset.tab)")==['am','home','amqh','amp','wgt']
        def swipe():
            t=lambda k,y:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if y is None else [{'x':W//2,'y':y}]})
            t('touchStart',500)
            for i in range(14):t('touchMove',500-i*30);pg.wait_for_timeout(16)
            t('touchEnd',None);pg.wait_for_timeout(500);return pg.evaluate('scrollY')
        for s in ('am','home','amqh','amp','amnw','level','group','ampath','words','sent'):
            pg.evaluate("s=>go({screen:s,level:1,group:0})",s);pg.wait_for_timeout(500);pg.evaluate('scrollTo(0,0)')
            over=pg.evaluate('document.documentElement.scrollHeight-innerHeight');y=swipe();lock=pg.evaluate("[document.documentElement,document.body].some(e=>getComputedStyle(e).overflowY==='hidden')")
            pg.evaluate('scrollTo(0,1e7)');pg.wait_for_timeout(100)
            gap=pg.evaluate("(()=>{const l=[...document.querySelectorAll('#app .screen button,#app .screen li')].filter(x=>x.offsetParent&&getComputedStyle(x).position!=='fixed').map(x=>x.getBoundingClientRect().bottom),t=document.querySelector('.ds-tabs>div').getBoundingClientRect();return Math.round((t.height?t.top:innerHeight-34)-Math.max(...l))})()")
            print(W,s,'over',over,'scrolled',round(y),'space under the last button',gap)
            assert not lock and gap>=-1 and (over<5 or y>min(over,300)*.8),s
        assert not E,E;cx.close()
    print('OK');b.close()
