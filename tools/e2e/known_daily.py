# Dec 21 (her request): every day 10 dictionary-✓ words that appear most in the questions and are hardest join the reviews (review 1), once a day, synced
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{AMS.w={};AMS.js=dayKey();DW.forEach(c=>{KNOW[c.id]=['y',1]});
     wKnownDaily();const ks=AMS.ka[dayKey()][0];const ws=ks.map(k=>AMS.w[k]);
     /* Dec 23: from the KNOWN_TOP words that appear in the most different exam texts – the hardest */
     const sp=c=>wSpreadW({e:c.e,k:'c:'+c.id}),cs=ws.map(wCard),R=DW.filter(wKnHard).map(sp).sort((a,b)=>b-a);
     const cut=R[KNOWN_TOP-1],common=cs.every(c=>sp(c)>=cut),mn=Math.min(...cs.map(c=>c.l));
     const harder=DW.filter(c=>wKnHard(c)&&!cs.includes(c)&&sp(c)>cut&&c.l>mn).map(c=>c.e);
     const odd=[wSpread('numb')<wSpread('number'),wSpread('unit')<5];
     const n1=ks.length;wKnownDaily();const n2=Object.keys(AMS.w).length;
     const due=wDue().filter(w=>w.kn).length;
     const m=amMerge({ka:{[dayKey()]:[ks,5]}},{ka:{}});
     return {n1,n2,common,harder,odd,due,all:ws.every(w=>w.st===1&&w.lr===5&&w.kn),words:ws.map(w=>w.e),merged:!!m.ka[dayKey()]}})()""")
  print(r)
  assert r['n1']==10 and r['n2']==10 and r['common'] and not r['harder'] and all(r['odd']) and r['due']==10 and r['all'] and r['merged']
  # Dec 24: easy words never come (slow, adult), and those that joined before leave the reviews without a new date; a hard one stays
  r=pg.evaluate("""(()=>{AMS.w={};AMS.ka={};const g=e=>DW.find(c=>c.e===e),mk=(e,log)=>{const c=g(e),k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:log?3:1,lr:5,pv:2,kn:1,due:Date.now(),log:log?[[Date.now(),'hecl',1,0,1]]:[],used:[],add:1,t:7};return k};
    const a=mk('slow'),b=mk('adult',1),h=mk('replace');AMS.ka[dayKey()]=[[a,b,h],1];wKnownDaily();amFixW();const W=k=>AMS.w[k];
    return {a:[W(a).st>=WMAST,!!W(a).kn,W(a).t,isY(g('slow')),wKnewSort(W(a))],b:[W(b).st>=WMAST,wKnewSort(W(b)),wMastered(W(b)),wReplayOff(W(b))],h:[W(h).st,W(h).kn],due:wDue().map(w=>w.e),
     easy:wKnownPick(9999).filter(c=>['slow','adult','famous','painting','king'].includes(c.e)).length,n:wKnownPick(9999).length,all:DW.filter(wKnHard).length}})()""")
  print(r);assert r['a']==[True,False,7,True,True] and r['b']==[True,True,False,None] and r['h']==[1,1] and r['due']==['replace'] and r['easy']==0
  # Dec 24: nothing new joins while a known word is unfinished; the day after all are finished the next 10 come
  r=pg.evaluate("""(()=>{AMS.w={};AMS.ka={};const D=dayKey();wKnownDaily();const n1=Object.keys(AMS.w).length,W=Object.values(AMS.w);
    delete AMS.ka[D];W.slice(1).forEach(w=>{w.st=WMAST});wKnownDaily();const n2=Object.keys(AMS.w).length;W[0].st=WMAST;wKnownDaily();const n3=Object.keys(AMS.w).length;
    delete AMS.ka[D];wKnownDaily();return [n1,n2,n3,Object.keys(AMS.w).length]})()""")
  print(r);assert r==[10,10,10,20]
  assert not e,e;print('OK');b.close()
