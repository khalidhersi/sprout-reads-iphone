/* iPhone only: play sound even with the side switch on silent, save everything for no internet, and show how to install */
(()=>{
  const FILES=__ASSETS__,BOX='sprout-reads',ROOT=new URL('./',location.href.split(/[?#]/)[0]).href;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  document.addEventListener('gesturestart',e=>e.preventDefault());
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  try{app&&navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch{}
  const pill=document.createElement('div');pill.id='offl';pill.hidden=true;document.body.append(pill);
  const say=(t,ms)=>{pill.textContent=t;pill.hidden=false;if(ms)setTimeout(()=>pill.hidden=true,ms)};
  let busy=false;
  async function save(){
    if(busy||!app||!('caches'in window))return;busy=true;
    try{const c=await caches.open(BOX),need=[],names=Object.keys(FILES);
      for(const f of names)await c.match(ROOT+f+'?'+FILES[f])||need.push(f);
      if(!need.length)return;
      let n=names.length-need.length;
      for(const f of need){say('📥 Saving for no internet: '+Math.round(n/names.length*100)+'%');
        const r=await fetch(ROOT+f+'?'+FILES[f],{cache:'no-cache'});if(!r.ok)throw f;await c.match(ROOT+f+'?'+FILES[f])||await c.put(ROOT+f+'?'+FILES[f],r);n++}
      say('✅ Now works with no internet',5000);
    }catch{say('📶 Not all saved yet. It will carry on when you have internet.',5000)}finally{busy=false}}
  setTimeout(save,2500);addEventListener('online',save);document.addEventListener('visibilitychange',()=>{document.hidden||setTimeout(save,1500)});
  if(ios&&!app){
    const d=document.createElement('div');d.id='inst';d.innerHTML=`<div class="in-card" role="dialog" aria-label="Put Sprout Reads on your Home Screen"><img src="icon-180.png" width="96" height="96" alt=""><h2>Put Sprout Reads on your Home Screen</h2>
    <ol><li>Tap the <b>Share</b> button <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="#0A66D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><small>Can't see it? Tap the small menu button next to the web address first, then <b>Share</b>.</small></li>
    <li>Scroll down and tap <b>Add to Home Screen</b><small>Can't see it? Tap <b>View More</b>, or <b>Edit Actions</b> at the very bottom.</small></li><li>If you see <b>Open as Web App</b>, switch it on. Then tap <b>Add</b></li></ol>
    <button class="in-go">Just play here</button></div>`;document.body.append(d);d.querySelector('.in-go').onclick=()=>d.remove()}
})();
