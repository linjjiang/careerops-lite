#!/usr/bin/env node
import fs from 'node:fs/promises';
const settings=JSON.parse(await fs.readFile(new URL('../settings.json',import.meta.url),'utf8'));
const base='http://127.0.0.1:'+(process.env.PORT||settings.port||4321);
const [command,id,arg,...flags]=process.argv.slice(2);
const usage='Commands: list | add <job.json> | decision <id> pursue|maybe|skip | order <id> <position> | checkpoint <id> <file.json> | stage <id> <0-4> true|false --confirmed | outcome <id> Rejected|Offer|Withdrawn|Closed --confirmed';
async function get(route){const r=await fetch(base+route);if(!r.ok)throw Error('Cannot read dashboard: '+r.status);return r;}
try{
 if(!['list','add','decision','order','checkpoint','stage','outcome'].includes(command))throw Error(usage);
 const current=await(await get('/api/jobs')).json();
 if(command==='list'){console.log(JSON.stringify(current,null,2));process.exit(0);}
 let change;
 if(command==='add')change={kind:'jobs',action:'create',fields:JSON.parse(await fs.readFile(id,'utf8'))};
 else{
  if(!current.jobs.some(j=>j.id===id))throw Error('Job ID not found. Read list first.');
  if(command==='decision')change={id,field:'userDecision',value:arg};
  if(command==='order')change={id,field:'applicationOrder',value:Number(arg)};
  if(command==='checkpoint')change={id,field:'checkpoint',value:JSON.parse(await fs.readFile(arg,'utf8'))};
  if(command==='stage'){
   if(!flags.includes('--confirmed')||!['true','false'].includes(flags[0])||!Number.isInteger(Number(arg))||Number(arg)<0||Number(arg)>4)throw Error(usage);
   change={id,stage:Number(arg),checked:flags[0]==='true',confirmed:true};
  }
  if(command==='outcome'){
   if(!flags.includes('--confirmed'))throw Error('Explicit confirmation required. '+usage);
   change={id,field:'outcome',value:arg,confirmed:true};
  }
 }
 const token=(await(await get('/')).text()).match(/const token='([^']+)'/)?.[1];
 const r=await fetch(base+'/api/update',{method:'POST',headers:{Origin:base,'X-Job-Token':token,'Content-Type':'application/json'},body:JSON.stringify({version:current.version,...change})});
 const result=await r.json();if(!r.ok)throw Error(result.error);
 const verified=await(await get('/api/jobs')).json();
 if(verified.version!==result.version)throw Error('Saved, but data changed before readback. Read list and reconcile.');
 console.log(JSON.stringify({saved:true,verified:true,version:verified.version,jobs:verified.jobs.map(j=>({id:j.id,company:j.company,role:j.role,category:j.reviewCategory,state:j.reviewState,next:j.next}))},null,2));
}catch(e){console.error(e.cause?.code==='ECONNREFUSED'?'Start the dashboard with npm start first.':e.message);process.exitCode=1;}
