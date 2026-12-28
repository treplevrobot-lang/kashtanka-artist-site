const prefix='mobile-stage-',cacheName=prefix+'kashtanka-20261227-neuro-night-2355-locale1-download',files=["character-icon.webp", "character.webp", "chekhov-khina.webp", "company.jpg", "creators-anastasia.html", "creators-chekhov.css", "creators-chekhov.html", "creators-company.css", "creators-daniil.html", "creators-dark.css", "creators-doosan.html", "creators-efremova.html", "creators-glazastik.html", "creators-ira.html", "creators-ivan.html", "creators-kamila.html", "creators-kashtanka.html", "creators-khavronya.html", "creators-konstantin.html", "creators-olga.css", "creators-olga.html", "creators-rodionova.html", "creators-ryzhik.html", "creators-samokhina.html", "creators.html", "design.css", "edition.css", "en-creators-anastasia.html", "en-creators-chekhov.html", "en-creators-daniil.html", "en-creators-doosan.html", "en-creators-efremova.html", "en-creators-glazastik.html", "en-creators-ira.html", "en-creators-ivan.html", "en-creators-kamila.html", "en-creators-kashtanka.html", "en-creators-khavronya.html", "en-creators-konstantin.html", "en-creators-olga.html", "en-creators-rodionova.html", "en-creators-ryzhik.html", "en-creators-samokhina.html", "en-creators.html", "en-press.html", "en-theatre-of-nations.html", "en.html", "gallery.js", "georges.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "kashtanka-unitree.png", "landing.css", "manifest.webmanifest", "manrope-bold.woff", "manrope-regular.woff", "mobile.css", "mobile.js", "new-space-hall.webp", "new-space.jpg", "olga-vinogradova.webp", "people.js", "performance.jpg", "portrait-anastasia.webp", "portrait-chekhov.webp", "portrait-ira.webp", "portrait-ivan.webp", "portrait-kamila.webp", "portrait-konstantin.webp", "portraits.js", "poster.jpg", "press-en.js", "press.html", "press.js", "rk-rose.jpg", "robot-doosan.jpg", "robot-glazastik.jpg", "robot-khavronya.jpg", "robots-cast.css", "scene-georges.webp", "scene-kashtanka.webp", "simulator-en.html", "simulator.html", "neuro-night.js", "site.js", "theatre-of-nations.html", "venue.css"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const fresh=await caches.open(cacheName);
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName){
  if(k.startsWith(prefix+"kashtanka-")){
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

