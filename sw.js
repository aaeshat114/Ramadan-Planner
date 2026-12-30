const C='r1448-p44'; // bump on each release so old caches are dropped
const SHELL=['./','index.html','styles.css','manifest.json','js/i18n.js','js/store.js','js/ui.js','js/planner.js','js/lists.js','js/app.js','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png'];
const CDN=['https://cdn.tailwindcss.com','https://unpkg.com/react@18.3.1/umd/react.production.min.js','https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js','https://unpkg.com/@babel/standalone@7/babel.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(SHELL),...CDN.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).hostname==='api.jsonbin.io')return; // cloud pull must never be served stale
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit||(r.mode==='navigate'?caches.match('index.html'):Response.error()));
    return hit||net;
  }));
});
