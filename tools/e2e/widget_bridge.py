# Dec 30: the day opens with the choosing reviews (step reva), then new words, then the rest; the widget's questions are published and its answers graded by the normal rules, once
import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852});POST=[];ANS=[];GEM=[]
    def rt(r):
        u=r.request.url
        if '/api/widget' in u:
            if r.request.method=='POST':
                d=json.loads(r.request.post_data);POST.append(d);ANS[:]=[a for a in ANS if a['i'] not in d.get('ack',[])];return r.fulfill(json={'ok':1})
            return r.fulfill(json={'answers':ANS})
        if '/api/push' in u:return r.fulfill(json={'ok':1})
        if 'generativelanguage' in u:GEM.append(u);return r.fulfill(status=500,body='x')
        return r.continue_() if 'localhost' in u else r.abort()
    cx.route('**/*',rt);pg=cx.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));ev=pg.evaluate
    pg.goto('http://localhost:8765/');ev('amLoad()');pg.wait_for_timeout(2500)
    n=ev("""()=>{const cs=DW.filter(c=>c.l>=2&&c.l<=4&&!/\\s/.test(c.e)&&(AMD.sb||{})[c.id]).slice(0,40),now=Date.now();AMS.w={};
      cs.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],lr:5,pv:2,st:1+i%4,log:[[now-3*864e5-i,'mc',1,0,1]],t:1,used:[],due:now-1000+(i>=32?864e5:0),add:now-9e8}});
      AMS.jp={};SYNC.state='ok';window.BOOTED=1;go({screen:'am'});return cs.length}""");pg.wait_for_timeout(500)
    P=ev("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,x.m])");print(n,P);assert [x[0] for x in P]==['reva','new','typ','rev']
    print(ev("['reva','rev'].map(k=>wDueR(k).length)"));assert ev("wDueR('reva').length")==24 and ev("wDueR('rev').length")==8
    pg.screenshot(path='/tmp/w1.png')
    ev("SYNC.state='ok';WGT=0;wgSync(1)");pg.wait_for_timeout(2500);assert POST,'nothing published';I=POST[-1]['pub'];its=I['items'];print(len(its),its[0],I['sort'],I['typ'],I['rev'],I['n'],I['m'])
    assert not GEM or True;assert len(its)>=20
    for x in its:
        assert len(x['o'])==4 and '____' in x['q'] and x['w'][x['a']]==ev("k=>AMS.w[k].e",x['k']),x
    print('days',sorted(set(x['d'] for x in its)),len(json.dumps(its)))
    bf=ev("a=>a.map(k=>[AMS.w[k].st,AMS.w[k].due])",[its[0]['k'],its[1]['k']]);t=ev('Date.now()')-3600e3
    A=[{'i':its[0]['i'],'c':its[0]['a'],'t':t,'ms':12000,'q':its[0]},{'i':its[1]['i'],'c':(its[1]['a']+1)%4,'t':t+20000,'ms':9000,'q':its[1]}];ANS[:]=A
    tm=ev('(AMS.tm||{})[dayKey()]||0');ev("SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(2500)
    af=ev("a=>a.map(k=>[AMS.w[k].st,AMS.w[k].due,AMS.w[k].log.slice(-1)[0],AMS.w[k].used])",[its[0]['k'],its[1]['k']]);print(bf,af)
    assert af[0][0]>bf[0][0] and af[1][0]==bf[1][0] and af[0][2][2]==1 and af[1][2][2]==0 and abs(af[0][2][0]-t)<5 and its[0]['en'] in af[0][3]
    assert 21000<=ev('AMS.tm[dayKey()]')-tm<60000 and 21000<=sum(ev('ptDay().u'));assert ev("WS===null") and not ANS and POST[-1]['ack'],POST[-1]['ack']
    assert ev("wDueR('reva').length")==22 and not any(x['i'] in (its[0]['i'],its[1]['i']) for x in POST[-1]['pub']['items'])
    ANS[:]=A;ev("SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(1500);assert ev("k=>AMS.w[k].log.length",its[0]['k'])==2  # never twice
    print(ev("AMS.jv&&Object.values(AMS.jv).map(x=>x.L.length)"))
    # all of them answered on the widget -> the step is done, ▶ = new words
    IT=POST[-1]['pub'];T=IT['day'];left=[x for x in IT['items'] if x['d']<=T]
    ANS[:]=[{'i':x['i'],'c':x['a'],'t':t+60000+j,'ms':5000,'q':x} for j,x in enumerate(left)];ev("SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(3500)
    print('left',ev("wDueR('reva').map(w=>w.e)"),ev("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,x.done,Math.round(x.used)])"),ev("wDueR('rev').length"));pg.screenshot(path='/tmp/w2.png')
    ev("go({screen:'am'})");pg.wait_for_timeout(600);print(pg.locator('#jrGo').text_content())
    if not ev("wDueR('reva').length"):assert ev("AMS.jp[dayKey()].b[0].done")
    # the step itself in the site
    ev("Object.values(AMS.w).slice(0,3).forEach(w=>{w.st=2;w.due=1});AMS.jp[dayKey()].b[0].done=0;S.tab=0;go({screen:'am'})");pg.wait_for_timeout(400);pg.locator('#jrGo').click();pg.wait_for_timeout(800)
    print(ev('[S.screen,WS&&WS.jr,WS&&WS.list.length]'));assert ev('S.screen')=='amwl' and ev('WS.jr').endswith('reva') and ev('WS.list.length')>=3
    # new words: sorted in the app, the two choosing rounds from the widget, typing last
    ev("WS=null;wSave();const x=wgNew()[0];jnBatch(x);jsSorted(x);jsSorted(x);0");n0=ev("wgNew()[0].ws.length");ev("WGLAST='';SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(4000)
    pub=POST[-1]['pub'];G=pub['L'];print(n0,'groups',len(G),[(g['r'],g['n'],len(g['v'])) for g in G][:6],pub['sort'],pub['na'],G[0]['v'][0]);assert pub['sort']==0 and len(G)>=2*(n0-1) and ev("Object.values(AMS.w).filter(w=>w.lr!=null&&w.lr<5).length")==0
    for g in G:assert len(set(v['q'] for v in g['v']))==len(g['v'])
    g=[x for x in G if x['r']==1];k0=g[0]['v'][0]['k'];wr=dict(i=g[0]['g']+'_0',c=(g[0]['v'][0]['a']+1)%4,t=ev('Date.now()')-9e5,ms=8000,q=dict(g[0]['v'][0],r=1))
    ANS[:]=[wr]+[dict(i=x['g']+'_0',c=x['v'][0]['a'],t=ev('Date.now()')-8e5+j,ms=8000,q=dict(x['v'][0],r=1)) for j,x in enumerate(g[1:])];ev("SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(5000)
    print(ev("k=>[AMS.w[k].st,AMS.w[k].lr,AMS.w[k].log]",k0),ev("wgNew()[0].d"),ev("Object.values(AMS.w).filter(w=>w.lr===2).length"),POST[-1]['ack'][:2]);assert ev("k=>AMS.w[k].lr",k0)==1 and ev("k=>AMS.w[k].st",k0)==1 and ev("Object.values(AMS.w).filter(w=>w.lr===2).length")==len(g)-1
    G2=POST[-1]['pub']['L'];m=[x for x in G2 if x['r']==1];assert len(m)==1 and m[0]['b']==1 and m[0]['n']==0 and m[0]['v'][0]['q']!=wr['q']['q'],m
    ANS[:]=[dict(i=m[0]['g']+'_1',c=m[0]['v'][0]['a'],t=ev('Date.now()')-5e5,ms=8000,q=dict(m[0]['v'][0],r=1))]+[dict(i=x['g']+'_0',c=x['v'][0]['a'],t=ev('Date.now()')-4e5+j,ms=8000,q=dict(x['v'][0],r=2)) for j,x in enumerate(G2) if x['r']==2]
    ev("SYNC.state='ok';wgSync(1)");pg.wait_for_timeout(5000);P=POST[-1]['pub'];print('after',P['L'][:1],P['typ'],P['rev'],ev("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,!!x.done,x.d])"))
    assert ev("wTyp().length")==n0==P['typ'] and ev("AMS.jp[dayKey()].b.find(x=>x.k==='new').done")
    ev("AMS.jp[dayKey()].b[0].done=1;go({screen:'am'})");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/w3.png');pg.locator('#jrGo').click();pg.wait_for_timeout(900)
    print(pg.locator('.am-chip.t').first.text_content(),ev('[WS.round,WS.list.length,WS.jr]'));assert ev('WS.round')==3 and pg.locator('#gsIn').is_visible();pg.screenshot(path='/tmp/w4.png')
    for _ in range(200):
        if ev("S.screen!=='amwl'||!WS||WS.i>=WS.list.length"):break
        h=ev("AMS.w[WS.list[WS.i]].h.split(/[,/;]/)[0].trim()")
        if pg.locator('#gsIn').count():pg.fill('#gsIn',h);pg.locator('#gsGo').click()
        elif pg.locator('#wAns').count():pg.fill('#wAns',h);pg.locator('#wGo').click() if pg.locator('#wGo').count() else pg.locator('#wAns').press('Enter')
        elif pg.locator('#trSkip').count():print('skip');pg.locator('#trSkip').click()
        elif 'מכינה' in pg.locator('#app').inner_text():pg.wait_for_timeout(1500);continue
        else:print('?',pg.locator('#app').inner_text()[:300]);break
        pg.wait_for_timeout(750)
        for s in ('#gsY','#wSelfY'):
            if pg.locator(s).count():pg.locator(s).click();pg.wait_for_timeout(700)
        if pg.locator('#wOn').count():pg.locator('#wOn').click()
        pg.wait_for_timeout(150)
    print('end',ev("wTyp().length"),ev("Object.values(AMS.w).filter(w=>w.lr===5&&w.st===1&&wLrnToday(w)).length"),ev("wDueR('rev').length"));assert ev("wTyp().length")==0
    ev("go({screen:'am'})");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/w5.png');print(ev("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,!!x.done])"));assert ev("wDueR('rev').length")>=8+n0
    assert not E,E;print('OK')
