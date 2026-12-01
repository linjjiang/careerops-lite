import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import http from 'node:http';
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const run=promisify(execFile);
async function freePort(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;}
async function start(root,port){
 const child=spawn(process.execPath,['job-search-manager/server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),JOB_MANAGER_DATA:path.join(root,'data/jobs.json')},stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{child.kill();reject(Error('Server startup timed out'))},10000);child.stdout.once('data',()=>{clearTimeout(timer);resolve()});child.stderr.once('data',d=>{clearTimeout(timer);reject(Error(String(d)))});child.once('exit',c=>{clearTimeout(timer);reject(Error('Server exited '+c))});});return child;
}
async function stop(child){if(child.exitCode!==null)return;await new Promise(r=>{child.once('exit',r);child.kill()});}
test('fresh package supports intake, evaluation, user decisions, confirmations, durable saves and local security',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'careerops-lite-'));
 await fs.cp(source,root,{recursive:true,filter:p=>!p.split(path.sep).includes('node_modules')});
 await fs.writeFile(path.join(root,'data/jobs.json'),JSON.stringify({schemaVersion:4,jobs:[],outreach:[],history:[]}));
 await fs.writeFile(path.join(root,'settings.json'),JSON.stringify({timeZone:'Europe/Paris',workLogUrl:''}));
 const port=await freePort(),base='http://127.0.0.1:'+port;let child;
 try{
 child=await start(root,port);
 const html=await(await fetch(base)).text();assert.match(html,/Add job/);assert.match(html,/Dates in Europe\/Paris/);assert.doesNotMatch(html,/__TOKEN__|__WORK_LOG_URL__|__TIME_ZONE__/);
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new Function(script);
 const token=html.match(/const token='([^']+)'/)[1];let data=await(await fetch(base+'/api/jobs')).json();assert.equal(data.jobs.length,0);
 const post=(body,headers={})=>fetch(base+'/api/update',{method:'POST',headers:{Origin:base,'X-Job-Token':token,'Content-Type':'application/json',...headers},body:JSON.stringify({version:data.version,...body})});
 const save=async body=>{const r=await post(body),v=await r.json();assert.equal(r.status,200,JSON.stringify(v));data=v;return data;};
 assert.equal((await post({},{Origin:'https://example.com'})).status,403);
 assert.equal((await post({},{'X-Job-Token':'wrong'})).status,403);
 const hostileHost=await new Promise((resolve,reject)=>{http.get(base,{headers:{Host:'evil.example'}},r=>{r.resume();resolve(r.statusCode)}).on('error',reject)});assert.equal(hostileHost,403);
 assert.match(await(await fetch(base+'/log')).text(),/Job-search to-do log/);
 const fields={company:'Example Research',role:'Research Engineer',url:'https://example.com/jobs/42?utm_source=test',location:'Remote'};
 assert.equal((await post({action:'create',fields:{...fields,url:'javascript:alert(1)'}})).status,400);
 await save({action:'create',fields});const id=data.jobs[0].id;assert.equal(data.jobs[0].pursue,false);assert.equal(data.jobs[0].reviewCategory,null);
 await save({action:'create',fields:{...fields,url:'https://example.com/jobs/42#top'}});assert.equal(data.jobs.length,1);assert.equal(data.jobs[0].id,id);
 const stale=data.version;await save({id,fields:{notes:'Preserve my words',whyApply:'My reason'}});
 assert.equal((await post({id,version:stale,fields:{notes:'Stale overwrite'}})).status,409);
 await fs.mkdir(path.join(root,'Application/Example--Role'),{recursive:true});
 for(const file of ['evaluation.md','company-brief.md','handoff.md'])await fs.writeFile(path.join(root,'Application/Example--Role',file),'# Fictional test evidence\n');
 const assessment=JSON.parse(await fs.readFile(path.join(root,'job-search-manager/evaluation-template.json'),'utf8'));
 Object.assign(assessment,{recommendation:'pursue',suggestedOrder:1,evaluatedAt:new Date().toISOString(),evaluationPath:'Application/Example--Role/evaluation.md'});assessment.evaluation.recommendationReason='Assessment: test match; not a real posting.';
 await save({id,field:'evaluation',value:assessment});assert.equal(data.jobs[0].pursue,false);assert.equal(data.jobs[0].reviewCategory,'pursue');assert.equal(data.jobs[0].reviewState,'suggested');assert.equal(typeof data.jobs[0].stages[0],'number');assert.equal(data.jobs[0].stages[3],'☐');
 assert.equal((await post({id,field:'evaluation',value:{...assessment,evaluationPath:'../outside.md'}})).status,400);
 assert.equal((await post({id,field:'evaluation',value:{...assessment,evaluationPath:'missing.md'}})).status,400);
 await save({id,field:'userDecision',value:'pursue'});assert.equal(data.jobs[0].reviewState,'focus');
 await save({action:'create',fields:{...fields,url:'https://example.com/jobs/99'}});const second=data.jobs[1].id;
 await save({id:second,field:'userDecision',value:'pursue'});await save({id:second,field:'applicationOrder',value:1});assert.equal(data.jobs[1].applicationOrder,1);
 await save({id,field:'checkpoint',value:{text:'Review approved wording',handoffPath:'Application/Example--Role/handoff.md',companyBriefPath:'Application/Example--Role/company-brief.md'}});
 assert.equal(data.jobs[0].next,'Review approved wording');assert.match(await(await fetch(base+'/brief?id='+id)).text(),/Fictional test evidence/);
 assert.equal((await post({id,stage:3,checked:true})).status,400);
 await save({id,stage:3,checked:true,confirmed:true,confirmedDate:'2020-01-15'});assert.equal(data.jobs[0].reviewState,'applied');assert.equal(data.jobs[0].timed[3],false);assert.notEqual(data.jobs[0].next,'Review approved wording');
 assert.equal((await post({id,field:'userDecision',value:'skip'})).status,400);
 const protectedBefore=structuredClone(data.jobs[0]);await save({id,field:'evaluation',value:{...assessment,recommendation:'skip'}});
 for(const key of ['notes','whyApply','pursue','applicationOrder','userDecision','stages','timed','nextAction'])assert.deepEqual(data.jobs[0][key],protectedBefore[key],key);
 assert.equal((await post({id,field:'outcome',value:'Rejected'})).status,400);
 await save({id,field:'outcome',value:'Rejected',confirmed:true});assert.equal(data.jobs[0].reviewState,'applied');
 await save({kind:'outreach',action:'create',fields:{contact:'Example Person',message:'Draft, not sent'}});const contact=data.outreach[0].id;assert.equal(data.outreach[0].stages[0],'☐');
 assert.equal((await post({kind:'outreach',id:contact,stage:0,checked:true})).status,400);
 await save({kind:'outreach',id:contact,stage:0,checked:true,confirmed:true,confirmedAt:'2020-01-15T12:00:00Z'});assert.equal(data.outreach[0].timed[0],true);
 assert.equal((await post({id:second,stage:3,checked:true,confirmed:true,confirmedDate:'2099-01-01'})).status,400);
 const downloaded=await(await fetch(base+'/download')).json();assert.equal(downloaded.jobs[0].notes,'Preserve my words');assert.ok(downloaded.history.length>10);assert.ok(await fs.stat(path.join(root,'data/jobs.json.bak')));
 const payload=path.join(root,'assessment.json');await fs.writeFile(payload,JSON.stringify(assessment));
 const cli=await run(process.execPath,['job-search-manager/save-evaluation.mjs',id,payload,data.version],{cwd:root,env:{...process.env,PORT:String(port)}});assert.equal(JSON.parse(cli.stdout).verified,true);
 const list=await run(process.execPath,['tools/job.mjs','list'],{cwd:root,env:{...process.env,PORT:String(port)}});assert.equal(JSON.parse(list.stdout).jobs.length,2);
 await stop(child);child=await start(root,port);const reopened=await(await fetch(base+'/api/jobs')).json();assert.equal(reopened.jobs[0].notes,'Preserve my words');assert.equal(reopened.jobs[0].reviewState,'applied');
 }finally{if(child)await stop(child);await fs.rm(root,{recursive:true,force:true});}
});
test('example payload is explicitly rejected until personalized',async()=>{
 await assert.rejects(run(process.execPath,['tools/validate-resume.mjs','examples/resume-shape.json'],{cwd:source}),/Replace all placeholders/);
});
