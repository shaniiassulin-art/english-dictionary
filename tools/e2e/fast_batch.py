# Dec 7 ("find another way" – still slow): a round's sentences are written in one batch request (+ one check, + one option check) instead of
# two requests per word; the "how to solve" explanation is streamed (SSE) and shown while it is written; a question's word hints are made ahead
from playwright.sync_api import sync_playwright
import json,re
N={'batch':0,'single':0,'verall':0,'optall':0,'stream':0,'xh':0}
def body(j):return json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]})
S1={"translation":"תרגום-זורם","book_wrong":"","understand":["הבנה"],"steps":["צעד-זורם"],"options":[{"he":"א","why":"ס"},{"he":"ב","why":"ס"},{"he":"ג","why":"ס"},{"he":"ד","why":"ס"}],"answer":"למה","rule":"כלל"}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1');errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  def gem(r):
    d=r.request.post_data or '';q=json.loads(d)['contents'][0]['parts'][0]['text'] if d else ''
    if 'separate tasks below' in q:
      N['batch']+=1;ws=re.findall(r'=== TASK \d+ ===\n.*?word "([^"]+)"',q,re.S)
      j={"tasks":[{"items":[{"en":f"Every morning I {w} with my small brother at home.","he":"כל בוקר","w_he":""}]} for w in ws]}
    elif 'Learners will practise English words' in q:N['verall']+=1;j={"results":[{"ok":True}]*q.count('English «')}
    elif 'Vocabulary questions for a Hebrew-speaking student' in q:N['optall']+=1;j={"results":[{"also_fit":[]}]*len(re.findall(r'^\d+\. ',q,re.M))}
    elif 'Check each candidate' in q:j={"results":[{"ok":True}]*3}
    elif 'THREE different candidates' in q:
      N['single']+=1;w=re.search(r'word "([^"]+)"',q).group(1);print('single',w);j={"items":[{"en":f"Every evening I {w} with my old friend at the park.","he":"","w_he":""}]}
    elif 'also_fit' in q or 'You do NOT know' in q:j={"also_fit":[],"fit":[]}
    elif 'just answered this' in q:
      N['stream']+=1;t=json.dumps(S1,ensure_ascii=False);parts=[t[:40],t[40:120],t[120:]]
      sse=''.join('data: '+json.dumps({"candidates":[{"content":{"parts":[{"text":x}]}}]},ensure_ascii=False)+'\r\n\r\n' for x in parts)
      assert 'streamGenerateContent' in r.request.url
      return r.fulfill(status=200,content_type='text/event-stream',body=sse)
    elif 'may not know these words' in q:N['xh']+=1;j={"words":[{"en":w,"hints":["רמז-מראש"],"meaning":"פ"} for w in re.findall(r'(\w+) \((?:sentence|options)\)',q)]}
    else:j={}
    r.fulfill(status=200,content_type='application/json',body=body(j))
  pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad();window.BGGAP=0");pg.wait_for_timeout(2500)
  # partial JSON parsing
  pj=pg.evaluate("""[jsonPart('{"translation":"שלו'),jsonPart('{"a":"x","understand":["a","b'),jsonPart('{"a":"x","ke'),jsonPart('{"a":[1,2')]""");print(pj)
  assert pj[0]=={'translation':'שלו'} and pj[1]['understand']==['a','b'] and pj[2]=={'a':'x'} and pj[3]=={'a':[1,2]}
  n=pg.evaluate("""(()=>{AMS.w={};SPOOLX=[];const C=DW.filter(c=>c.l===3&&!/\\s/.test(c.e)).slice(0,8);C.forEach((c,i)=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:2,lr:5,due:Date.now()-1000,log:[],t:Date.now()-i,used:[c.s]}});
    WS=null;go({screen:'amw'});wStart('rev');return WS.list.length})()""")
  pg.wait_for_timeout(6000)
  r=pg.evaluate("WS.list.map(k=>!!(AMS.w[k].rv&&AMS.w[k].rv.en))");print(n,r,N,pg.evaluate('WS.list.map(k=>AMS.w[k].e)'))
  assert all(r),'every word ready'
  assert N['single']<=2 and N['batch']==2 and N['verall']==2,('one batch per 5 words, one check each',N)
  assert N['optall']>=1,N
  ok=pg.evaluate("WS.list.slice(1).filter(k=>{const w=AMS.w[k];return optOk(w,blankOut(w.rv.en,w.e))}).length");print('opt ok',ok);assert ok>=6
  # question: word hints ahead + streamed explanation
  pg.evaluate("if(AMD.xp)delete AMD.xp['csc5-1'];XPLQ=[];delete AMAI['xh1|csc5-1'];delete AMAI['s1|csc5-1']");pg.wait_for_timeout(800);N['xh']=0;N['stream']=0
  pg.evaluate("WARMT=Date.now();go({screen:'am'});amStart(['csc5-1'],'t','learn','am','sc')");pg.wait_for_timeout(2500)
  assert N['xh']==1,N
  w=pg.evaluate("amWordsCand(AMD.q['csc5-1'])[0]");print('word',w)
  pg.evaluate(f"amPop('{w}','','q')");pg.wait_for_timeout(400);pg.click('#popUnk');pg.wait_for_timeout(500)
  pg.evaluate("document.querySelectorAll('.am-pop,.am-popw').forEach(e=>e.remove())")
  a=pg.evaluate("AMD.q['csc5-1'].a");pg.locator('.ax-rad').nth(a-1).click(force=True);pg.wait_for_timeout(200)
  if pg.locator('#amChk').count():pg.click('#amChk')
  pg.wait_for_timeout(800)
  u=pg.locator('.am-unkbox').inner_text();print(u);assert 'רמז-מראש' in u
  for _ in range(4):
    if pg.locator('#amMeth').count():break
    pg.click('#amNext');pg.wait_for_timeout(600)
  m=pg.locator('#amMeth').inner_text();print(m[:200]);assert 'תרגום-זורם' in m and 'צעד-זורם' in m and N['stream']==1
  assert not errs,errs;print('OK');b.close()
