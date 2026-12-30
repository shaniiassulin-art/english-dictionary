# Dec 9 (her question "why can't Gemini make a Hebrew sentence in learning?"): when it fails, the fallback note says why; a failure while
# preparing ahead (word not on screen) doesn't lock the word – on screen it tries once more
import json
from playwright.sync_api import sync_playwright
M=['bad']
def gem(r):
  d=r.request.post_data or ''
  if M[0]=='bad':j={"items":[{"en":"The weather is nice today.","he":"מזג האוויר [[נעים]] היום."}]}  # word missing -> rejected
  elif M[0]=='quota':return r.fulfill(status=429,content_type='application/json',body=json.dumps({"error":{"message":"Quota exceeded for metric: generate_content_free_tier_requests, limit: 20 PerDay"}}))
  else:j={"items":[{"en":"We will grow tomatoes in the garden.","he":"אנחנו [[נגדל]] עגבניות בגינה.","w_he":"נגדל"}],"results":[{"ok":True}]*3,"ok":True}
  r.fulfill(status=200,content_type='application/json',body=json.dumps({"candidates":[{"content":{"parts":[{"text":json.dumps(j,ensure_ascii=False)}]}}]}))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.DSOFF=1;window.BGGAP=0');e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',gem)
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  def run():
    pg.evaluate("""()=>{const c=DW.find(c=>c.e==='grow');AMS.w={};const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:1,lr:1,lv:2,log:[],t:1,used:[],trs:[{en:c.s,ok:1,t:1}]};
      WS=null;go({screen:'amw'});wRound(1,[k],{from:'amw'})}""");pg.wait_for_timeout(9000)
    return pg.inner_text('#app'),pg.evaluate("(document.querySelector('[data-task]')||{}).dataset?.task||''")
  t,task=run();print(task,'|',t[t.find('כאן אמור'):][:200]);assert task=='mc' and 'הסיבה' in t and 'המילה לא במשפט' in t
  # background failure doesn't lock: mark as failed in prep, then on screen it works
  M[0]='good';pg.evaluate("(()=>{const k=Object.keys(AMS.w)[0];Object.keys(HEERR).forEach(x=>delete HEERR[x]);HEERR[k]=1;HEBG[k]=1})()")
  pg.evaluate("""()=>{const k=Object.keys(AMS.w)[0];WS=null;go({screen:'amw'});wRound(1,[k],{from:'amw'})}""");pg.wait_for_timeout(6000)
  task=pg.evaluate("(document.querySelector('[data-task]')||{}).dataset?.task||''");print('after bg fail:',task);assert task=='hecl'
  assert not e,e;print('OK')
