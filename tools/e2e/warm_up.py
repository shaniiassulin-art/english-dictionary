# Dec 7 (her request again – still slow): opening the hub prepares in the background today's review sentences (one batch),
# and the explanation + word hints of every question of today's question steps – before she opens any of them
from playwright.sync_api import sync_playwright
import json,re
N={'batch':0,'stream':0,'xh':0}
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
S1={"translation":"ת","book_wrong":"","understand":["ה"],"steps":["צ"],"options":[{"he":"א","why":"ס"}]*4,"answer":"ל","rule":"כ"}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or '';q=json.loads(d)['contents'][0]['parts'][0]['text'] if d else ''
    if 'separate tasks below' in q:
      N['batch']+=1;ws=re.findall(r'=== TASK \d+ ===\n.*?word "([^"]+)"',q,re.S)
      j={"tasks":[{"items":[{"en":f"Every morning I {w} with my small brother at home.","he":"כל בוקר","w_he":""}]} for w in ws]}
    elif 'Learners will practise English words' in q:j={"results":[{"ok":True}]*q.count('English «')}
    elif 'Check each candidate' in q:j={"results":[{"ok":True}]*3}
    elif 'THREE different candidates' in q:w=re.search(r'word "([^"]+)"',q).group(1);j={"items":[{"en":f"Every evening I {w} with my old friend at the park.","he":"","w_he":""}]}
    elif 'just answered this' in q:
      N['stream']+=1;t=json.dumps(S1,ensure_ascii=False)
      return r.fulfill(status=200,content_type='text/event-stream',body='data: '+json.dumps({"candidates":[{"content":{"parts":[{"text":t}]}}]},ensure_ascii=False)+'\r\n\r\n')
    elif 'may not know these words' in q:N['xh']+=1;j={"words":[]}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad();window.BGGAP=0");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{AMS.w={};SPOOLX=[];const C=DW.filter(c=>c.l===3&&!/\\s/.test(c.e)).slice(0,7);C.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,due:Date.now()-1000,log:[],t:Date.now()-i,used:[c.s]}});
    WS=null;AQ=null;const T=dayKey();AMS.js=T;delete (AMS.jp||{})[T];amSave();WARMT=0;go({screen:'am'})})()""")
  pg.wait_for_timeout(9000)
  r=pg.evaluate("Object.values(AMS.w).map(w=>!!(w.rv&&w.rv.en))");print(r,N)
  assert all(r) and N['batch']==2,'every due review sentence made in a batch, without opening the review'
  qs=pg.evaluate("""(()=>{const P=AMS.jp[dayKey()];return P.b.filter(x=>x.k==='q').map(x=>isNT(x.qt)?amNxIds(x.n,x.qt):amDayIds(x.n,x.qt)).flat()})()""")
  ready=pg.evaluate(f"{json.dumps(qs)}.filter(id=>amSolveParts(id)).length");print(len(qs),ready,N)
  assert ready>=min(len(qs),8),'explanations of today\'s questions made ahead'
  # the predicted set is the one the step really gets
  pg.evaluate("(()=>{const x=AMS.jp[dayKey()].b.find(x=>x.k==='q'&&!isNT(x.qt));window._x=x.id;window._pred=amDayIds(x.n,x.qt);jrRun(x)})()");pg.wait_for_timeout(800)
  same=pg.evaluate("JSON.stringify(AQ.ids)===JSON.stringify(_pred)");print('same set',same);assert same
  assert not errs,errs;print('OK');b.close()
