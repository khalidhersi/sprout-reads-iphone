/* Makes the iPhone Home Screen version in site/ from the same page the Android app uses. Never changes ../app or ../apk. Run: node build.js */
const fs=require('fs'),path=require('path'),cr=require('crypto');process.chdir(__dirname);
const src='../app/',out='site/',rd=f=>fs.readFileSync(f,'utf8'),h=b=>cr.createHash('sha256').update(b).digest('hex').slice(0,10);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
const files={},put=(f,b)=>{fs.writeFileSync(out+f,b);files[f]=h(b)};
for(const f of fs.readdirSync(src).filter(f=>/^(voice\d*\.mp3|s-\w+\.webp)$/.test(f)))put(f,fs.readFileSync(src+f));
const media=JSON.stringify(files);
for(const[f,n]of[['icon-180.png',180],['icon-192.png',192],['icon-512.png',512]]){require('child_process').execFileSync('rsvg-convert',['-w',n,'-h',n,'icon.svg','-o',out+f]);files[f]=h(fs.readFileSync(out+f))}
put('manifest.webmanifest',JSON.stringify({name:'Sprout Reads',short_name:'Sprout Reads',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#D9F2FF',theme_color:'#D9F2FF',lang:'en-GB',icons:[192,512].map(n=>({src:`icon-${n}.png`,sizes:`${n}x${n}`,type:'image/png',purpose:'any'}))}));
let s=rd(src+'index.html');const r=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+' x '+a.slice(0,60));s=s.replace(a,()=>b)};
r('<!doctype html><html><head><meta charset=utf8>',`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Sprout Reads"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="#D9F2FF" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#14203A" media="(prefers-color-scheme:dark)"><meta name="format-detection" content="telephone=no"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><link rel="manifest" href="manifest.webmanifest">`);
// iPhones also have an "interrupted" sound state (after a call, Siri or locking): wake the sound from that too
r('A.state==="suspended"&&A.resume().catch(()=>{})','A.state!=="running"&&A.state!=="closed"&&A.resume().catch(()=>{})');
r('document.addEventListener("visibilitychange",()=>{if(document.hidden){','document.addEventListener("touchend",()=>{A&&$e()},{passive:!0,capture:!0}),document.addEventListener("visibilitychange",()=>{if(document.hidden){');
s=s.replace(/<meta name="claude:[^>]*>\s*/g,'');
const tail=`<style>${rd('phone.css')}</style><script>${rd('phone.js').replace('__ASSETS__',()=>media)}</script>`,k=s.lastIndexOf('</body>');s=k<0?s+tail:s.slice(0,k)+tail+s.slice(k);
put('index.html',s);
fs.writeFileSync(out+'sw.js',rd('sw.js').replace('__FILES__',()=>JSON.stringify(files)).replace('__CORE__',JSON.stringify(['index.html','manifest.webmanifest','icon-180.png','icon-192.png'])));
fs.writeFileSync(out+'robots.txt','User-agent: *\nDisallow: /\n');
fs.writeFileSync(out+'vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'public, max-age=0, must-revalidate'}]}]},null,1));
console.log(Object.keys(files).length,'files');
