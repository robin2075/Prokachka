/* Работа без интернета: все файлы лежат в памяти телефона. */
const V='pk-d92dc131',F=["./", "anat.json", "app.js", "char.json", "core.js", "data.js", "feet.json", "fonts/s-cyrillic-400.woff2", "fonts/s-cyrillic-600.woff2", "fonts/s-cyrillic-700.woff2", "fonts/s-latin-400.woff2", "fonts/s-latin-600.woff2", "fonts/s-latin-700.woff2", "fonts/x-cyrillic-800.woff2", "fonts/x-latin-800.woff2", "game.js", "icons/180.png", "icons/192.png", "icons/512.png", "manifest.webmanifest", "mask.png", "motions.js", "pills.js", "plus.js", "rig.js", "style.css", "three.min.js", "thumbs.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('pk-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// страница — сначала из сети (так новая версия приходит сразу), файлы — точное совпадение версии, без сети — то, что сохранено
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(k=>k.put('./',c));return x}).catch(()=>caches.match('./')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}))))});
