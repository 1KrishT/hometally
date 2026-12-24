const {JSDOM}=require('jsdom'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(require.resolve('../diary/index.html'),'utf8');
const old='hometally-v1',key='hometally-v2';
function open(page,records,fail=false){
 const {window:w}=new JSDOM(page,{url:'https://example.test/',runScripts:'dangerously',beforeParse(w){
  Object.defineProperty(w,'localStorage',{value:{getItem:k=>records.get(k)??null,setItem(k,v){if(fail&&k===key+'-original')throw Error('full');records.set(k,v)}}});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.HTMLElement.prototype.scrollIntoView=()=>{};
 }});
 return {w,run:c=>w.eval(c),act:a=>w.document.querySelector('[data-act="'+a+'"]').click()}
}
let store=new Map(),page=open(process.env.V1_HTML?fs.readFileSync(process.env.V1_HTML,'utf8'):html,store);
const before=page.run('defaults()');page.w.close();
for(const s of before){delete s.payments;delete s.tracking}
before[0].days={'2024-02-11':0,'2024-02-13':1.5};
before[0].vendorPhone='9876500001';before[0].vendorName='Milk vendor';
before[0].paid['2024-02']={date:'2024-02-15',through:'2024-02-15',method:'UPI',rate:60,qty:1,deduct:false,free:0};
before[3].days={'2024-02-02':0,'2024-02-11':0};
before[3].paid['2024-02']={date:'2024-03-01',through:'2024-03-01',method:'Cash',rate:3000,qty:1,deduct:true,free:1};
const raw=JSON.stringify({version:1,services:before});
store=new Map([[old,raw],[old+'-copy',raw]]);
page=open(html,store,true);
assert.equal(page.run('storageError'),true);assert.equal(store.has(key),false);assert.equal(store.get(old),raw);page.w.close();
page=open(html,store);
assert.equal(store.get(key+'-original'),raw);assert.equal(store.get(old),raw);
assert.equal(JSON.parse(store.get(key)).version,2);
assert.equal(page.run('bill(active(),"2024-02").amount'),870);
assert.equal(page.run('bill(active(),"2024-02").due'),0);
assert.equal(page.run('bill(data[3],"2024-02").received'),2896.55);
assert.equal(page.run('bill(data[3],"2024-02").due'),0);
assert.equal(page.run('active().vendorName'),'Milk vendor');
page.run('document.querySelector("nav [data-id=water]").click()');
page.act('one');const current=store.get(key);page.w.close();
store.set(old,JSON.stringify({version:1,services:[]}));
page=open(html,store);
assert.equal(page.run('active().id'),'water');assert.equal(page.run('bill(active()).total'),1);assert.equal(store.get(key),current);
page.run('replaceAll(defaults())');assert.equal(store.get(key+'-protected'),current);
page.run('restorePrompt(localStorage.getItem(checkpoint))');page.act('confirm');assert.equal(store.get(key),current);
assert.throws(()=>page.run('const bad=JSON.parse(pack(data));bad.services[0].payments[0].value=-1;validate(bad)'));
page.w.close();
if(process.env.V1_HTML){
 store=new Map();page=open(fs.readFileSync(process.env.V1_HTML,'utf8'),store);
 page.act('skipToday');page.act('pay');page.act('method');const amount=page.run('bill(active()).amount');const original=store.get(old);page.w.close();
 page=open(html,store);
 assert.equal(store.get(key+'-original'),original);
 assert.equal(page.run('bill(active()).received'),amount);assert.equal(page.run('bill(active()).due'),0);page.w.close()
}
console.log('PASS v1 migration, old settled balances, upgrade failure, new storage isolation, remembered service, protected reset, invalid amounts');
