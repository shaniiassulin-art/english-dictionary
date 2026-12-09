"""Gemini quota (Dec 9): a daily 429 on key 1 is remembered per key+model, key 2 answers; a per-minute 429 only cools for a minute;
background requests stop after a limit; the hedge doesn't start a second model at once; the 🔑 sheet adds a key."""
from playwright.sync_api import sync_playwright
import json
calls=[]
def route(r):
    u=r.request.url
    if 'generativelanguage' not in u: return r.continue_()
    k=r.request.headers.get('x-goog-api-key','');m=u.split('/models/')[1].split(':')[0];calls.append((k[-4:],m))
    if not (k.endswith('KEY2') or k.endswith('KEY3')):
        return r.fulfill(status=429,content_type='application/json',body=json.dumps({'error':{'code':429,'message':'Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: x. quotaId GenerateRequestsPerDayPerProjectPerModel-FreeTier'}}))
    return r.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'parts':[{'text':'{"ok":1}'}]}}]}))
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',route);pg.goto('http://localhost:8765/');pg.wait_for_timeout(1200)
    pg.evaluate("localStorage.removeItem('dictGemQD');localStorage.removeItem('dictGemModel');setGKey('AIzaFAKEFAKEFAKEFAKEKEY1,AIzaFAKEFAKEFAKEFAKEKEY2')")
    r=pg.evaluate("async()=>{const a=await aiRun('x','',null,{prompt:'hi'});return [a.j,a.mdl,JSON.parse(localStorage.getItem('dictGemQD')||'{}')]}")
    print(r, calls); assert r[0]=={'ok':1} and len(r[2])==2, r
    n=len(calls)
    r2=pg.evaluate("async()=>{const a=await aiRun('x','',null,{prompt:'hi'});return a.j}")
    print(calls[n:]); assert all(k=='KEY2' for k,m in calls[n:]) and len(calls[n:])==1
    # only key1 everywhere -> quota after all models; then background returns at once without requests
    pg.evaluate("setGKey('AIzaFAKEFAKEFAKEFAKEKEY1')")
    r3=pg.evaluate("async()=>(await aiRun('x','',null,{prompt:'hi',cap:8000})).why");print(r3)
    n=len(calls);r4=pg.evaluate("async()=>(await aiRun('x','',null,{prompt:'hi',bg:1})).why");print(r4,len(calls)-n);assert r4=='quota' and len(calls)==n
    r5=pg.evaluate("aiWhyText('quota')");print(r5);assert 'מתחדשת' in r5
    pg.evaluate("go({screen:'amp'})");pg.wait_for_timeout(1500);pg.click('#gkOpen');pg.fill('#gkNew','AIzaFAKEFAKEFAKEFAKEKEY3');pg.click('#gkAdd');pg.wait_for_timeout(300)
    k=pg.evaluate("gkList().map(x=>x.slice(-4))");print(k);assert k[1:3]==['KEY1','KEY3'] and len(k)==4 and pg.evaluate("gkOwn().length")==2
    assert not errs,errs;print('OK')
