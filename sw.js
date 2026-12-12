const C='fusen-offline-v13';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const shell=()=>caches.open(C).then(c=>c.match('./index.html').then(m=>m||c.match('./')));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(r.mode==='navigate'){
   /* offline or slow network: answer from the cached app within 3 s */
   e.respondWith(new Promise(res=>{let done=false;const t=setTimeout(()=>shell().then(m=>{if(!done&&m){done=true;res(m)}}),3000);
    fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put('./index.html',cp))}if(!done){done=true;clearTimeout(t);res(n)}})
     .catch(()=>shell().then(m=>{if(!done){done=true;clearTimeout(t);res(m||Response.error())}}))}));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));return}
 if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>new Response('',{status:200,headers:{'Content-Type':'text/css'}}))))}
});
