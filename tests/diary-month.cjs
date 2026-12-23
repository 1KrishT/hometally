const {JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../diary/index.html'),'utf8');
const {window:w}=new JSDOM(html,{url:'https://example.test/',runScripts:'dangerously',beforeParse(w){
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
}});
const run=s=>w.eval(s),el=q=>w.document.querySelector(q),act=a=>el('[data-act="'+a+'"]').click();
const submit=q=>el(q).requestSubmit();
const click=q=>el(q).click();
const list=(action,id='')=>click('dialog [data-act="'+action+'"]'+(id?'[data-id="'+id+'"]':''));
const input=(field,val)=>el('[name="'+field+'"]').value=val;
const totals=()=>Array.from(w.document.querySelectorAll('.ledger-totals strong'),node=>node.textContent);
try{
 run('today="2028-03-03";month="2028-03";render()');
 act('en');
 assert.match(el('.month-strip').textContent,/3 due, 0 paid/);
 act('overview');assert.deepEqual(totals(),['₹3,195','₹0']);
 assert.equal(el('.bill-row[data-id=water] small').textContent,'Nothing due');
 assert.equal(el('[data-act=list-pay][data-id=water]'),null);
 assert.equal(el('.bill-row[data-id=wifi]'),null);
 list('overview');assert.match(el('#heading').textContent,/February 2028/);
 assert.deepEqual(totals(),['₹4,885','₹0']);
 list('list-pay','news');assert.match(el('.payment-detail').textContent,/Newspaper.*February.*145/);
 assert.equal(el('.cutoff'),null);
 list('overview');assert.equal(run('data[1].paid["2028-02"]'),undefined);
 list('list-pay','news');click('[data-method=UPI]');
 assert.equal(run('month'), '2028-03');assert.equal(run('active().id'),'milk');
 assert.equal(run('data[1].paid["2028-02"].method'),'UPI');
 assert.equal(run('data[1].paid["2028-03"]'),undefined);
 assert.equal(run('data[0].paid["2028-02"]'),undefined);
 assert.deepEqual(totals(),['₹4,740','₹145']);
 list('list-undo');assert.deepEqual(totals(),['₹4,885','₹0']);
 list('open-bill','water');
 assert.equal(run('month'),'2028-02');assert.equal(el('[data-act=pay]'),null);
 assert.match(run('billText(receiptLines(active(),bill(active())))'),/Nothing due/);
 act('today');act('one');assert.match(el('.month-strip').textContent,/4 due/);act('undo');
 click('nav [data-id=maid]');act('leave-today');assert.equal(run('bill(active()).skip.length'),1);
 act('leave-today');assert.equal(run('bill(active()).skip.length'),0);
 act('overview');
 for(const id of ['milk','maid','news']){
  list('list-pay',id);
  if(id==='milk')assert.ok(el('.cutoff'));
  click('[data-method=Cash]')
 }
 assert.deepEqual(totals(),['₹0','₹3,195']);list('close');
 assert.ok(el('.month-strip.settled'));assert.equal(run('data[2].paid[month]'),undefined);
 act('leave-today');assert.ok(el('[data-act=confirm]'));list('close');
 assert.ok(run('active().paid[month]'));
 act('new');input('en','Bread');input('rate','18.50');assert.equal(el('[name=first]').value,'2028-03-03');
 submit('#service');assert.equal(run('bill(active()).amount'),18.5);
 assert.equal(run('bill(active(),"2028-02").total'),0);
 act('edit');input('first','2028-02-28');submit('#service');
 assert.equal(run('bill(active(),"2028-02").amount'),37);
 act('prev');act('pay');act('method');
 act('edit');input('first','2028-03-02');submit('#service');
 assert.equal(run('bill(active()).amount'),37);
 assert.match(run('billText(receiptLines(active(),bill(active())))'),/Counting from.*28 Feb/);
 act('today');assert.equal(run('bill(active()).amount'),37);
 click('[data-day="2028-03-01"]');act('normal');assert.equal(run('bill(active()).amount'),55.5);
 assert.throws(()=>run('const badStart=defaults();badStart[0].first="2028-02-30";validate({version:1,services:badStart})'));
 console.log('PASS previous-month payment, cancellation, Undo, ₹0 bills, leap day, start dates, manual overrides, leave and paid history')
}finally{w.close()}
