# the word-match safety net in the translation check must not see "אשר" inside "כאשר" (Dec 2, her screenshot: which → she wrote כאשר, marked ✓)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  r=pg.evaluate("""(()=>{const t=(h,v)=>{const j={ok:false};trMeanFix(j,{h},v);return j.ok};
    return [t('אשר, ש-','בשונה מאריות, כאשר הצדים בקבוצות'),t('אשר, ש-','בשונה מאריות, אשר צדים'),t('אשר, ש-','ואשר צדים'),t('זוגי','כל מספר הזוגי'),t('להגדיל','ולהגדיל את')]})()""")
  print(r,e);assert r==[False,True,True,True,True] and not e;print('OK')
