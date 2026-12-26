const prefix='mobile-stage-',cacheName=prefix+'kashtanka-20261226-stage2',files=["creators-olga.html", "en-creators-olga.html", "olga-vinogradova.webp", "character-icon.webp", "character.webp", "company.jpg", "creators-ira.html", "creators-ivan.html", "creators.html", "edition.css", "en-creators-ira.html", "en-creators-ivan.html", "en-creators.html", "en-press.html", "en.html", "gallery.js", "georges.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "kashtanka-unitree.png", "landing.css", "manifest.webmanifest", "manrope-bold.woff", "manrope-regular.woff", "mobile.css", "mobile.js", "performance.jpg", "portraits.js", "poster.jpg", "press-en.js", "press.html", "press.js", "simulator-en.html", "simulator.html"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const fresh=await caches.open(cacheName);
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName){
  if(k===prefix+'kashtanka-20261226-library2'||k===prefix+'kashtanka-20261226-stage1'){
   const old=await caches.open(k);
   for(const req of await old.keys()){
    if(!/\/chekhov-(?:index|drawings3|drawings18|[0-9]{1,2})[.]json$/.test(req.url))continue;
    try{const book=await old.match(req);if(book)await fresh.put(req,book)}catch{}
   }
  }
  await caches.delete(k)
 }
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const file=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(/^chekhov-(?:index|drawings3|drawings18|[0-9]{1,2})[.]json$/.test(file)){
  event.respondWith((async()=>{
   const cache=await caches.open(cacheName),previous=await cache.match(file);
   if(previous)return previous;
   const r=await fetch(event.request);
   if(r.ok&&r.headers.get('content-type')?.includes('json'))try{await cache.put(file,r.clone())}catch{}
   return r
  })());return
 }
 if(!files.includes(file))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(file))||fetch(event.request)));
});

