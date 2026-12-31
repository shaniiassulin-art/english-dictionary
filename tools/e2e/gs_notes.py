# Dec 31 (her screenshot: a right answer in round 1 without Gemini's feedback): graded at once, the notes come in the background; a whole-sentence answer gets notes on the whole translation; moving on doesn't lose them; failure -> reason + retry; exact wording -> no request
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and '/api/' not in r.request.url else r.abort())
  pg.goto('http://localhost:8765/');pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  pg.evaluate("""(()=>{window.PR=[];window.aiRun=(a,b,c,o)=>{const q=String(o&&o.prompt||'');const n=/word_ok is true/.test(q)?'sent':/"verdict"/.test(q)?'word':'';if(!n)return Promise.resolve({why:'quota'});PR.push(n);return new Promise(z=>window.REL=j=>z(j))};
    const T=dayKey(),now=Date.now();AMS.w={};AMS.so={};AMS.jp={};WS=null;KNOW={};const L=[DW.find(c=>c.e==='worldwide')].concat(DW.filter(c=>c.l===4&&!/ /.test(c.e)&&c.e!=='worldwide').slice(0,5));
    const ks=L.map(c=>{const k='c:'+c.id;AMS.w[k]={k,e:c.e,h:c.h[0],st:0,t:1,add:1};AMS.so[k]=1;return k});
    AMS.jp[T]={b:[{id:T+'|new0',k:'new',m:32,n:6,d:0,done:0,used:0,sorted:1,ws:ks,srt:ks}],t:now,m1:1,w60:1,c30:1,w30:1};amSave();go({screen:'amnw',jb:T+'|new0'})})()""");pg.wait_for_timeout(400)
  pg.click('#nwGo');pg.wait_for_selector('#gsIn')
  T=lambda:pg.inner_text('#app')
  def ans(v):pg.fill('#gsIn',v);pg.click('#gsGo');pg.wait_for_timeout(350)
  assert pg.evaluate("AMS.w[WS.list[WS.i]].e")=='worldwide'
  ans('החברה רשמית בכל העולם');t=T();assert 'נכון!' in t and 'ההערות של' in t and pg.locator('#wOn').count()==1 and pg.evaluate('PR')==['sent'],(t,pg.evaluate('PR'))
  pg.evaluate("window.scrollTo(0,120)");y=pg.evaluate('scrollY');pg.evaluate("REL({j:{ok:true,word_ok:true,feedback:'את המילה תרגמת נכון. offices = משרדים, לא רשמית.'}})");pg.wait_for_timeout(300);t=T()
  assert 'משרדים, לא רשמית' in t and 'ההערות של' not in t and 'לשאול שאלה' in t and pg.evaluate('scrollY')==y;pg.screenshot(path='/tmp/gs.png',full_page=True)
  pg.reload();pg.wait_for_timeout(2500);assert 'משרדים, לא רשמית' in T()
  pg.evaluate("window.PR=[];window.aiRun=(a,b,c,o)=>{const q=String(o&&o.prompt||'');const n=/word_ok is true/.test(q)?'sent':/\"verdict\"/.test(q)?'word':'';if(!n)return Promise.resolve({why:'quota'});PR.push(n);return new Promise(z=>window.REL=j=>z(j))};0")
  pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_selector('#gsIn')
  # exact wording: no request
  h=pg.evaluate("AMS.w[WS.list[WS.i]].h.split(/[,\\/]/)[0].trim()");ans(h);assert 'נכון!' in T() and 'ההערות' not in T() and pg.evaluate('PR')==[];pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_selector('#gsIn')
  # moving on before the notes came: they wait in "previous word"
  h=pg.evaluate("AMS.w[WS.list[WS.i]].h.split(/[,\\/]/)[0].trim()");ans('זה משהו אחר לגמרי '+h);assert pg.evaluate('PR')==['sent'];pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_selector('#gsIn')
  pg.evaluate("REL({j:{ok:true,word_ok:true,feedback:'הערה שהגיעה אחרי שהמשכת'}})");pg.wait_for_timeout(400);assert 'הערה שהגיעה' not in T();pg.click('#wPrev');pg.wait_for_timeout(500);assert 'הערה שהגיעה אחרי' in T(),T();pg.click('#hBack');pg.wait_for_selector('#gsIn')
  # unknown wording: Gemini decides, and its note shows also when right
  ans('קשקוש');assert 'בודקת את התשובה' in T() and pg.evaluate('PR.at(-1)')=='word';pg.evaluate("REL({j:{verdict:'right',feedback:'קרוב מאוד למשמעות'}})");pg.wait_for_timeout(400);assert 'נכון!' in T() and 'קרוב מאוד' in T()
  pg.wait_for_timeout(700);pg.click('#wOn');pg.wait_for_selector('#gsIn')
  # failure -> reason + retry
  pg.evaluate("window.aiRun=async()=>({why:'quota'});0");h=pg.evaluate("AMS.w[WS.list[WS.i]].h.split(/[,\\/]/)[0].trim()");ans('ועוד כמה מילים '+h);pg.wait_for_timeout(500);assert 'לא הגיעו' in T();print(pg.inner_text('#gsFb'))
  pg.evaluate("window.aiRun=async()=>({j:{ok:true,word_ok:true,feedback:'עכשיו הגיע'}});0");pg.click('[data-gsre]');pg.wait_for_timeout(500);assert 'עכשיו הגיע' in T()
  assert not e,e;print('OK');b.close()
