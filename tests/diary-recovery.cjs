const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {IDBFactory}=require('fake-indexeddb');
const fs=require('node:fs');
const html=fs.readFileSync(process.env.DIARY_HTML||require.resolve('../diary/index.html'),'utf8');
const key='hometally-v2',mirror=key+'-copy',records=new Map();
let failWrite=false;
const store={getItem:k=>records.get(k)??null,setItem(k,v){if(failWrite)throw Error('No space');records.set(k,v)}};
const db=new IDBFactory();
async function boot(){
 const {window:w}=new JSDOM(html,{url:'https://example.test/',runScripts:'dangerously',beforeParse(w){
  Object.defineProperty(w,'localStorage',{value:store});
  w.indexedDB=db;
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.HTMLElement.prototype.scrollIntoView=function(){}
 }});
 const run=s=>w.eval(s),el=q=>w.document.querySelector(q),act=a=>el('[data-act="'+a+'"]').click();
 await run("storageReady");
 assert.equal(run('recovering'),false);
 const flush=async()=>{await run('revisionQueue');await run('folderQueue')};
 const close=async()=>{await flush();run('database?.close()');w.close()};
 return {w,run,el,act,flush,close}
}
(async()=>{
 let a=await boot();
 a.act('skipToday');await a.flush();const first=records.get(key);
 assert.equal(first,records.get(mirror));
 assert.equal(a.run('active().days[today]'),0);
 await a.close();
 records.set(key,'broken');
 a=await boot();assert.equal(records.get(key),first);await a.close();
 records.delete(key);records.delete(mirror);
 a=await boot();assert.equal(records.get(key),first);assert.equal(a.run('active().days[today]'),0);
 a.act('settings');a.act('reset');a.act('confirm');a.act('confirm');
 await a.flush();assert.notEqual(records.get(key),first);
 const versions=await a.run('listCopies()');
 assert.ok(versions.some(e=>e.raw===first));
 a.run('restorePrompt('+JSON.stringify(first)+')');a.act('confirm');
 assert.equal(records.get(key),first);
 a.act('demo');a.run('targetDay=today;saveDay(9)');a.act('demo');
 await a.flush();assert.equal(records.get(key),first);
 failWrite=true;a.run('targetDay=today;saveDay(2)');
 assert.equal(records.get(key),first);assert.equal(a.run('active().days[today]'),0);
 assert.match(a.el('#heading').textContent,/सेव नहीं हुआ/);failWrite=false;a.act('close');
 const b=await boot();
 b.run('targetDay=today;saveDay(3)');await b.flush();
 a.run('targetDay=today;saveDay(2)');
 assert.equal(a.run('active().days[today]'),3);
 assert.equal(JSON.parse(records.get(key)).services[0].days[a.run('today')],3);
 a.act('close');await b.close();
 let output='';
 const file={getFile:async()=>({text:async()=>output}),createWritable:async()=>({write:async text=>{output=text},close:async()=>{}})};
 a.w.handle={queryPermission:async()=> 'granted',getDirectoryHandle:async()=>({getFileHandle:async()=>file})};
 a.run("folder={handle:window.handle,name:'Test'};targetDay=today;saveDay(4)");
 await a.flush();assert.equal(output,records.get(key));assert.equal(a.run('folderState'),'ok');
 a.w.handle.queryPermission=async()=> 'denied';
 a.run("targetDay=today;saveDay(5)");await a.flush();
 assert.equal(a.run('folderState'),'error');assert.notEqual(output,records.get(key));
 assert.equal(a.run('active().days[today]'),5);
 await a.close();
 console.log('PASS mirror and IndexedDB recovery, reset and restore, demo isolation, quota failure, stale-tab protection, folder write and revoked permission');
})().catch(e=>{console.error(e);process.exit(1)})
