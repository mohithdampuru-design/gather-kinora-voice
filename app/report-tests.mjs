import test from 'node:test';
import assert from 'node:assert/strict';
import {completionStats,reportText,plannerCopy} from './planner-report.mjs';
import {commandIntent} from './voice-commands.mjs';
import {safeReportSnapshot,deliverDailyReports,handleReports} from './report-server.mjs';
const date='2026-11-27';
test('completion warning uses today only and strictly less than half',()=>{
 const tasks=[{type:'task',date,done:true},{type:'task',date,done:false},{type:'task',date:'2026-11-28',done:false},{type:'expense',date,amount:20}];
 assert.equal(completionStats(tasks,date).percent,50);assert.equal(completionStats(tasks,date).low,false);
 tasks.push({type:'task',date,done:false});assert.equal(completionStats(tasks,date).low,true);
 assert.equal(completionStats([],date).percent,null);assert.equal(completionStats([],date).low,false);
});
test('voice commands accept all six languages without saving negated commands',()=>{
 for(const value of ['save and continue','సేవ్ చేసి కొనసాగించు','सेव करके आगे बढ़ें','ಉಳಿಸಿ ಮುಂದುವರಿಯಿರಿ','சேமித்து தொடரவும்','സേവ് ചെയ്ത് തുടരുക'])assert.equal(commandIntent(value),'save');
 for(const value of ['do not save','don’t save','not complete','save maybe'])assert.equal(commandIntent(value),'unclear');
 for(const copy of Object.values(plannerCopy))assert.equal(copy.length,36);
});
test('reports preserve spoken titles and exclude other dates from money totals',()=>{
 const output=reportText({date,items:[{type:'task',date,title:'ఇంటి ఖర్చులు',done:false},{type:'expense',date,title:'Food',amount:50},{type:'expense',date:'2026-11-26',title:'Old',amount:900}],income:[{date,amount:100}],language:'en-IN'});
 assert.match(output,/ఇంటి ఖర్చులు/);assert.match(output,/Expenses today: ₹50/);assert.match(output,/Money remaining today: ₹50/);
});
test('snapshot rejects invalid dates, excessive amounts, and private extra fields',()=>{
 assert.throws(()=>safeReportSnapshot({items:[{type:'expense',title:'test',date:'2026-02-30',amount:10}],income:[]}));
 assert.throws(()=>safeReportSnapshot({items:[],income:[{title:'test',date,amount:10000001}]}));
 const value=safeReportSnapshot({items:[{type:'task',title:'test',date,password:'secret'}],income:[]});assert.equal(value.items[0].password,undefined);
});
test('unconfigured email service never sends or claims enabled',async()=>{
 assert.deepEqual(await deliverDailyReports({},Date.now(),()=>{throw Error('must not send')}),{sent:0,setupRequired:true});
 const response=await handleReports(new Request('https://example.test/api/reports/status'),{});assert.equal((await response.json()).configured,false);
});
test('scheduler accepts only its private secret and recent schedule times',async()=>{
 const make=(key,time)=>new Request('https://example.test/api/reports/run',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({scheduledTime:time})});
 assert.equal((await handleReports(make('wrong',Date.now()),{REPORT_DISPATCH_KEY:'private-test'})).status,401);
 assert.equal((await handleReports(make('private-test',0),{REPORT_DISPATCH_KEY:'private-test'})).status,400);
 assert.equal((await handleReports(make('private-test',Date.now()),{REPORT_DISPATCH_KEY:'private-test'})).status,200);
});
test('scheduled delivery respects opt-in, time, day, and repeat protection',async()=>{
 const rows=new Map([['sub:a',JSON.stringify({uid:'a',email:'test@example.invalid',enabled:true,morning:true,evening:true,language:'en-IN',snapshot:{items:[],income:[]}})],['sub:b',JSON.stringify({uid:'b',enabled:false})]]);
 const kv={get:async(k,type)=>{const v=rows.get(k);return type==='json'&&v?JSON.parse(v):v||null},put:async(k,v)=>rows.set(k,v),list:async()=>({keys:[{name:'sub:a'},{name:'sub:b'}],list_complete:true})};
 const env={REPORTS:kv,BREVO_API_KEY:'test-only',REPORT_FROM:'sender@example.invalid',REPORTS_READY:'true'};let calls=0;
 const fetcher=async(url,options)=>{calls++;assert.equal(url,'https://api.brevo.com/v3/smtp/email');const body=JSON.parse(options.body);assert.equal(body.to[0].email,'test@example.invalid');assert.match(body.subject,/2026-11-28/);return new Response('{}',{status:201})};
 const at=Date.parse('2026-11-28T01:30:00Z');assert.equal((await deliverDailyReports(env,at,fetcher)).sent,1);assert.equal((await deliverDailyReports(env,at,fetcher)).sent,0);assert.equal(calls,1);
 assert.equal((await deliverDailyReports(env,Date.parse('2026-11-28T03:30:00Z'),fetcher)).sent,0);
});
