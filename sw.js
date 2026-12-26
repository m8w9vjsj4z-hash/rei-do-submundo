/* rede primeiro (pega atualizações); sem internet, usa a cópia guardada */
const CACHE='cria-v12',ARQ=['./','index.html','css/estilo.css','js/rosto.js','js/jogo.js','js/vida.js','js/historias.js','js/extras.js','data/favelas.js','js/mapa.js','js/arte.js','images/cria.webp','images/icone-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
