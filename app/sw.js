const prefix='mobile-stage-',cacheName=prefix+'kashtanka-20261228-programme-v2-shelf1-apk11-orgculture-credit-reader-1-legal1230-kolotov1231-reader112-bot-access1',files=['legal.html','legal-en.html',"theatre-reader.js","share.css","share.js","qrcode.js","character-icon.webp", "character.webp", "chekhov-khina.webp", "company.jpg", "creators-anastasia.html", "creators-chekhov.css", "creators-chekhov.html", "creators-company.css", "creators-daniil.html", "creators-dark.css", "creators-doosan.html", "creators-efremova.html", "creators-glazastik.html", "creators-ira.html", "creators-ivan.html", "creators-kamila.html", "creators-kashtanka.html", "creators-khavronya.html", "creators-konstantin.html", "creators-olga.css", "creators-olga.html", "creators-rodionova.html", "creators-ryzhik.html", "creators-samokhina.html", "creators.html", "design.css", "edition.css", "en-creators-anastasia.html", "en-creators-chekhov.html", "en-creators-daniil.html", "en-creators-doosan.html", "en-creators-efremova.html", "en-creators-glazastik.html", "en-creators-ira.html", "en-creators-ivan.html", "en-creators-kamila.html", "en-creators-kashtanka.html", "en-creators-khavronya.html", "en-creators-konstantin.html", "en-creators-olga.html", "en-creators-rodionova.html", "en-creators-ryzhik.html", "en-creators-samokhina.html", "en-creators.html", "en-press.html", "en-theatre-of-nations.html", "en.html", "gallery.js", "georges.png", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "kashtanka-unitree.png", "landing.css", "manifest.webmanifest", "manrope-bold.woff", "manrope-regular.woff", "mobile.css", "mobile.js", "new-space-hall.webp", "new-space.jpg", "olga-vinogradova.webp", "people.js", "performance.jpg", "portrait-anastasia.webp", "portrait-chekhov.webp", "portrait-daniil.webp", "portrait-ira.webp", "portrait-ivan.webp", "portrait-kamila.webp", "portrait-konstantin.webp", "portraits.js", "poster.jpg", "press-en.js", "press.html", "press.js", "rk-rose.jpg", "robot-doosan.jpg", "robot-glazastik.jpg", "robot-khavronya.jpg", "robots-cast.css", "scene-georges.webp", "scene-kashtanka.webp", "simulator-en.html", "simulator.html", "neuro-night.js", "site.js", "theatre-of-nations.html", "venue.css", "programme.html", "en-programme.html", "programme.css", "programme.js"];
const offer = ['/mobile-offer.js','/mobile-offer.css'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
 await Promise.allSettled(offer.map(f => cache.add(new Request(f,{cache:'reload'}))));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const fresh=await caches.open(cacheName);
 for(const k of await caches.keys())if(k.startsWith(prefix+'kashtanka-')&&k!==cacheName){
   const old=await caches.open(k);
   for(const req of await old.keys()){
    if(!/\/chekhov-(?:index|drawings3|drawings18|[0-9]{1,2})[.]json$/.test(req.url))continue;
    try{const book=await old.match(req);if(book)await fresh.put(req,book)}catch{}
   }
  await caches.delete(k)
 }
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET')return;
 if(url.origin === self.location.origin && offer.includes(url.pathname) && !url.search){
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
  return;
 }
 if(!url.href.startsWith(self.registration.scope))return;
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


// Public uploads only. The image endpoints do not grant CORS, so their responses
// are opaque. Use anonymous GETs, never intercept editor API, admin or draft paths.
const photoCache = 'kashtanka-public-photos-v1';
const origin = 'https://robot-kashtanka-teatr.devotedsnipe8.chatgpt.site';
function photoLanguage(href) {
  if (typeof href !== 'string' || !href.startsWith(origin)) return;
  const path = href.slice(origin.length);
  const match = /^\/(media\/|en\/media\/en\/)[a-f0-9-]{36}\.(?:jpg|webp|png)$/.exec(path);
  if (match) return match[1] === 'media/' ? 'ru' : 'en';
}
const fetching = new Map();
async function photo(href) {
  const cache = await caches.open(photoCache).catch(() => null);
  const hit = await cache?.match(href);
  if (hit) return hit;
  if (!fetching.has(href)) {
    fetching.set(href,(async () => {
      const response = await fetch(href,{mode:'no-cors',credentials:'omit',
        referrerPolicy:'no-referrer'});
      if (cache && (response.ok || response.type === 'opaque')) {
        try { await cache.put(href,response.clone()); } catch { /* Quota: still show online. */ }
      }
      return response;
    })().finally(() => fetching.delete(href)));
  }
  return (await fetching.get(href)).clone();
}
self.addEventListener('fetch',event => {
  const r = event.request;
  if (r.method === 'GET' && r.destination === 'image' && r.mode === 'no-cors' && photoLanguage(r.url)) {
    event.respondWith(photo(r.url));
  }
});
self.addEventListener('message',event => {
  if (!event.source?.url.startsWith(self.registration.scope)) return;
  const {type,code,urls,url} = event.data || {};
  if (type === 'broken-photo' && photoLanguage(url)) {
    event.waitUntil(caches.open(photoCache).then(cache => cache.delete(url)));
    return;
  }
  if (type !== 'published-photos' || !['ru','en'].includes(code) ||
      !Array.isArray(urls) || urls.length > 70 || !urls.every(u => photoLanguage(u) === code)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(photoCache);
    const keep = new Set(urls);
    for (const req of await cache.keys()) {
      if (photoLanguage(req.url) === code && !keep.has(req.url)) await cache.delete(req);
    }
    // Also cover first launch before clients.claim(), lazy thumbnails and the other language.
    for (const href of keep) {
      try { await photo(href); } catch { /* Retry the next time the app is online. */ }
    }
  })());
});
