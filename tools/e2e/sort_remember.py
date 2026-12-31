# Dec 17 (her report: 12 words sorted yesterday, learning not started – today she was asked to sort them again): sorting is remembered per word;
# the next day's new-words step takes the waiting sorted words first and doesn't ask to sort them
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{AMS.w={};AMS.jp={};const Y='2026-12-16',T=dayKey();const cs=DW.filter(c=>c.l===3&&!isY(c)).slice(0,4);
    const ks=cs.map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,t:1};return k});
    AMS.jp[Y]={b:[{id:Y+'|new0',k:'new',m:32,n:4,d:0,done:0,used:0,ws:ks.slice(),sorted:Date.now()-864e5,srt:ks.slice()}],t:1};
    /* case 1: a new step today, batch not chosen yet */
    const x={id:T+'|new0',k:'new',m:32,n:4,d:0,done:0,used:0};AMS.jp[T]={b:[x],t:1};const ws=jnBatch(x).slice();
    const r1=[ks.every(k=>ws.includes(k)),jsNeed(x),jsToSort(x).length];
    /* case 2: today's batch already chosen with other words before this fix */
    const other=DW.filter(c=>c.l===4&&!isY(c)).slice(0,4).map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,t:1};return k});
    x.done=1;const x2={id:T+'|new1',k:'new',m:32,n:4,d:0,done:0,used:0,ws:other.slice()};const ws2=jnBatch(x2).slice();
    return [r1,ks.every(k=>ws2.includes(k)),jsNeed(x2)]})()""")
  print(r);assert r==[[True,False,0],True,False]
  assert not e,e;print('OK')
