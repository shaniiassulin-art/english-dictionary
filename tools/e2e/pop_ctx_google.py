# a tapped word without Gemini: the word's Google translations are found in the sentence's Google translation (Dec 20, her screenshot: cautions = אזהרות)
from playwright.sync_api import sync_playwright
import json,urllib.parse as U
S="Meanwhile, she cautions that just because some events might no longer be valued, this does not mean they are not valued."
def gt(q):
  if q=='cautions':return [[["אזהרות","cautions"]],[["noun",["אזהרות","הזהרות"]],["verb",["מזהיר","מתריע"]]]]
  if q!=S:return [[["שום דבר כאן לא מתאים בכלל",q]]]
  return [[["בינתיים, היא מזהירה שרק בגלל שאירועים מסוימים אולי כבר לא מוערכים, זה לא אומר שהם לא מוערכים.",S]]]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/firestore.googleapis.com/**',lambda r:r.abort());pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=503,body='{}'))
  pg.route('**/translate.googleapis.com/translate_a/single**',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps(gt(U.parse_qs(U.urlparse(r.request.url).query)['q'][0]),ensure_ascii=False)))
  pg.goto('http://localhost:8765/');pg.wait_for_timeout(1500)
  pg.evaluate(f"amPop('cautions','','',{json.dumps(S)})");pg.wait_for_timeout(9000)
  t=pg.locator('#amPop').inner_text();print(t)
  assert 'מזהירה' in t and 'לפי ההקשר' in t
  # no match → plain translation marked without context + retry
  pg.evaluate("AMPOP=null;amPopDraw();amPop('cautions','','','Nothing here matches the word cautions at all ok')");pg.wait_for_timeout(9000)
  t=pg.locator('#amPop').inner_text();print(t);assert 'בלי הקשר' in t and 'לנסות שוב לפי ההקשר' in t
  assert not errs,errs;print('OK');b.close()
