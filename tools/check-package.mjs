#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const problems=[];let count=0;
async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){
 const p=path.join(dir,e.name),rel=path.relative(root,p);
 if(dir===root&&e.name==='.git'&&e.isDirectory())continue;
 if(e.isSymbolicLink()){problems.push('Symlink: '+rel);continue;}
 if(e.isDirectory()){if(['node_modules','.git','.backups','Application','output','writing-samples'].includes(e.name))problems.push('Private/generated directory: '+rel);else await walk(p);continue;}
 count++;
 if(e.name.startsWith('.env')||/\.(bak|pending|pdf|xlsx|docx|log)$/.test(e.name)||e.name==='.DS_Store')problems.push('Unexpected private/generated file: '+rel);
 const text=await fs.readFile(p,'utf8');
 if(/(?:\/Users\/|\/home\/)\w/.test(text))problems.push('Absolute home path: '+rel);
 if(/chatgpt\.com\/space\/page_[a-z0-9]+/i.test(text))problems.push('Personal cloud page: '+rel);
 if(/-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/.test(text))problems.push('Private key: '+rel);
}}
await walk(root);
const data=JSON.parse(await fs.readFile(path.join(root,'data/jobs.json'),'utf8'));
if(data.schemaVersion!==4||data.jobs.length||data.outreach.length||data.history.length)problems.push('Starter records must be empty.');
const settings=JSON.parse(await fs.readFile(path.join(root,'settings.json'),'utf8'));
if(settings.workLogUrl||settings.timeZone)problems.push('Starter settings must not carry personal log/timezone choices.');
if(!(await fs.readFile(path.join(root,'career-ops/cv.md'),'utf8')).includes('REPLACE_WITH_VERIFIED_RESUME'))problems.push('Candidate CV was personalized.');
if(!(await fs.readFile(path.join(root,'career-ops/modes/_profile.md'),'utf8')).includes('NOT_CONFIGURED'))problems.push('Candidate profile was personalized.');
for(const file of ['README.md','AGENTS.md','career-ops/LICENSE','job-search-manager/server.mjs','settings.json'])await fs.access(path.join(root,file));
if(problems.length){console.error(problems.join('\n'));process.exitCode=1}else console.log(`Clean starter checks passed: ${count} files; empty records, blank profile, no forbidden runtime/private files. This check does not sanitize an already-used workspace.`);
