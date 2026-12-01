#!/usr/bin/env node
import fs from 'node:fs';
const input=process.argv[2];
if(!input){console.error('Usage: node tools/validate-resume.mjs <approved-payload.json>');process.exit(1);}
try{
 const raw=fs.readFileSync(input,'utf8'),p=JSON.parse(raw),errors=[];
 if(!p||Array.isArray(p)||typeof p!=='object')throw Error('Payload must be an object.');
 if(!p.candidate?.name?.trim())errors.push('Candidate name is required.');
 if(/REPLACE_WITH|YOUR_NAME|YOUR_EMAIL|\bTODO\b/.test(raw))errors.push('Replace all placeholders with verified facts.');
 for(const key of ['experience','projects','education','skills'])if(p[key]!==undefined&&!Array.isArray(p[key]))errors.push(key+' must be an array.');
 for(const item of p.projects||[])if(item.tech&&!/^https?:\/\//.test(item.tech))errors.push('Project tech is the project URL in this template; use an HTTP(S) link or omit it.');
 for(const item of p.experience||[])if(!item.company||!item.role||!Array.isArray(item.bullets))errors.push('Experience needs company, role and bullets.');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Payload structure checked. Candidate facts, wording approval and rendered page count still require verification.');
}catch(e){console.error(e.message);process.exitCode=1;}
