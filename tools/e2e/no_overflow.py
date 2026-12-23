# Dec 23 (site check): no screen is wider than the phone ("המילים שלי" was: its rows were laid out in 3 columns, so the page looked empty), word rows are visible, no page errors
from playwright.sync_api import sync_playwright
SEED="""(()=>{AMS.js=kAdd(dayKey(),-10);AMS.w={};DW.filter(c=>c.l>=5).slice(0,60).forEach((c,i)=>{const st=i%6;AMS.w['c:'+c.id]={k:'c:'+c.id,e:c.e,h:c.h[0],pv:2,used:[],t:1,due:Date.now()-1000+(i%3)*DAY,add:Date.now()-9e8,st,lr:st?(i%11==0?2:5):1,log:st?[[Date.now()-8e8,'tr',1]]:[]}})})()"""
with sync_playwright() as p:
  b=p.chromium.launch();bad=[];e=[]
  for W in (360,393):
    pg=b.new_context(viewport={'width':W,'height':800},has_touch=True,is_mobile=True).new_page();pg.on('pageerror',lambda x:e.append(str(x)))
    pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
    pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500);pg.evaluate(SEED)
    def ck(n,js):
      pg.evaluate(js);pg.wait_for_timeout(450);sw=pg.evaluate("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)")
      if sw>W+1:bad.append((W,n,sw))
    for n in ['start','home','am','amp','amqh','amgap','amwp','ampath','sent','tr','amrp','amw','amls']:ck(n,f"()=>{{go({{screen:'{n}'}})}}")
    ck('level',"()=>{go({screen:'level',level:3})}");ck('group',"()=>{go({screen:'group',level:3,group:0})}")
    for f in ['due','rev','learn','hard','mast','knew','wait']:
      ck('amwm/'+f,f"()=>{{S.wf='{f}';go({{screen:'amwm'}})}}")
      r=pg.evaluate("()=>{const L=[...document.querySelectorAll('ul.am-wl>li')].map(x=>x.getBoundingClientRect());const t=document.querySelector('.am-tabs [aria-pressed=true]').getBoundingClientRect();return [L.length,L.every(x=>x.left>=0&&x.right<=innerWidth),t.left>=0&&t.right<=innerWidth]}")
      if not r[1] or not r[2]:bad.append((W,f,r))
  print(bad,e);assert not bad and not e;print('OK');b.close()
