// Exercise browser storage on an isolated, in-memory origin. No network or personal data.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../diary/index.html'),'utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:780},timezoneId:'Asia/Kolkata',serviceWorkers:'block'});
  const url='https://diary.invalid/';
  await ctx.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort());
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(9000);
  const ready=async p=>{await p.waitForSelector('.day.now');await p.evaluate(()=>storageReady);await p.evaluate(()=>revisionQueue)};
  const act=a=>page.locator('[data-act="'+a+'"]').first().click();
  await page.goto(url);await ready(page);
  await act('pause');
  await page.locator('#pause .primary').click();
  await page.waitForSelector('.now.paused');
  await act('received');
  await page.waitForSelector('.now.normal');
  await act('undo');
  await page.waitForSelector('.now.paused');
  await ready(page);
  const expected=await page.evaluate(()=>localStorage.getItem(KEY));
  await page.evaluate(()=>{localStorage.removeItem(KEY);localStorage.removeItem(MIRROR)});
  await page.reload();await ready(page);
  assert.equal(await page.evaluate(()=>localStorage.getItem(KEY)),expected);
  await page.waitForSelector('.now.paused');
  await act('settings');await act('history');
  await page.waitForSelector('.copy-row');
  await page.locator('.copy-row').first().click();
  assert.match(await page.locator('.restore-note').innerText(),/₹/);
  await act('confirm');await ready(page);
  await page.waitForSelector('.now.normal');
  const second=await ctx.newPage();await second.goto(url);await ready(second);
  await second.locator('[data-act=skipToday]').click();
  await page.waitForSelector('.now.skip');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium IndexedDB reload after losing both local copies, recovery preview, paused-day correction, Undo and cross-tab updates');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
