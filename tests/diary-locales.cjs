const {JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../diary/index.html'),'utf8');
const {window:w}=new JSDOM(html,{url:'https://example.test/',runScripts:'dangerously',beforeParse(w){
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
}});
const run=s=>w.eval(s),el=q=>w.document.querySelector(q),act=a=>el('[data-act="'+a+'"]').click();
const fill=(name,value)=>{
 const input=el('[name="'+name+'"]');
 input.value=value;input.dispatchEvent(new w.Event('input',{bubbles:true}))
};
const save=()=>el('#service').requestSubmit();
try{
 const check=run('mobileCheck');
 for(const digit of '0123456789')assert.ok(check(digit.repeat(10)).error);
 for(const raw of ['9876543210','९८७६५४३२१०','6789012345','7890178901','9898989898','9000000000','9999999998','789456123','78945612301','07894561230','917894561230','+91 78945-61230','5894537261','7894561230x','78945+61230','--','(78945)61230']){
  assert.ok(check(raw).error,raw)
 }
 for(const prefix of '6789'){
  const digits=prefix+'754298310';
  assert.equal(check(digits).number,digits);
  assert.equal(check(digits.slice(0,4)+' - '+digits.slice(4)).number,digits)
 }
 assert.equal(check('').number,'');
 assert.equal(check('९८७६५ ००००१').number,'9876500001');
 act('new');fill('hi','दही');fill('unitHi','किलो');fill('rate','60');fill('vendorPhone','9999999999');save();
 assert.equal(run('data.length'),5);
 assert.match(el('#phone-message').textContent,/दोहराए/);
 fill('vendorPhone','९८७६५-००००१');save();
 assert.equal(run('data.length'),6);
 assert.equal(el('.call').getAttribute('href'),'tel:+919876500001');
 act('en');act('edit');
 assert.equal(el('[name=en]').value,'Curd');
 assert.equal(el('[name=unitEn]').value,'kg');
 assert.equal(el('[name=hi]'),null);assert.equal(el('[name=unitHi]'),null);
 fill('en','Home curd');fill('unitEn','tub');save();
 act('hi');act('edit');
 assert.equal(el('[name=hi]').value,'दही');
 assert.equal(el('[name=unitHi]').value,'किलो');
 fill('hi','घर का दही');fill('unitHi','डिब्बा');save();
 act('en');act('edit');
 assert.equal(el('[name=en]').value,'Home curd');
 assert.equal(el('[name=unitEn]').value,'tub');
 act('close');
 assert.equal(run('nameOf({hi:"ब्रेड",en:"ब्रेड"})'),'Bread');
 assert.equal(run('unit({unitHi:"लीटर",unitEn:"लीटर"})'),'L');
 act('hi');assert.equal(run('unit({unitHi:"packet",unitEn:"packet"})'),'पैकेट');
 assert.equal(run('nameOf({hi:"Bread",en:"Bread"})'),'ब्रेड');
 assert.match(run('billText(receiptLines(active(),bill(active())))'),/घर का दही/);
 run('active().vendorPhone="9999999999";render()');
 assert.equal(el('.call'),null);
 assert.ok(run('whatsappLink(active(),"hello").includes("wa.me/?text=")'));
 run('readVendor(active())');
 assert.equal(run('active().legacyContact'),'9999999999');
 assert.equal(run('active().vendorPhone'),'');
 act('edit');fill('vendorPhone','9876500002');save();
 assert.equal(run('active().legacyContact'),undefined);
 assert.ok(run('whatsappLink(active(),"hello").includes("wa.me/919876500002?text=")'));
 el('nav [data-id=milk]').click();
 assert.equal(el('.call'),null);
 act('new');assert.equal(el('[name=vendorPhone]').value,'');
 act('close');act('en');act('new');
 fill('en','Ravi Laundry');fill('unitEn','bag');fill('rate','44');save();
 act('hi');act('edit');fill('hi','रवि धुलाई');fill('unitHi','थैला');save();
 act('en');act('edit');assert.equal(el('[name=en]').value,'Ravi Laundry');
 assert.equal(el('[name=unitEn]').value,'bag');
 console.log('PASS separate Hindi and English labels, legacy labels, localized bills, strict phone rules, legacy number protection and per-service links')
}finally{w.close()}
