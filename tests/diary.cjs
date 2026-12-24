// Run with Node and Playwright. Each layout uses a fresh, disposable Chromium context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const html=readFileSync(resolve(__dirname,'../diary/index.html'),'utf8');
async function render(page,initial={}){
 // Mount the standalone file in memory without accessing the tester's actual records.
 await page.evaluate(values=>{
  Object.defineProperty(window,'localStorage',{configurable:true,value:{
   values, getItem:key=>values[key]??null, setItem:(key,v)=>values[key]=String(v)
  }});
 },initial);
 await page.setContent(html)
}
async function test(browser,width,height){
 const mobile=width<700;
 const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,timezoneId:'Asia/Kolkata'});
 page.setDefaultTimeout(12000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date('2028-02-28T14:00:00+05:30'));
 await render(page);
 const find=q=>page.locator(q);
 const click=q=>mobile?find(q).tap():find(q).click();
 const act=a=>a==='close'?click('dialog .title button'):click('[data-act="'+a+'"]');
 const select=id=>click('nav [data-id="'+id+'"]');
 const fit=async name=>{
  await page.evaluate(()=>document.fonts.ready);
  const over=await page.evaluate(()=>Array.from(document.querySelectorAll('html,.tracker,.breakdown,.summary button,.reminder,dialog[open],.grid,.step,.all-bills,.quick,.pair,.row')).filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>[x.tagName,x.className,x.scrollWidth,x.clientWidth]));
  assert.deepEqual(over,[],name+' at '+width+'px '+JSON.stringify(over))
 };
 await fit('Hindi');
 await click('.service .edit');await fit('Hindi editor');
 assert.equal(await find('[name=hi]').inputValue(),'दूध');
 assert.equal(await find('[name=unitHi]').inputValue(),'लीटर');
 assert.equal(await find('[name=en],[name=unitEn]').count(),0);
 await act('close');
 assert.equal(await find('.day').count(),29);
 await act('skipToday');
 assert.equal(await find('.now.skip').count(),1);
 await act('undo');
 await act('extraToday');await fit('quantity');await click('#quantity button.primary');
 assert.equal(await find('.amount').textContent(),'₹1,710');
 await act('pay');await click('[data-method=UPI]');
 await page.clock.setFixedTime(new Date('2028-02-29T12:00:00+05:30'));
 const values=await page.evaluate(()=>localStorage.values);
 await page.reload();await render(page,values);
 assert.equal(await find('.amount').textContent(),'₹60');
 assert.match(await find('.breakdown').innerText(),/1,710/);
 await act('skipToday');await act('close');
 assert.equal(await find('.paid').count(),0);
 await act('skipToday');await act('confirm');
 assert.equal(await find('.paid').count(),1);
 await act('undo');
 await act('prev');assert.equal(await find('[data-act=skipToday]').count(),0);
 await click('.back-today button');await act('overview');await fit('overview');
 assert.equal(await find('.bill-row').count(),4);
 assert.match(await find('.bill-row[data-id=milk]').innerText(),/60/);
 await click('.bill-row[data-id=water]');await act('one');await act('one');
 assert.equal(await find('.now small').textContent(),'×2');
 await act('less');await act('en');await act('theme');await fit('light English');
 await select('maid');await click('.now');await act('skip');await act('undo');
 await select('wifi');await act('recharge');await act('undo');
 await select('milk');await act('share');await find('.slip').waitFor();
 await fit('receipt');assert.equal(await find('[data-act=send]').count(),0);
 assert.match(await find('.direct').getAttribute('href'),/^https:\/\/wa.me\/\?text=/);
 const download=page.waitForEvent('download');await act('download');
 assert.equal((await download).suggestedFilename(),'bill.png');
 await act('add-vendor');await fit('Edit');
 assert.equal(await page.evaluate(()=>document.activeElement.name),'vendorPhone');
 const phone=find('[name=vendorPhone]');
 await phone.fill('111');await click('#service .primary');assert.equal(await phone.evaluate(x=>x.validity.valid),false);
 assert.equal(await find('[name=en]').inputValue(),'Milk');
 assert.equal(await find('[name=unitEn]').inputValue(),'L');
 assert.equal(await find('[name=hi],[name=unitHi]').count(),0);
 for(const value of ['+91 ९८७६५-००००१','9999999999','98765000012']){
  await phone.fill(value);await click('#service .primary');
  assert.equal(await phone.inputValue(),value);
  assert.ok(await find('#phone-message').isVisible());await fit('Phone validation')
 }
 await phone.fill('९८७६५-००००१');await click('#service .primary');await find('.slip').waitFor();
 assert.match(await find('.direct').getAttribute('href'),/^https:\/\/wa.me\/919876500001\?/);
 await act('close');await select('news');assert.equal(await find('.call').count(),0);
 await act('new');assert.equal(await phone.inputValue(),'');
 await find('[name=en]').fill('Bread');await find('[name=rate]').fill('35');await click('#service .primary');
 await click('.service .edit');await act('delete');await act('confirm');await act('undo');
 await select('milk');await click('header [data-act=demo]');await fit('Demo');
 await select('water');assert.equal(await find('.call').getAttribute('href'),'tel:+910000000002');
 await select('maid');assert.equal(await find('.call').count(),0);
 await click('#banner button');assert.equal(await find('.call').getAttribute('href'),'tel:+919876500001');
 await act('settings');await fit('Settings');await act('reset');await act('confirm');await act('close');
 assert.equal(await find('.call').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,'controls, layout, leap day rollover, payment protection, receipts, contacts, demo and recovery');
 await page.context().close()
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  await Promise.all([[360,800],[1440,900],[320,568],[390,844],[768,1024],[1024,768]].map(size=>test(browser,...size)));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
