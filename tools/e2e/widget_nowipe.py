# Dec 30: leaving the site before the account was read must not replace the widget's questions; after a full sync leaving still sends them
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852});POST=[]
    def rt(r):
        u=r.request.url
        if '/api/widget' in u:
            if r.request.method=='POST':POST.append(json.loads(r.request.post_data));return r.fulfill(json={'ok':1})
            return r.fulfill(json={'answers':[]})
        if '/api/push' in u:return r.fulfill(json={'ok':1})
        return r.continue_() if 'localhost' in u else r.abort()
    cx.route('**/*',rt);pg=cx.new_page();pg.add_init_script('window.WGON=1');pg.goto('http://localhost:8765/?wg=1');pg.wait_for_timeout(5000)
    print('state',pg.evaluate("[SYNC.state,!!window.BOOTED,!!AMD,S.screen]"))
    pg.evaluate("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(2500)
    assert not POST,POST
    pg.evaluate("Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});SYNC.state='ok';wgSync(1);0");pg.wait_for_timeout(2500);assert len(POST)==1 and 'pub' in POST[0] and pg.evaluate('WGOK')
    pg.evaluate("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(1500);assert len(POST)>=2 and not pg.evaluate('WGOK');print('OK')
    0 and print([{k:(len(v) if isinstance(v,list) else v) for k,v in x.get('pub',x.get('off')).items()} for x in POST])
