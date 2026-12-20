# Dec 20 (her request – "shorten making sentences"): sentences come from the bank written ahead (AMD.sb) at once, no Gemini request
from playwright.sync_api import sync_playwright
N={'g':0}
def gem(r):
  d=r.request.post_data or ''
  if ('Write' in d or 'translate the sentence' in d or 'strict native-English editor' in d) and 'may not know these words' not in d:N['g']+=1;print('GEM',d[:120])
  r.abort()
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const out={};const mk=(id,st)=>{const c=DW.find(x=>x.id===id),k='c:'+id;AMS.w[k]={k,e:c.e,h:c.h[0],st,lr:5,pv:2,due:0,log:[],t:1,used:[],trs:[]};return AMS.w[k]};
    AMS.w={};const w=mk('condition#0',2);WS={mode:'rev',step:'recall',list:[w.k],all:[w.k],i:0,t0:Date.now()};
    const s=wRevSent(w);out.rev2=s&&[s.src,s.en,s.he];
    const w4=mk('numb',4);WS.list=[w4.k];const s4=wRevSent(w4);out.rev4=s4&&[s4.src,s4.en];
    const wt=mk('gamble',0);wt.lr=1;wt.trs=[{en:wCard(wt).s}];WS={mode:'new',perWord:1,round:1,step:'tr',list:[wt.k],all:[wt.k],i:0,t0:Date.now()};const t=trSent(wt);out.tr=t&&[t.src,t.en];
    const wh=mk('increase',1);wh.used=[wCard(wh).s];const h=wHeRev(wh);out.he=h&&[h.src,h.he,h.en];
    out.trhtml=wTrHtml(s.en,null,'',w).includes(s.he);return out})()""")
  print(r,'gemini requests:',N['g'])
  assert r['rev2'] and r['rev2'][0]=='bank' and r['rev2'][2]
  assert r['rev4'] and r['rev4'][0] in ('bank','dict') or (r['rev4'] and r['rev4'][0] not in ('ai',))
  assert r['tr'] and r['tr'][0]=='bank'
  assert r['he'] and r['he'][0]=='bank' and '_____' in r['he'][1]
  assert r['trhtml']
  assert N['g']==0,N
  assert not e,e;print('OK')
