// Smart Faktura: gør appen brugbar uden internet. Skal ligge i samme mappe som index.html.
const C='smart-faktura-v1';
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(['./',...CDN].map(u=>c.add(u)))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('smart-faktura-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const own=u.origin===self.location.origin,asset=u.hostname==='cdnjs.cloudflare.com'||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!own&&!asset)return;
  const save=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();e.waitUntil(caches.open(C).then(k=>k.put(r,c)));}return x;};
  // Egen side: nyeste version først, kopien kun uden net. Biblioteker og skrifttyper: kopien først.
  e.respondWith(own?fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./'))):caches.match(r).then(h=>h||fetch(r).then(save)));
});
