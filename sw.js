// I Ching offline cache. The version changes whenever a file changes, so a new build replaces the old cache.
const CACHE='iching-94e5266d45-pages',FONTS='iching-fonts';
const SHELL=["./", "index.html", "manifest.webmanifest", "kitap.json", "sonuc.json", "konusart.json", "anlam.json", "tavsiye.json", "wangbi.json", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "maskable-192.png", "maskable-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^iching-[a-f0-9]{10}(-pages)?$/.test(k)&&k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // Google Fonts: keep a copy after the first online visit, so the type looks the same offline
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>new Response('',{status:504})))));
    return;
  }
  if(u.origin!==location.origin)return;
  // app files: from the cache first, so it opens with no connection
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())));
});
