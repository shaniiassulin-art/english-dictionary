# Dec 16 (her request – in the reviews every option must fit the sentence grammatically): the options take the form the word has in the sentence
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort())
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500);pg.evaluate("amLoad()");pg.wait_for_timeout(1500)
  r=pg.evaluate("""(()=>{const L=(e,s)=>wOptLab({e},s);const o=[];
    let f=L('publish','In light of the numerous works published on King Philip.');o.push(['publish','include','begin','stop','carry'].map(f));
    f=L('perform','She is performing the surgery now.');o.push(['perform','conduct','make','stop','study'].map(f));
    f=L('bite','The dog has bitten him.');o.push(['bite','take','eat'].map(f));f=L('publish','The book was published last year.');o.push(['publish','begin'].map(f));
    f=L('illness','Illnesses spread fast.');o.push(['illness','infection','box'].map(f));
    f=L('quick','He quickly left.');o.push(['quick','gentle','happy'].map(f));
    f=L('perform','They perform well.');o.push(['perform','conduct'].map(f));return o})()""")
  print(r)
  assert r[0]==['published','included','began','stopped','carried'],r[0]
  assert r[1]==['performing','conducting','making','stopping','studying'],r[1]
  assert r[2][0]=='bitten' and r[2][1]=='taken' and r[2][2]=='eaten',r[2]
  assert r[4]==['illnesses','infections','boxes'],r[4]
  assert r[5]==['quickly','gently','happily'],r[5]
  assert r[3]==['published','begun'] and r[6]==['perform','conduct']
  assert not e,e;print('OK')
