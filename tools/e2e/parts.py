# the day in equal parts: strip, time goes to the part, the end window waits for the next question, notification address, merge between devices
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852},has_touch=True);API=[]
    def rt(r):
        u=r.request.url
        if '/api/push' in u:
            API.append(r.request.post_data and json.loads(r.request.post_data));return r.fulfill(json={'ok':1,'key':'B'+'A'*86})
        return r.continue_() if 'localhost' in u else r.abort()
    cx.route('**/*',rt);pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)))
    ev=pg.evaluate;pg.goto('http://localhost:8765/');ev('amLoad()');pg.wait_for_timeout(2500)
    ev("go({screen:'am'})");pg.wait_for_timeout(700)
    D=ev('ptDay()');print(D,ev('ptTotal(dayKey())'));assert D['n']==6 and D['m']==10 and pg.locator('.pt-row>span').count()==6
    print('hub scroll',ev('document.documentElement.scrollHeight-innerHeight'));pg.screenshot(path='/tmp/p1.png')
    # opened from a notification
    pg.goto('http://localhost:8765/?part=4');pg.wait_for_timeout(3500)
    assert ev('S.screen')=='am' and 'part' not in pg.url and 'חלק 4' in pg.locator('#jrGo').text_content(),(ev('S.screen'),pg.url)
    pg.locator('#jrGo').click();pg.wait_for_timeout(700);pg.locator('#jsSkip').click();pg.wait_for_timeout(500);pg.locator('#nwGo').click();pg.wait_for_timeout(1200)
    print('chip',pg.locator('#ptChip').text_content());assert 'עוד 10' in pg.locator('#ptChip').text_content()
    ev("AMS.pn={ts:ptCfg().ts,on:1,t:5};ptTick(5*6e4)");assert ev('ptDay().u')[3]==300000
    ev("ptTick(5*6e4)");pg.wait_for_timeout(1200);assert not pg.locator('#ptEnd').is_visible();assert API and API[-1]['state']['done']==[0,0,0,1,0,0],API[-1:]
    # answered page: still waits; next word: the window
    pg.fill('#gsIn',ev("AMS.w[WS.list[WS.i]].h.split(',')[0]"));pg.locator('#gsGo').click();pg.wait_for_timeout(900);assert not pg.locator('#ptEnd').is_visible()
    pg.locator('#wOn').click();pg.wait_for_timeout(900);assert pg.locator('#ptEnd').is_visible();print(pg.locator('#ptEnd').inner_text());pg.screenshot(path='/tmp/p2.png')
    pg.locator('#ptStop').click();pg.wait_for_timeout(600);assert ev('S.screen')=='am' and pg.locator('.pt-row .done').count()==1 and ev('!!WS')
    # settings
    pg.locator('#ptOpen').click();pg.wait_for_timeout(500);pg.screenshot(path='/tmp/p3.png');pg.locator('#ptMinus').click();pg.locator('#ptMinus').click();assert pg.locator('[data-ptt]').count()==4;pg.fill('[data-ptt="0"]','08:15');pg.locator('[data-ptt="0"]').dispatch_event('change')
    pg.locator('#ptSave').click();pg.wait_for_timeout(400);D=ev('ptDay()');print(ev('ptCfg()'),D);assert D['n']==4 and D['m']==15 and sum(D['u'])==600000 and ev('ptCfg().ts[0]')=='08:15'
    # merge
    m=ev("amMerge({pd:{x:{n:2,m:9,u:[5,0],t:1}},pn:{ts:['1'],t:1}},{pd:{x:{n:2,m:9,u:[2,7],t:2}},pn:{ts:['2'],t:2}})");assert m['pd']['x']['u']==[5,7] and m['pn']['ts']==['2']
    # message from the service worker while the app is open on another page
    ev("go({screen:'home'})");pg.wait_for_timeout(300);ev("ptEnter('3')");pg.wait_for_timeout(500);assert ev('S.screen')=='am' and ev('PTA')[1]==2
    assert not E,E;print('OK');b.close()
