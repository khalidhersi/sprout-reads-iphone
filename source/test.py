import subprocess,time
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
srv=subprocess.Popen(['python3','-m','http.server','8140','-d','site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    def ctx(app):
        c=b.new_context(viewport={'width':390,'height':844 if app else 700},device_scale_factor=2,has_touch=True,is_mobile=True,user_agent=UA)
        if app: c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        return c
    errs=[]
    c=ctx(False); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('http://localhost:8140/'); pg.wait_for_timeout(1500); pg.screenshot(path='../shots/i1.png'); print('guide fits',pg.evaluate("(()=>{const e=document.querySelector('.in-card');return[e.offsetHeight,innerHeight]})()")); pg.tap('.in-go'); print('guide gone',pg.locator('#inst').count()==0,'cached in safari',pg.evaluate("caches.open('sprout-reads').then(c=>c.keys()).then(k=>k.length)")); c.close()
    c=ctx(True); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('http://localhost:8140/'); pg.wait_for_timeout(2700); pg.screenshot(path='../shots/i2.png'); print('guide in app',pg.locator('#inst').count())
    pg.wait_for_function("document.getElementById('offl').textContent.includes('Now works')",timeout=60000); print(pg.inner_text('#offl'),'files',pg.evaluate("caches.open('sprout-reads').then(c=>c.keys()).then(k=>k.length)"))
    pg.evaluate("localStorage.setItem('test','1')"); stars=pg.evaluate("__SR_state.progress.stars")
    srv.terminate(); srv.wait(); c.set_offline(True)
    pg.close(); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto('http://localhost:8140/'); pg.wait_for_timeout(1500)
    n=pg.evaluate("(async()=>{let bad=[],ids=__SR_test.ids();const by=ids.filter((x,i)=>i%25===0);for(const i of by){const q=await __SR_test.getBuf(i);q&&q.duration||bad.push(i)}return[by.length,bad]})()"); print('offline voices',n)
    pg.tap('.tile[data-v=sentences]'); pg.wait_for_timeout(1500)
    print('offline pics',pg.evaluate("(async()=>{let ok=0;for(const i of document.querySelectorAll('.card img')){i.loading='eager';try{await i.decode();i.naturalWidth&&ok++}catch{}}return ok})()")); pg.screenshot(path='../shots/i3.png')
    pg.evaluate("__SR_go('cook')"); pg.wait_for_timeout(700); pg.screenshot(path='../shots/i4.png'); print('errors',errs); b.close()
finally: srv.kill()
