// Generated cache ID changes with any shell or service worker change.
const revision='571a05964e2da039';
// Other editions can share a GitHub Pages origin. Only clean our own scope.
const scopePath=new URL(self.registration.scope).pathname;
const prefix=scopePath==='/'?'hometally-v':'hometally-diary:'+scopePath+':';
const version=prefix+revision;
const absolute=path=>new URL(path,self.registration.scope).href;
const home=absolute('./'),index=absolute('./index.html');
// The HTML also contains the complete UI script, styles, illustrations and offline fonts.
const shell=[
 './','./index.html','./manifest.webmanifest',
 './icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'
].map(absolute);

async function matchesBuild(response){
 return response?.ok&&!response.redirected&&(await response.clone().text()).includes('data-build="'+revision+'"')
}

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version);
  // Sites redirects /index.html to /. Store the canonical response under both
  // keys, since a cached redirected response can fail an offline navigation.
  await cache.addAll(shell.filter(url=>url!==index).map(url=>new Request(url,{cache:'reload'})));
  let page=await cache.match(home);
  // During rollout a CDN can briefly serve an older HTML file than the worker.
  if(!await matchesBuild(page)){
   page=await fetch(home+'?build='+revision,{cache:'no-store'});
   if(!await matchesBuild(page))throw new Error('HomeTally update is not ready');
   await cache.put(home,page.clone())
  }
  await cache.put(index,page);
  await self.skipWaiting()
 })())
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(key=>key.startsWith(prefix)&&key!==version).map(key=>caches.delete(key)));
  await self.clients.claim()
 })())
});

async function respond(request,asset){
 const cache=await caches.open(version);
 const cached=await cache.match(asset);
 if(cached)return cached;
 try{
  const response=await fetch(request);
  if(response.ok&&!response.redirected){
   if((asset===home||asset===index)&&!await matchesBuild(response)){
    return await cache.match(index)||await cache.match(home)||response
   }
   if(shell.includes(asset)){
    try{await cache.put(asset,response.clone())}catch{/* A full disk should not block a successful response. */}
   }
   return response
  }
 }catch{/* Continue with the local app shell. */}
 return await cache.match(index)||await cache.match(home)||
  new Response('HomeTally • इंटरनेट से जुड़कर फिर खोलें। Reconnect and reopen HomeTally.',{
   status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
  })
}

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 url.search='';url.hash='';
 if(req.mode!=='navigate'&&!shell.includes(url.href))return;
 event.respondWith(respond(req,url.href))
});
