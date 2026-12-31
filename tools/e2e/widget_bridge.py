# Dec 30: the journey keeps its order (new, rev); the widget page has its own order over the same words; the widget's answers are graded by the normal rules, once
import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':393,'height':852});POST=[];ANS=[]
    def rt(r):
        u=r.request.url
        if '/api/widget' in u:
            if r.request.method=='POST':
                d=json.loads(r.request.post_data);POST.append(d)
                if 'off' in d:return r.fulfill(json={'ok':1})
                ANS[:]=[a for a in ANS if a['i'] not in d.get('ack',[])];return r.fulfill(json={'ok':1})
            return r.fulfill(json={'answers':ANS})
        if '/api/push' in u:return r.fulfill(json={'ok':1})
        return r.continue_() if 'localhost' in u else r.abort()
    cx.route('**/*',rt);pg=cx.new_page();pg.add_init_script('window.WGON=1');E=[];pg.on('pageerror',lambda e:E.append(str(e)));ev=pg.evaluate
    pg.goto('http://localhost:8765/');ev('amLoad()');pg.wait_for_timeout(2500)
    ev("""()=>{const cs=DW.filter(c=>c.l>=2&&c.l<=4&&!/\\s/.test(c.e)&&(AMD.sb||{})[c.id]).slice(0,40),now=Date.now();AMS.w={};
      cs.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],lr:5,pv:2,st:1+i%4,log:[[now-3*864e5-i,'mc',1,0,1]],t:1,used:[],due:now-1000+(i>=32?864e5:0),add:now-9e8}});
      AMS.jp={};AMS.ka={[dayKey()]:[[],now]};SYNC.state='ok';window.BOOTED=1;go({screen:'am'})}""");pg.wait_for_timeout(500)
    P=ev("AMS.jp[dayKey()].b.filter(x=>!x.bo).map(x=>[x.k,x.m])");print(P);assert P==[['new',32],['rev',28]]
    assert ev("wDueR('rev').length")==32 and ev("wgRevs().length")==24
    sync=lambda ms=7000:(ev("WGLAST='';SYNC.state='ok';wgSync(1);0"),pg.wait_for_timeout(ms))
    sync();its=POST[-1]['pub']['items'];assert len(its)>=20 and [POST[-1]['pub'][x] for x in ('typ','tn','rev')]==[8,0,0]
    pg.locator('.ds-tabs [data-tab=wgt]').click();pg.wait_for_timeout(700);T=pg.locator('.wg-r').all_text_contents();print(T);assert '24' in T[0] and '8' in T[3] and 'אחרי ההקלדה' in T[4] and 'אחרי המיון' in T[2]
    pg.screenshot(path='/tmp/wg1.png');assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
    # one question for both places: the site's round shows exactly the published sentence and options, in their order
    ev("wgRun(wgSteps()[0])");pg.wait_for_timeout(700);IT={x['i']:x for x in its};bad=0;m=ev("WS.list.length");assert m==24
    for j in range(m):
        ev("j=>{WS.i=j;WS.res=null;wSave();draw()}",j);pg.wait_for_timeout(60);r=ev("(()=>{const k=WS.list[WS.i];return [wgId(k,AMS.w[k]),[...app.querySelectorAll('[data-wmc] span')].map(x=>x.textContent),WS.shown&&(WS.shown.he||WS.shown.en),k]})()");x=IT.get(r[0])
        if not x:continue
        s=x['q'].replace('____','_____') if x['t']=='he' else x['en']
        if r[1]!=x['o'] or r[2]!=s:bad+=1;print('DIFF',x['t'],r[1],x['o'],r[2],s)
    assert not bad
    # after a reload of the questions the same ones are sent again; the server's version wins when it differs
    b0={i:x['o'] for i,x in IT.items()};sync();b1={x['i']:x['o'] for x in POST[-1]['pub']['items']};assert b0==b1
    # an answer in the site is sent at once
    ev("WS.i=0;WS.res=null;draw()");pg.wait_for_timeout(300);np=len(POST);oid=ev("wgId(WS.list[0],AMS.w[WS.list[0]])");kk=ev("WS.list[0]");svd=ev("JSON.stringify(AMS.w[WS.list[0]])");ev("app.querySelector('[data-wmc=\"'+AMS.w[WS.list[0]].e+'\"]').click()");pg.wait_for_timeout(1200)
    of=[x['off'] for x in POST[np:] if 'off' in x];assert of and of[0]['ids']==[oid] and len(of[0]['u'])==6,POST[np:]
    ev("a=>{AMS.w[a[0]]=JSON.parse(a[1]);AMS.wga={};WS=null;wSave();go({screen:'wgt'})}",[kk,svd]);pg.wait_for_timeout(300)
    ev("go({screen:'wgt'})");pg.wait_for_timeout(600);assert '✓' in pg.locator('#wgSt').text_content() or 'מעודכן' in pg.locator('#wgSt').text_content()
    # reviews
    t=ev('Date.now()')-3600e3;a0,a1=its[0],its[1]
    A=[{'i':a0['i'],'c':a0['a'],'t':t,'ms':12000,'q':a0},{'i':a1['i'],'c':(a1['a']+1)%4,'t':t+20000,'ms':9000,'q':a1}];ANS[:]=A;sync()
    st=lambda k:ev("k=>[AMS.w[k].st,AMS.w[k].log.length]",k);print(st(a0['k']),st(a1['k']));assert st(a0['k'])==[a0['s']+1,2] and st(a1['k'])==[a1['s'],2] and not ANS and ev("wgRevs().length")==22
    ANS[:]=A;sync(6000);assert st(a0['k'])[1]==2  # never twice
    left=[x for x in POST[-1]['pub']['items'] if x['d']<=POST[-1]['pub']['day']]
    ANS[:]=[{'i':x['i'],'c':x['a'],'t':t+60000+j,'ms':5000,'q':x} for j,x in enumerate(left)];sync(8000);print('left',ev("wgRevs().length"));assert ev("wgRevs().length")<=2 and not ev("AMS.jp[dayKey()].b.find(x=>x.k==='rev').done")
    # what was answered on the widget opens on the page, exactly as answered, one after the other
    ev("go({screen:'wgt'})");pg.wait_for_timeout(500);n=len(left)+2;assert str(n) in pg.locator('#wgSeen').text_content(),pg.locator('#wgSeen').text_content()
    pg.locator('#wgSeen').click();pg.wait_for_timeout(500);assert ev('[S.screen,S.jvi]')==['amjv',n-1] and pg.locator('[data-jvq]').count()==n and pg.locator('.am-histsnap .am-opt').count()==4
    pg.locator('[data-jvq="1"]').click();pg.wait_for_timeout(400);assert a1['e'] in pg.locator('.am-histsnap').text_content() and pg.locator('.am-histsnap .am-opt.wrong').count()==1;pg.screenshot(path='/tmp/wg3.png',full_page=True)
    pg.locator('#hPrev').click();pg.wait_for_timeout(300);assert ev('S.jvi')==0 and pg.locator('.am-histsnap .am-opt.wrong').count()==0;l0=st(a0['k']);pg.locator('#hBack').click();pg.wait_for_timeout(300);assert ev('S.screen')=='wgt' and st(a0['k'])==l0;pg.screenshot(path='/tmp/wg4.png')
    # reviews that have no ready question can be answered on the page's own button
    if ev("wgRevs().length"):
        ev("go({screen:'wgt'})");pg.wait_for_timeout(500);pg.locator('.wg-r').nth(0).click();pg.wait_for_timeout(700);assert ev("S.screen==='amwl'&&WS.wg&&WS.list.length")==ev("wgRevs().length");ev("wgRevs().forEach(w=>w.due=Date.now()+9e8);WS=null;wSave();go({screen:'wgt'})");pg.wait_for_timeout(300)
    ev("go({screen:'wgt'})");pg.wait_for_timeout(500);assert 'מיון' in pg.locator('.wg-t').text_content();pg.locator('#wgGo').click();pg.wait_for_timeout(700);assert ev('S.screen')=='amnw' and pg.locator('#jsGo').count()
    # new words: chosen on the widget, typed in the site
    ev("const x=wgNew()[0];jsSorted(x);jsSorted(x);0");n0=ev("wgNew()[0].ws.length");sync(10000);G=POST[-1]['pub']['L'];print(n0,'groups',len(G));assert len(G)>=2*(n0-2) and all(g['ty']==1 for g in G)
    g=[x for x in G if x['r']==1];q=lambda x,j,ok=1:dict(i=f"{x['g']}_{x['b']+j}",c=x['v'][j]['a'] if ok else (x['v'][j]['a']+1)%4,t=ev('Date.now()')-5e5+len(ANS)+j,ms=8000,q=dict(x['v'][j],r=x['r']))
    ANS[:]=[q(g[0],0,0)]+[q(x,0) for x in g[1:]];sync(5000);k0=g[0]['v'][0]['k'];k1=g[1]['v'][0]['k'];W=lambda k:ev("k=>[AMS.w[k].st,AMS.w[k].lr,AMS.w[k].wc]",k)
    print(W(k0),W(k1),ev("wgNew()[0].d"));assert W(k0)==[1,1,0] and W(k1)==[1,1,1] and ev("wgNew()[0].d")==len(g)
    G2=POST[-1]['pub']['L'];ANS[:]=[q(x,0) for x in G2 if x['r']==1]+[q(x,0) for x in G2 if x['r']==2];sync(5000);assert W(k0)==[1,1,2] and W(k1)==[1,1,2],(W(k0),W(k1));assert POST[-1]['pub']['typ']==n0+8 and POST[-1]['pub']['tn']==n0,POST[-1]['pub']['typ']
    ev("go({screen:'wgt'})");pg.wait_for_timeout(500);assert 'הקלדת' in pg.locator('.wg-t').text_content();pg.screenshot(path='/tmp/wg2.png')
    assert ev("wDueR('rev').length")>0 and ev("jnPend(wgNew()[0]).length")==n0
    pg.locator('#wgGo').click();pg.wait_for_timeout(600);pg.locator('#nwGo').click();pg.wait_for_timeout(800);assert ev('WS.round')==1 and pg.locator('#gsIn').is_visible()
    # typed rounds 1-2, then the word skips the two rounds it did on the widget; the day's count doesn't grow twice
    d0=ev("wgNew()[0].d");r=ev("""()=>{const k=WS.list[0],out=[];WS.i=0;WS.res={ok:true};WS.step='first';wAfter(AMS.w[k],true);AMS.w[k].lr=2;WS.step='tr';
      wRound(2,[k],WS,1);WS.res={ok:true};wAfter(AMS.w[k],true);return [AMS.w[k].lr,AMS.w[k].wc===undefined,isY(wCard(AMS.w[k]))]}""");print(r);assert r==[5,True,True] and ev("(AMS.jp[dayKey()].b.find(x=>x.k==='new')).d")==d0
    # typing goes on with the typed reviews; the last step holds only the new words learned today
    ev("()=>{const now=Date.now();wgNew()[0].ws.forEach(k=>{const w=AMS.w[k];w.lr=5;delete w.wc;w.st=1;w.due=now-1;w.log=(w.log||[]).concat([[now,'r2',1,0]])});WS=null;wSave();go({screen:'wgt'})}""");pg.wait_for_timeout(500)
    print(pg.locator('.wg-r').all_text_contents()[3:]);pg.locator('#wgGo').click();pg.wait_for_timeout(700);assert ev("[S.screen,WS.wg,WS.list.length,WS.list.every(k=>WPATH[AMS.w[k].st]==='en2he')]")==['amwl','typ',8,True];assert pg.locator('#wPrev').count();pg.locator('#wPrev').click();pg.wait_for_timeout(400);assert pg.locator('.am-histsnap .am-opt').count()==4;pg.locator('#hBack').click();pg.wait_for_timeout(300)
    ev("wgTyR().forEach(w=>w.due=Date.now()+9e8);WS=null;wSave();go({screen:'wgt'})");pg.wait_for_timeout(500);assert 'חזרות של המילים החדשות' in pg.locator('.wg-t').text_content();pg.locator('#wgGo').click();pg.wait_for_timeout(700);assert ev("[WS.wg,WS.list.length]")==['rest',n0];ev("WS=null;wSave();0")
    sync(4000);P=POST[-1]['pub'];assert P['rev']==n0 and P['typ']==0 and not [x for x in P['items'] if x['d']<=P['day']],(P['rev'],P['typ'])
    # the usual path without the widget: 2 -> 3 -> 4 -> 5
    assert ev("[lrNext({},2),lrNext({wc:1},2),lrNext({},3),lrNext({},4)]")==[3,4,4,5]
    # words and plans saved in the short-lived order (choosing first) get their place back
    F=ev("""()=>[[1,0],[1,1],[1,2],[2,0],[2,1],[2,2],[3,0],[3,2],[4,0]].map(([lr,tp])=>{const w={st:1,lr,tp,lv:2};lrFix(w);return [w.lr,w.wc??null]})""");print(F)
    assert F==[[1,0],[3,None],[2,0],[1,1],[4,None],[2,1],[1,2],[2,2],[2,2]]
    M=ev("""()=>{const k=dayKey(),B=(q,m,u,d,s)=>({id:k+'|'+q,k:q.replace(/\\d/,''),m,n:q==='new0'?12:0,d:0,done:d||0,skip:s||0,used:u||0});WS=null;AMS.jv={[k+'|reva']:{t:5,L:[{k:'x',t:5}]}};
      AMS.jp={[k]:{b:[B('reva',18,6e5,9),B('new0',18,1e5),B('typ',14,2e5),B('rev1',10,3e5)],t:1,c30:1,w30:1,w60:1,m1:1}};go({screen:'am'});return [AMS.jp[k].b.filter(x=>!x.bo).map(x=>[x.k,x.m,x.used]),AMS.jv[k+'|rev1'].L.length]}""");print(M);assert M==[[['new',32,3e5],['rev',28,9e5]],1]
    pg.goto('http://localhost:8765/?wg=1');pg.wait_for_timeout(3000);assert ev('S.screen') in('wgt','amnw','amwl')
    print('ERRORS',E);assert not E;print('OK');b.close()
