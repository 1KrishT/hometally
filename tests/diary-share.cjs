const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync(require.resolve('../diary/index.html'),'utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:790},hasTouch:true,isMobile:true,serviceWorkers:'block',timezoneId:'Asia/Kolkata'});
  const url='https://diary.invalid/';
  await ctx.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort());
  const page=await ctx.newPage(),downloads=[];
  page.on('download',d=>downloads.push(d.suggestedFilename()));page.setDefaultTimeout(9000);
  await page.addInitScript(()=>{
   navigator.canShare=opts=>opts.files.length===1&&opts.files[0] instanceof File;
   navigator.share=opts=>{
    window.payload=[Object.keys(opts),opts.files[0].name,opts.files[0].type,opts.files[0].size,navigator.userActivation.isActive];
    return Promise.reject(new DOMException('cancelled','AbortError'))
   }
  });
  await page.clock.setFixedTime(new Date('2028-03-16T08:00:00+05:30'));await page.goto(url);
  const act=a=>page.locator('[data-act="'+a+'"]').first().click();
  await act('edit');await page.fill('[name=rate]','65');await page.fill('[name=vendorPhone]','9876500001');
  await page.click('#service .primary');await act('pay');await page.fill('[name=sum]','900');await page.click('[data-method=UPI]');
  await act('share');await page.waitForSelector('.slip');
  const link=new URL(await page.locator('.direct').getAttribute('href'));
  assert.equal(link.pathname,'/919876500001');
  const message=link.searchParams.get('text');
  assert.match(message,/1–15 मार्च/);assert.match(message,/₹965[\s\S]+₹900[\s\S]+₹65/);
  assert.equal(await page.locator('[data-act=download]').count(),0);await act('send');
  const payload=await page.evaluate(()=>window.payload);
  assert.deepEqual(payload.slice(0,3),[['files'],'bill.png','image/png']);assert.ok(payload[3]>1000);assert.equal(payload[4],true);
  await ctx.setOffline(true);await page.waitForSelector('[data-act=download]');
  assert.deepEqual(downloads,[]);await page.locator('dialog .title button').click();await act('half');await act('confirm');await act('share');
  await page.waitForSelector('.slip');assert.ok(await page.locator('.offline-note').isVisible());
  const saved=page.waitForEvent('download');await act('download');assert.equal((await saved).suggestedFilename(),'bill.png');
  console.log('PASS split-rate Hindi receipt, exact vendor, simulated native file share and cancellation, offline edit and real PNG download')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
