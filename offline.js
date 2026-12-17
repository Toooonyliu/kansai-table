// No booking API, files, weather, geolocation, third-party services or map tiles.
const cacheName = 'kansai-journey-27';
const shell = [
  'index.html', 'soundbook.html', 'foley.js', 'sound.js', 'journey.svg', 'journey.png', 'favicon.ico', 'favicon-32.png', 'receipts.js', 'travel.css', 'travellers.css', 'field.css', 'nearby.css', 'ballot.css', 'budget.css',
  'canal.css','stays.css','flights.css','flights.js','postcard.css','skylife.js','lanterns.js','riverboat.js','moat.js','postcard.js','stays.js','hotels.webp','tokyo.js','harbor.webp','labels.js','kinds.js','paper.js','decoder.js','clear.webp','generic.webp','cartography.js', 'travellers.js', 'culture.js', 'scenery.js', 'lifestyle.js', 'food.js', 'dining.js',
  'photos.js', 'map.js', 'nearby.js', 'field.js', 'ballot.js', 'budget.js', 'shared.js', 'dishes.webp','sights.webp','objects.webp','osaka.webp','cities.webp','osaka-hd.avif','cities-hd.avif',
  'real-shitennoji.jpg', 'real-castle.jpg', 'real-umeda.jpg', 'real-port-tower.jpg',
  ...['friends','spots','places'].map(n=>'assets/'+n+'.webp')
];
const urls = new Set(shell.map(name=>new URL(name,self.registration.scope).href));
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll([...urls])));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>/^kansai-(paper|canal|flight|inn|rivers|arrival|onigiri|journey)-/.test(k)&&k!==cacheName).map(k=>caches.delete(k)))));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';
  const key=url.href===self.registration.scope?url.href+'index.html':url.href;
  if(!urls.has(key))return;
  const cached=async()=> (await caches.open(cacheName)).match(key);
  event.respondWith(fetch(event.request).then(async response=>{
    if(response.ok)return response;
    return await cached()||response;
  }).catch(async()=>await cached()||Response.error()));
});
