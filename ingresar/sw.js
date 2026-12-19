/* DASH: app instalable. Guarda la plataforma y el paquete abierto para usarlos sin señal.
   Los paquetes van cifrados; aquí solo se guardan tal como llegan del servidor. */
const V='dash-v1',BASE=['/ingresar/','/ingresar/manifest.webmanifest','/ingresar/icono-192.png','/ingresar/icono-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function red(req,clave){const c=await caches.open(V);try{const r=await fetch(req);if(r.ok)c.put(clave||req,r.clone());return r}catch(e){const h=await c.match(clave||req,{ignoreSearch:!clave});if(h)return h;throw e}}
async function guardada(req){const c=await caches.open(V),h=await c.match(req);if(h){fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r)}).catch(()=>{});return h}const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){
    if(q.mode==='navigate'&&u.pathname.startsWith('/ingresar'))return e.respondWith(red(q,'/ingresar/'));
    if(/^\/Plataforma[A-Za-z]+\/d\/[0-9a-f]+\.bin$/.test(u.pathname))return e.respondWith(red(new Request(u.pathname),u.pathname));
    if(u.pathname.startsWith('/ingresar/'))return e.respondWith(red(q));
    return}
  if(/fonts\.(googleapis|gstatic)\.com$|unpkg\.com$|cdnjs\.cloudflare\.com$|cdn\.jsdelivr\.net$/.test(u.hostname))return e.respondWith(guardada(q));
});
