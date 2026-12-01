import {test} from 'node:test';
import assert from 'node:assert/strict';
import {category,posting,suggestions,decorateEvaluations} from './evaluation.mjs';
const job=(id,rec,date,order=1)=>({id,row:order,pursue:false,notes:'Keep',stages:['✓','☐','☐','☐','☐','☐'],careerOps:{recommendation:rec,suggestedOrder:order,evaluation:{postedDate:{date,kind:'original',source:'https://example.com/jobs/'+id,verifiedAt:'2026-11-08'}}}});
test('recommendations do not choose pursue or override user order/decisions; submitted roles stay Applied',()=>{
 const a=job('a','pursue','2026-11-08'),b=job('b','skip','2026-11-08');b.pursue=true;b.applicationOrder=9;
 const c=job('c','pursue','2026-11-08');c.userDecision='maybe';
 const d=job('d','skip','2026-11-08');d.stages[3]='✓';
 decorateEvaluations([a,b,c,d],'2026-11-08');
 assert.equal(a.pursue,false);assert.equal(a.reviewState,'suggested');assert.equal(b.reviewCategory,'pursue');assert.equal(b.aiRecommendation,'skip');assert.equal(b.applicationOrder,9);assert.equal(c.reviewCategory,'maybe');assert.equal(d.reviewState,'applied');assert.equal(category(d),'pursue');
 assert.equal(category({priority:'Maybe'}),'maybe');assert.equal(category({priority:'',stages:[]} ),null);
 const old=job('old','pursue','2026-11-08');old.careerOps.userSelection={decision:'skip',source:'Explicit user feedback'};assert.equal(category(old),'skip');old.userDecision='maybe';assert.equal(category(old),'maybe');
});
test('within-category suggestions prioritize verified past seven days, preserve originals, then use fit order',()=>{
 const jobs=[job('older','pursue','2026-10-12',1),job('recent','pursue','2026-11-02',4),job('today','pursue','2026-11-08',2),job('future','pursue','2026-11-09',3)];
 const before=structuredClone(jobs);assert.deepEqual(suggestions(jobs,'2026-11-08').map(j=>j.id),['today','recent','older','future']);assert.deepEqual(jobs,before);
 assert.equal(posting(job('boundary','maybe','2026-11-01'),'2026-11-08').recent,true);
});
test('unknown, unverified, invalid and future dates never earn recency; discovery date is not posting date',()=>{
 const a=job('a','maybe','2026-11-08');delete a.careerOps.evaluation.postedDate.source;
 const b=job('b','maybe','2026-11-08');b.careerOps.evaluation.postedDate.kind='unknown';
 for(const j of [a,b,job('c','skip','2026-02-30'),job('d','skip','2026-11-10'),{careerOps:{reviewedAt:'2026-11-08'}}])assert.equal(posting(j,'2026-11-08').recent,false);
});
