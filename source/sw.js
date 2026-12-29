/* Keeps the whole app on the iPhone. FILES is filled in by build.js: name -> fingerprint of its contents. */
const FILES=__FILES__,CORE=__CORE__,BOX='sprout-reads',ROOT=new URL('./',self.location).href;
const key=f=>ROOT+f+'?'+FILES[f];
async function get(f){const c=await caches.open(BOX),hit=await c.match(key(f));if(hit)return hit;
  const r=await fetch(ROOT+(f==='index.html'?'':f),{cache:'no-cache'});if(r.ok&&r.status===200)await c.put(key(f),r.clone());return r}
self.addEventListener('install',e=>e.waitUntil(Promise.all(CORE.map(async f=>{const r=await get(f);if(!r.ok)throw f}))));
/* a new version only takes over when the app is next opened, so words and voices never get mixed up */
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(BOX),ok=new Set(Object.keys(FILES).map(key));for(const q of await c.keys())ok.has(q.url)||await c.delete(q);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(!u.href.startsWith(ROOT))return;
  let f=decodeURIComponent(u.href.slice(ROOT.length).split(/[?#]/)[0])||'index.html';if(e.request.mode==='navigate')f='index.html';if(FILES[f])e.respondWith(get(f))});
