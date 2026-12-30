# Dec 30: the choosing reviews come first also when the day's review was already started in the old order, and come back when they were skipped and became due
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852});E=[]
    cx.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
    pg=cx.new_page();pg.on('pageerror',lambda e:E.append(str(e)));ev=pg.evaluate
    pg.goto('http://localhost:8765/');ev('amLoad()');pg.wait_for_timeout(2500)
    SET="""([used,open,due])=>{const now=Date.now(),k=dayKey();AMS.w={};DW.filter(c=>c.l===3&&!/\\s/.test(c.e)).slice(0,12).forEach((c,i)=>{const q='c:'+c.id;AMS.w[q]={k:q,e:c.e,h:c.h[0],lr:5,pv:2,lv:2,st:1+i%4,log:[[now-3*864e5,'mc',1,0,1]],t:1,used:[],due:now+(due?-1000:3*864e5),add:now-9e8}});
      const B=(q,m,n)=>({id:k+'|'+q,k:q.slice(0,3),m,n,d:0,done:0,used:0});AMS.js=k;AMS.jp={[k]:{b:[B('new0',32,12),B('rev1',28)],t:now-1e6,c30:1,w30:1,w60:1,m1:1}};const rv=AMS.jp[k].b[1];rv.used=used;rv.go=used?1:0;
      WS=open?{mode:'rev',step:'recall',jr:rv.id,i:2,list:Object.keys(AMS.w),t0:now,re:[],opts:{},res:null}:null;S.jday=null;go({screen:'am'});return P=AMS.jp[k].b.filter(x=>!x.bo).map(x=>[x.k,!!x.done,x.used])}"""
    for u,o in ((0,0),(6e5,0),(6e5,1)):
        r=ev(SET,[u,o,1]);print(u,o,r);assert r[0][0]=='reva' and not r[0][1] and [x[0] for x in r]==['reva','new','typ','rev'] and r[3][2]==u;pg.wait_for_timeout(300)
        pg.locator('#jrGo').click();pg.wait_for_timeout(500);assert ev("WS.jr").endswith('reva') and ev("WS.list.length")==9
    r=ev(SET,[0,0,0]);assert r[0][1];r=ev("()=>{Object.values(AMS.w).slice(0,2).forEach(w=>w.due=1);go({screen:'am'});return AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,!!x.done])}");print(r);assert r[0]==['reva',False]
    print('ERRORS',E);assert not E;print('OK');b.close()
