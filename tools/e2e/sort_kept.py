# Dec 31 (her report: sorted yesterday, asked to sort again): a sorting survives a newer plan from another device / browser, a sorting stopped in the middle, and an older loss (✗ marks made after the word entered the batch)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const T=dayKey(),now=Date.now(),C=j=>JSON.parse(JSON.stringify(j));AMS.w={};AMS.jp={};AMS.so={};KNOW={};
    const cs=DW.filter(c=>c.l===3).slice(0,12),ks=cs.map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,t:1,add:now-9e7};return k});
    const x={id:T+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0,ws:ks.slice()};AMS.jp[T]={b:[x],t:now-5000};
    S.jb=x.id;jsStart(x);const out=[Q.list.length];
    for(let i=0;i<5;i++){Q.checked=true;qMark('n')}                      /* 5 marked, then she leaves */
    out.push(jsToSort(x).length);const mid=C(AMS),kn=C(KNOW);
    while(Q&&/^JS/.test(Q.key)&&S.screen==='quiz'){Q.checked=true;qMark('n')}
    out.push(jsNeed(jrBlock(T+'|new0')));const mine=C(AMS);
    /* another browser with an empty plan that is newer */
    const o={t:now+9e5,w:{},jp:{[T]:{t:now+9e5,b:[{id:T+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0,ws:DW.filter(c=>c.l===5).slice(0,12).map(c=>'c:'+c.id)}]}}};
    for(const [a,z] of [[mine,o],[o,mine]]){AMS=amMerge(C(a),C(z));const y=AMS.jp[T].b[0];out.push(ks.every(k=>jnBatch(y).includes(k))&&!jsNeed(y))}
    /* stopped in the middle on one device: only the rest is left on the merged one */
    {const k1=KNOW;KNOW=kn;AMS=amMerge(C(mid),C({t:1,w:{},jp:{}}));out.push(jsToSort(AMS.jp[T].b[0]).length);KNOW=k1}
    /* lost before this fix: no list, no marks of the sorting – only the ✗ in the dictionary */
    AMS=C(mine);delete AMS.so;Object.values(AMS.w).forEach(w=>delete w.srt);AMS.jp={};const n={id:T+'|new0',k:'new',m:32,n:12,d:0,done:0,used:0};AMS.jp[T]={b:[n],t:1};
    out.push(ks.every(k=>jnBatch(n).includes(k))&&!jsNeed(n));return out})()""")
  print(r);assert r==[12,7,False,True,True,7,True],r;assert not e,e;print('OK')
