# Dec 16 (her question: there is an exam sentence with "use" – why doesn't it show?): use#0 (תועלת, noun) takes exam sentences where "use" is a noun,
# although the book translation says שימוש; verb sentences go to use#1 (להשתמש)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(2500)
  r=pg.evaluate("""(()=>{const cs=DW.filter(c=>c.e==='use');const w0={e:'use',h:cs[0].h[0],k:'c:'+cs[0].id},w1={e:'use',h:cs[1].h[0],k:'c:'+cs[1].id};
    const a='Robert Ludlum has been praised for his excellent use of dialogue.',b2='They use these flippers to swim, and they are excellent swimmers.',c='The "Flyak" is a type of kayak that uses the hydrofoil.';
    return [pPosOk(w0,a),pPosOk(w0,b2),pPosOk(w0,c),pPosOk(w1,b2),pPosOk(w1,a)]})()""")
  print(r);assert r==[True,False,False,True,False]
  assert not e,e;print('OK')
