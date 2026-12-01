import http from 'node:http';
import {decorateEvaluations} from './evaluation.mjs';
import {validateEvaluationRecord} from './evaluation-record.mjs';
import {done,migrateFocus,queue,active,applied,phase,nextAction,moveTo as moveOrder} from './focus.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(dir);
const settings=JSON.parse(await fs.readFile(path.join(root,'settings.json'),'utf8'));
const timeZone=settings.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
new Intl.DateTimeFormat('en',{timeZone}).format(new Date());
const port=Number(process.env.PORT||settings.port||4321),origin=`http://127.0.0.1:${port}`,token=crypto.randomBytes(24).toString('hex');
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Use a valid port in settings.json.');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const dataFile=process.env.JOB_MANAGER_DATA||path.join(root,'data/jobs.json');
const workLogUrl=settings.workLogUrl||'/log';
if(settings.workLogUrl&&!/^https?:\/\//.test(settings.workLogUrl))throw Error('workLogUrl must be an HTTP(S) URL.');
let busy=false;
const next=nextAction;
async function snapshot(){const raw=await fs.readFile(dataFile);const data=migrateFocus(JSON.parse(raw));data.version=hash(raw);for(const j of data.jobs){j.next=next(j);j.list=applied(j)?'applied':active(j)?'queue':'history';}decorateEvaluations(data.jobs,new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));return data;}
async function initialize(){
 await fs.mkdir(path.dirname(dataFile),{recursive:true});
 try{await fs.writeFile(dataFile,JSON.stringify({schemaVersion:4,jobs:[],outreach:[],history:[]}),{flag:'wx'})}catch(e){if(e.code!=='EEXIST')throw e;}
}
function normalizeUrl(value){
 const u=new URL(value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Use a public HTTP(S) job URL.');
 u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k)||['source','ref','referrer'].includes(k))u.searchParams.delete(k);
 u.searchParams.sort();u.pathname=u.pathname.replace(/\/$/,'')||'/';return u.href;
}
function timestamp(instant=new Date()){const local=new Intl.DateTimeFormat('sv-SE',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(instant).replace(' ','T');return new Date(local+'Z').getTime()/86400000+25569;}
const stages=['Evaluation','Resume','Outreach','Application','Interview','Outcome'];
const outreachStages=['Sent connect','Connected','Sent follow-up (questions)','Coffee chat invite'];
const priorityValues=['High','Low','Maybe','Skip','Rejected'];
const textFields={notes:'H',whyApply:'I',notesLink:'R',nextActionText:true};
const contactFields={contact:'A',role:'B',whyContact:'C',commonGround:'D',questions:'E',message:'F',contactLink:'K',jobId:'L'};
function validateText(key,value){if(typeof value!=='string'||value.length>20000)throw Error('Text must be under 20,000 characters.');if(['notesLink','contactLink'].includes(key)&&value){let url;try{url=new URL(value)}catch{throw Error('Use a complete https:// link or project file:// link.')}if(!['https:','http:',...(key==='notesLink'?['file:']:[])].includes(url.protocol))throw Error('Unsupported link type.');if(url.protocol==='file:'&&!fileURLToPath(url).startsWith(root+path.sep))throw Error('Local notes must be inside the job-search project.');}return value;}
async function update(body){
 if(busy)throw Object.assign(Error('Another save is running. Please retry.'),{status:409});busy=true;
 try{
 const before=await fs.readFile(dataFile);if(hash(before)!==body.version)throw Object.assign(Error('Data has changed. Reload before saving.'),{status:409});
 if(body.confirmedAt&&body.confirmedDate)throw Error('Use a date or timestamp, not both.');
 let recorded=timestamp(),hasTime=true;
 if(body.confirmedAt){
  if(typeof body.confirmedAt!=='string'||!/(Z|[+-]\d{2}:\d{2})$/.test(body.confirmedAt)||!Number.isFinite(Date.parse(body.confirmedAt))||Date.parse(body.confirmedAt)>Date.now())throw Error('Use a valid non-future timestamp with timezone.');
  recorded=timestamp(new Date(body.confirmedAt));
 }
 if(body.confirmedDate){
  const date=body.confirmedDate;
  const today=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>today)throw Error('Use a valid non-future date.');
  recorded=Date.parse(date)/86400000+25569;hasTime=false;
 }
 const data=migrateFocus(JSON.parse(before)),contact=body.kind==='outreach',create=body.action==='create',records=contact?data.outreach:data.jobs;
 const record=create?{id:(contact?'contact-':'job-')+crypto.randomUUID(),row:Math.max(6,...records.map(r=>r.row||0))+1,...(contact?{}:{pursue:false,priority:'',notes:'',whyApply:'',notesLink:'',outcome:'',summary:''}),stages:Array(contact?4:6).fill('☐'),timed:Array(contact?4:6).fill(false)}:records.find(r=>r.id===body.id);if(!record)throw Error('Record not found.');
 const changes=[];const put=(key,value)=>{changes.push({field:key,previous:record[key]??'',value});record[key]=value;};
 if(create&&!contact){
 const fields=body.fields||{};
 if(Object.keys(fields).some(k=>!['company','role','url','location'].includes(k)))throw Error('Unsupported job field.');
 for(const k of ['company','role','url'])if(typeof fields[k]!=='string'||!fields[k].trim())throw Error('Company, role and original URL are required.');
 const normalized=normalizeUrl(fields.url);
 const existing=data.jobs.find(j=>{try{return normalizeUrl(j.url)===normalized}catch{return false}});
 if(existing)return snapshot();
 for(const k of ['company','role','url','location'])put(k,validateText(k,fields[k]||''));
 put('normalizedUrl',normalized);data.jobs.push(record);
 }
 else if(create||body.fields){const allowed=contact?contactFields:textFields,fields=body.fields||{};if(!Object.keys(fields).length)throw Error('No changes.');if((create||fields.contact!==undefined)&&contact&&!fields.contact?.trim())throw Error('Enter a contact name.');for(const [key,value]of Object.entries(fields)){if(!Object.hasOwn(allowed,key))throw Error('Unknown field.');const validated=validateText(key,value);if(key==='nextActionText'){put('nextAction',validated.trim()?{text:validated,phase:phase(record),updatedAt:new Date().toISOString()}:null);}else put(key,validated);}if(create){for(const key of Object.keys(allowed))record[key]??='';records.push(record);}}
 else if(!contact&&body.field==='checkpoint'){
 const v=body.value||{};if(Object.keys(v).some(k=>!['text','handoffPath','companyBriefPath','availability'].includes(k)))throw Error('Unsupported checkpoint field.');
 const meta={...record.careerOps};
 for(const k of ['handoffPath','companyBriefPath'])if(v[k]){
  const p=await fs.realpath(path.resolve(root,v[k]));
  if(!p.startsWith(root+path.sep)||!['.md','.txt'].includes(path.extname(p))||!(await fs.stat(p)).isFile())throw Error('Checkpoint files must be saved Markdown/text inside this project.');
  meta[k]=path.relative(root,p);
  if(k==='companyBriefPath')put('briefPath',path.relative(root,p));
 }
 if(v.availability){
  const a=v.availability;
  if(!['open','closed','unavailable','not_listed'].includes(a.status)||!/^https?:\/\//.test(a.source||'')||!Number.isFinite(Date.parse(a.verifiedAt))||!a.note?.trim())throw Error('Availability needs status, source, verification date and evidence note.');
  meta.availability=a;
 }
 put('careerOps',meta);
 if(v.text!==undefined)put('nextAction',{text:validateText('text',v.text),phase:phase(record),updatedAt:new Date().toISOString()});
 }
 else if(!contact&&body.field==='evaluation'){
 const assessment=validateEvaluationRecord(body.value);
 const report=await fs.realpath(path.resolve(root,assessment.evaluationPath));
 if(!report.startsWith(root+path.sep))throw Error('Evaluation report must be inside the project.');
 if(!(await fs.stat(report)).isFile())throw Error('Evaluation report must be a saved file.');
 put('careerOps',{...record.careerOps,...assessment});
 if(!done(record.stages[0])){put('stages',record.stages.map((v,i)=>i===0?timestamp():v));put('timed',record.timed.map((v,i)=>i===0?true:v));}
 }
 else if(!contact&&body.field==='userDecision'){
 if(!['pursue','maybe','skip'].includes(body.value))throw Error('Choose pursue, maybe or skip.');
 if(applied(record))throw Error('An applied role stays in Applied. Record its outcome instead.');
 if(body.value==='pursue'&&(record.outcome||record.priority==='Rejected'||record.careerOps?.availability?.status==='closed'))throw Error('Resolve the recorded outcome or closure before pursuing.');
 const wasPursuing=record.pursue;put('userDecision',body.value);put('pursue',body.value==='pursue');
 if(body.value==='pursue'&&!wasPursuing)put('applicationOrder',Math.max(0,...queue(data.jobs).filter(j=>j.id!==record.id).map(j=>j.applicationOrder||0))+1);
 }
 else if(!contact&&body.field==='pursue'){
 if(typeof body.value!=='boolean')throw Error('Pursue must be true or false.');
 if(body.value&&(record.outcome||record.priority==='Rejected'||record.careerOps?.availability?.status==='closed'))throw Error('Clear the recorded outcome before pursuing again.');
 put('pursue',body.value);
 put('userDecision',body.value?'pursue':'maybe');
 if(body.value&&!applied(record))put('applicationOrder',Math.max(0,...queue(data.jobs).filter(j=>j.id!==record.id).map(j=>j.applicationOrder||0))+1);
 }
 else if(!contact&&body.field==='applicationOrder'){
 const previous=new Map(data.jobs.map(j=>[j.id,j.applicationOrder??null]));moveOrder(data.jobs,record.id,body.value);
 for(const j of data.jobs)if(previous.get(j.id)!==(j.applicationOrder??null))changes.push({id:j.id,field:'applicationOrder',previous:previous.get(j.id),value:j.applicationOrder});
 }
 else if(!contact&&body.field==='outcome'){
 if(body.confirmed!==true)throw Error('Confirm the actual outcome before recording it.');
 if(!['','Rejected','Offer','Withdrawn','Closed'].includes(body.value))throw Error('Invalid outcome.');
 if(body.value==='Rejected'&&record.outcome!=='Rejected')put('priorityBeforeOutcome',record.priority==='Rejected'?'':record.priority);
 const wasRejected=record.outcome==='Rejected';put('outcome',body.value);
 if(body.value==='Rejected')put('priority','Rejected');else if(wasRejected&&record.priority==='Rejected')put('priority',record.priorityBeforeOutcome||'');
 put('stages',record.stages.map((v,i)=>i===5?(body.value?recorded:'☐'):v));put('timed',record.timed.map((v,i)=>i===5?!!body.value&&hasTime:v));
 }else{if((contact||body.stage>=2)&&body.confirmed!==true)throw Error('User confirmation is required for external stages.');const labels=contact?outreachStages:stages;if(!Number.isInteger(body.stage)||body.stage<0||body.stage>=labels.length||typeof body.checked!=='boolean')throw Error('Invalid stage.');if(!contact&&body.stage===5)throw Error('Choose an outcome instead of a generic checkbox.');put('stages',record.stages.map((v,i)=>i===body.stage?(body.checked?recorded:'☐'):v));put('timed',record.timed.map((v,i)=>i===body.stage?body.checked&&hasTime:v));}
 data.history??=[];data.history.push({at:new Date().toISOString(),id:record.id,source:body.field==='evaluation'?'Structured CareerOps evaluation':'User selection in local webpage',changes});delete data.version;
 const pending=dataFile+'.pending';await fs.writeFile(pending,JSON.stringify(data));if(hash(await fs.readFile(dataFile))!==body.version){await fs.rm(pending);throw Object.assign(Error('Data changed while saving. Reload.'),{status:409});}
 await fs.writeFile(dataFile+'.bak',before);await fs.rename(pending,dataFile);return snapshot();
 }finally{busy=false}
}
const server=http.createServer(async(req,res)=>{
 const send=(status,value,type='application/json')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(type==='application/json'?JSON.stringify(value):value)};
 try{
  if(req.headers.host!==`127.0.0.1:${port}`)return send(403,{error:'Local access only.'});
  const url=new URL(req.url,origin);
  if(req.method==='GET'&&url.pathname==='/')return send(200,(await fs.readFile(path.join(dir,'index.html'),'utf8')).replace('__TOKEN__',token).replace('__WORK_LOG_URL__',workLogUrl.replaceAll('&','&amp;').replaceAll('\"','&quot;')).replace('__TIME_ZONE__',timeZone),'text/html; charset=utf-8');
  if(req.method==='GET'&&url.pathname==='/api/jobs')return send(200,await snapshot());
  if(req.method==='GET'&&url.pathname==='/log'){
   if(settings.workLogUrl){res.writeHead(302,{'Location':settings.workLogUrl,'Cache-Control':'no-store'});return res.end();}
   return send(200,await fs.readFile(path.join(root,'log/todo.md'),'utf8'),'text/plain; charset=utf-8');
  }
  if(req.method==='GET'&&url.pathname==='/download'){res.writeHead(200,{'Content-Type':'application/json','Content-Disposition':'attachment; filename=jobs-backup.json','Cache-Control':'no-store'});return res.end(await fs.readFile(dataFile));}
  if(req.method==='GET'&&['/brief','/notes','/evaluation'].includes(url.pathname)){
   const job=(await snapshot()).jobs.find(j=>j.id===url.searchParams.get('id'));
   let link=url.pathname==='/brief'?job?.briefPath:job?.notesLink;
   if(url.pathname==='/brief'&&link&&!link.startsWith('file://'))link=pathToFileURL(path.resolve(root,link)).href;
   if(url.pathname==='/evaluation'){const p=job?.careerOps?.evaluationPath;if(p)link=p.startsWith('file://')?p:pathToFileURL(path.resolve(root,p)).href;}
   if(!link?.startsWith('file://'))return send(404,{error:'No saved project file.'});
   const p=await fs.realpath(fileURLToPath(link));if(!p.startsWith(root+path.sep)||!['.md','.txt'].includes(path.extname(p)))return send(403,{error:'Only project Markdown/text notes can be opened here.'});return send(200,await fs.readFile(p,'utf8'),'text/plain; charset=utf-8');
  }
  if(req.method==='POST'&&url.pathname==='/api/update'){
   if(req.headers.origin!==origin||req.headers['x-job-token']!==token)return send(403,{error:'Invalid request origin.'});
   let body='';for await(const chunk of req){body+=chunk;if(body.length>150000)return send(413,{error:'Request too large.'});}
   return send(200,await update(JSON.parse(body)));
  }
  send(404,{error:'Not found.'});
 }catch(e){send(e.status||400,{error:e.message});}
});
await initialize();
const original=await fs.readFile(dataFile),initial=JSON.parse(original);
if(initial.schemaVersion!==4){
 migrateFocus(initial);initial.history??=[];initial.history.push({at:new Date().toISOString(),source:'Approved focused workflow migration',changes:['Added pursue and applicationOrder; preserved historical priorities, notes and stage dates']});
 await fs.writeFile(dataFile+'.pre-focus-v3.bak',original,{flag:'wx'}).catch(e=>{if(e.code!=='EEXIST')throw e;});
 const pending=dataFile+'.migration-pending';await fs.writeFile(pending,JSON.stringify(initial));
 if(hash(await fs.readFile(dataFile))!==hash(original)){await fs.rm(pending);throw Error('Data changed during migration; restart to retry.');}
 await fs.rename(pending,dataFile);
}
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port already in use. Change port in settings.json and restart.':e.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>console.log(`Job manager: ${origin}`));
