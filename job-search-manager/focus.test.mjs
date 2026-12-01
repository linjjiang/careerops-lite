import {test} from 'node:test';
import assert from 'node:assert/strict';
import {migrateFocus,queue,applied,nextAction,moveTo,pursuing} from './focus.mjs';

const job=(id,priority,stages={})=>({id,row:Number(id.slice(1))+6,priority,notes:'My original notes',stages:Array.from({length:6},(_,i)=>stages[i]??'☐'),timed:Array(6).fill(false)});

test('migration preserves decisions and evidence; recommendations never become pursue',()=>{
 const d={jobs:[job('j1','Low'),job('j2','High'),job('j3','Maybe'),job('j4','Skip'),job('j5','High',{3:46328}),job('j6','Rejected',{3:'✓'})],history:[]};
 d.jobs[2].recommendation='pursue'; const old=structuredClone(d);migrateFocus(d);
 assert.deepEqual(queue(d.jobs).map(x=>x.id),['j2','j1']);
 assert.deepEqual(d.jobs.filter(applied).map(x=>x.id),['j5','j6']);
 assert.equal(pursuing(d.jobs[2]),false);
 for(let i=0;i<d.jobs.length;i++)for(const key of ['notes','stages','timed','priority'])assert.deepEqual(d.jobs[i][key],old.jobs[i][key]);
 const once=structuredClone(d);migrateFocus(d);assert.deepEqual(d,once);
});
test('manual queue order survives migration and excludes closed and submitted jobs',()=>{
 const d={jobs:[job('j1','High'),job('j2','Low'),job('j3','High',{3:'✓'}),job('j4','High')]};d.jobs[3].outcome='Closed';migrateFocus(d);
 moveTo(d.jobs,'j2',1);assert.deepEqual(queue(d.jobs).map(j=>j.id),['j2','j1']);
 migrateFocus(d);assert.deepEqual(queue(d.jobs).map(j=>j.id),['j2','j1']);
 assert.throws(()=>moveTo(d.jobs,'j3',1));assert.throws(()=>moveTo(d.jobs,'j1',0));
 assert.throws(()=>moveTo(d.jobs,'j1',1.5));
});
test('specific blockers override broad stages but stop once that phase changes',()=>{
 const j=job('j1','High',{0:'✓'});j.pursue=true;
 j.nextAction={text:'Approve the proposed Stony Brook shortening',phase:'resume'};
 assert.equal(nextAction(j),j.nextAction.text);
 j.stages[1]='✓';assert.notEqual(nextAction(j),j.nextAction.text);
 j.nextAction={text:'Review portfolio and cover letter drafts',phase:'application'};
 assert.equal(nextAction(j),j.nextAction.text);
 j.stages[3]='✓';assert.notEqual(nextAction(j),j.nextAction.text);
 j.outcome='Rejected';assert.equal(nextAction(j),'Rejected');
});
test('verified closure overrides old preparation; unavailable links are not inferred closed',()=>{
 const closed=job('j1','High',{0:'✓',1:'✓'});closed.careerOps={availability:{status:'closed',checkedAt:'2026-11-07'}};closed.nextAction={phase:'application',text:'Review an old draft'};
 const unknown=job('j2','Low',{0:'✓'});unknown.careerOps={availability:{status:'unavailable'}};
 assert.deepEqual(queue([closed,unknown]).map(j=>j.id),['j2']);
 assert.match(nextAction(closed),/closed/i);assert.notEqual(nextAction(closed),'Review an old draft');
 assert.match(nextAction(unknown),/verify|locate/i);assert.equal(unknown.outcome,undefined);
});
