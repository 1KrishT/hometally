const {JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../diary/index.html'),'utf8');
const {window:w}=new JSDOM(html,{url:'https://example.test/',runScripts:'dangerously',beforeParse(w){
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
}});
const run=s=>w.eval(s),el=q=>w.document.querySelector(q),act=a=>el('[data-act="'+a+'"]').click();
const submit=q=>el(q).requestSubmit();
function pause(start,end,resume=false){
 act('pause');const f=el('#pause');
 if(resume)f.elements.mode.value='resume';
 f.elements.start.value=start;f.elements.end.value=end;
 el('[value="news"]').click();submit('#pause')
}
try{
 run('today="2028-02-01";month="2028-02";render()');
 act('edit');el('.weekdays input[value="1"]').click();el('[name="rate"]').value='65';submit('#service');
 assert.equal(run('bill(active(),"2028-01").amount'),31*60);
 assert.equal(run('bill(active()).amount'),65);
 run('today="2028-02-28";render()');
 assert.equal(run('bill(active()).total'),24);
 el('[data-day="2028-02-06"]').click();act('normal');
 assert.equal(run('bill(active()).total'),25);
 act('extraToday');submit('#quantity');
 pause('2028-02-27','2028-03-03');
 assert.equal(run('active().days[today]'),1.5);
 assert.equal(run('bill(active()).total'),25.5);
 assert.equal(run('bill(data[1]).total'),26);
 assert.equal(run('bill(active(),"2028-03","2028-03-04").total'),1);
 assert.equal(run('bill(active(),"2028-03","2028-03-05").total'),1);
 assert.equal(run('bill(active(),"2028-03","2028-03-06").total'),2);
 act('undo');assert.equal(run('bill(data[1]).total'),28);
 pause('2028-02-27','2028-03-03');
 act('pay');act('method');
 pause('2028-02-27','2028-03-02',true);
 assert.equal(run('active().pauses["2028-02-29"]'),undefined);
 assert.equal(run('bill(data[1]).total'),28);
 assert.equal(run('bill(active(),"2028-03","2028-03-04").total'),3);
 const paid=run('bill(active()).amount');
 run('today="2028-03-04";month="2028-03";render()');
 act('edit');el('.weekdays input[value="1"]').click();el('[name="rate"]').value='75';submit('#service');
 assert.equal(run('bill(active(),"2028-02").amount'),paid+65);
 assert.equal(run('bill(active(),"2028-02").received'),paid);
 assert.equal(run('bill(active(),"2028-02").due'),65);
 assert.equal(run('bill(active(),"2028-01").rate'),60);
 assert.equal(run('bill(active(),"2028-03","2028-03-05").total'),4);
 assert.equal(run('bill(active(),"2028-03").rate'),75);
 run('validate(JSON.parse(localStorage.getItem(KEY)))');
 assert.throws(()=>run('const bad=defaults();bad[0].weekly={"2028-01-01":0};validate({version:1,services:bad})'));
 console.log('PASS weekly schedule, overrides, rate history, group pause over leap day, auto-resume, early return, paid protection and undo')
}finally{w.close()}
