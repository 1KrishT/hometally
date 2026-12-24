// Test the shipped service worker against the bundled assets without a network.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const dir=process.env.DIARY_ROOT||path.resolve(__dirname,'../diary');
const read=file=>fs.readFileSync(path.join(dir,file));
async function scenario(scope){
 const events={},stores=new Map([['other-app',{}]]);
 let online=true;
 const self={location:new URL(scope),registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(e,fn)=>events[e]=fn};
 const caches={keys:async()=>[...stores.keys()],delete:async k=>stores.delete(k),open:async k=>{
  if(stores.has(k))return stores.get(k);
  const data=new Map(),cache={
   match:async key=>data.get(key)?.clone(),
   put:async(k,v)=>data.set(k,v),
   addAll:async reqs=>{for(const r of reqs){assert.equal(r.cache,'reload');await cache.put(r.url,new Response(read(r.url.slice(scope.length)||'index.html')))}}
  };
  stores.set(k,cache);return cache
 }};
 const context={self,caches,URL,Response,Request,fetch:async()=>{if(!online)throw Error('offline');return new Response(read('index.html'))}};
 vm.runInNewContext(read('sw.js').toString(),context);
 for(const step of ['install','activate']){let task;events[step]({waitUntil:p=>task=p});await task}
 online=false;
 function get(url,mode='navigate',method='GET'){
  let result;events.fetch({request:{url,mode,method},respondWith:p=>result=p});return result
 }
 const manifest=JSON.parse(read('manifest.webmanifest'));
 assert.equal(manifest.display,'standalone');
 for(const file of ['./','./manifest.webmanifest','./index.html',...manifest.icons.map(i=>i.src)]){
  const url=new URL(file,scope).href;
  const response=await get(url);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),read(url.slice(scope.length)||'index.html'))
 }
 assert.equal(await (await get(scope+'missing?offline')).text(),read('index.html').toString());
 assert.equal(get('https://wa.me/?text=hello'),undefined);
 assert.equal(get(scope,'cors','POST'),undefined);
 assert.ok(stores.has('other-app'))
}
(async()=>{await scenario('https://example.invalid/');await scenario('https://example.invalid/hometally/diary/');console.log('PASS PWA install, offline navigation, local icons and HTML, WhatsApp exclusion and cache isolation')})().catch(e=>{console.error(e);process.exit(1)})
