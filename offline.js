// No booking API, files, weather, geolocation, third-party services or map tiles.
const cacheName = 'kansai-paper-17a';
const shell = [
  'index.html', 'travel.css', 'travellers.css', 'field.css', 'nearby.css', 'ballot.css', 'budget.css',
  'atlas.js', 'travellers.js', 'culture.js', 'scenery.js', 'lifestyle.js', 'food.js', 'dining.js',
  'photos.js', 'map.js', 'nearby.js', 'field.js', 'ballot.js', 'budget.js', 'shared.js', 'stickers.jpg',
  'real-shitennoji.jpg', 'real-castle.jpg', 'real-umeda.jpg', 'real-port-tower.jpg',
  ...['friends','spots','places','tokyo-tower','kansai-map','osaka-map','kobe-map','himeji-map','tokyo-map'].map(n=>'assets/'+n+'.webp')
];
const urls = new Set(shell.map(name=>new URL(name,self.registration.scope).href));
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll([...urls])));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith('kansai-paper-')&&k!==cacheName).map(k=>caches.delete(k)))));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';
  const key=url.href===self.registration.scope?url.href+'index.html':url.href;
  if(!urls.has(key))return;
  event.respondWith(fetch(event.request).then(async response=>{
    if (response.ok) return response;
    return await caches.match(key)||response;
  }).catch(async()=>await caches.match(key)||Response.error()));
});
