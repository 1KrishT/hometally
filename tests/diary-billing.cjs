// Independent daily bill checks. Run with Node and jsdom installed.
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const html=require('node:fs').readFileSync(require.resolve('../diary/index.html'),'utf8');
const {window:w}=new JSDOM(html,{url:'https://example.test/hometally/diary/',runScripts:'dangerously',beforeParse(win){
 win.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 win.HTMLDialogElement.prototype.close=function(){this.open=false};
 win.HTMLElement.prototype.scrollIntoView=()=>{};
}});
const run=code=>w.eval(code),el=q=>w.document.querySelector(q);
const act=(a,root='')=>{const x=el(root+' [data-act="'+a+'"]');assert.ok(x,a);x.click()};
const type=value=>{el('#amount').value=value;el('#amount').dispatchEvent(new w.Event('input'))};
const submit=()=>el('#quantity').requestSubmit();
try{
 const bill=run('bill'),milk=run('defaults()[0]');
 let checked=0;
 for(let year=2024;year<2032;year++)for(let month=1;month<=12;month++){
  const days=new Date(Date.UTC(year,month,0)).getUTCDate();
  const m=year+'-'+String(month).padStart(2,'0');
  const key=d=>m+'-'+String(d).padStart(2,'0');
  for(let today=1;today<=days;today++){
   const rate=101+month*751,usual=[500,1000,1500,2000][today%4];
   milk.rate=rate/100;milk.qty=usual/1000;milk.days={};
   let units=0;
   for(let n=1;n<=today;n++){
    const q=n%7===0?0:n%5===0?usual+505:n%3===0?usual/2:usual;
    if(q!==usual)milk.days[key(n)]=q/1000;
    units+=q
   }
   const result=bill(milk,m,key(today));
   assert.equal(result.total,units/1000);
   assert.equal(result.amount,Math.floor((rate*units+500)/1000)/100);
   assert.equal(result.cells.filter(c=>c.q===null).length,days-today);
   assert.equal(result.skip.length,Math.floor(today/7));
   checked++
  }
 }
 assert.equal(run('charge(1.005,1)'),1.01);
 assert.equal(run('money(2793.1)'),'₹2,793.10');
 assert.equal(run('money(3000-2793.1)'),'₹206.90');
 assert.equal(run('money(3000)'),'₹3,000');
 run('today="2028-02-29";month="2028-02";render()');
 el('.day.now').click();act('short');
 assert.match(el('.day-total').textContent,/0.5 लीटर · ₹30/);
 type(1);submit();assert.ok(el('dialog').open);
 type(0);submit();assert.ok(el('dialog').open);
 type(0.25);el('[data-by="0.25"]').click();submit();
 assert.equal(run('bill(active()).amount'),1710);
 assert.equal(el('.now small').textContent,'−0.5');
 assert.match(run('billText(receiptLines(active(),bill(active())))'),/कम आया.*−0.5 लीटर/);
 act('undo');assert.equal(run('bill(active()).amount'),1740);
 act('extraToday');el('[data-by="0.5"]').click();assert.match(el('.day-total').textContent,/2 लीटर · ₹120/);submit();
 assert.equal(run('bill(active()).amount'),1800);
 act('pay');act('method');el('.day.now').click();act('short');submit();act('close');
 assert.equal(run('bill(active()).amount'),1800);assert.ok(el('.paid'));
 el('.day.now').click();act('short');submit();act('confirm');assert.equal(run('bill(active()).amount'),1710);
 act('undo');assert.ok(el('.paid'));assert.equal(run('bill(active()).amount'),1800);
 run('month="2028-03";today="2028-03-01";render()');
 el('.now').click();act('short');act('day','dialog');act('skip');
 assert.equal(run('bill(active()).amount'),0);
 act('prev');assert.equal(run('bill(active()).amount'),1800);
 assert.equal(run('shift("2027-08-31",6)'),'2028-02-29');
 assert.equal(run('shift("2028-08-31",6)'),'2029-02-28');
 console.log('PASS',checked,'daily totals, short and extra milk, rounding, paid correction, cancellation, Undo and month rollover');
}finally{w.close()}
