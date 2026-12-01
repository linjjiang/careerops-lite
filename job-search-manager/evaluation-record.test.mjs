import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {validateEvaluationRecord} from './evaluation-record.mjs';
const template=JSON.parse(await fs.readFile(new URL('./evaluation-template.json',import.meta.url)));
function valid(){const v=structuredClone(template);Object.assign(v,{recommendation:'skip',suggestedOrder:1,evaluatedAt:'2026-11-08T20:00:00Z',evaluationPath:'career-ops/reports/test.md'});v.evaluation.recommendationReason='Assessment: requirements remain unverified.';return v;}
test('explicit unknown fields round-trip without inventing evidence; template cannot be saved unchanged',()=>{
 assert.throws(()=>validateEvaluationRecord(template));const v=valid();assert.deepEqual(validateEvaluationRecord(v),v);assert.equal(v.evaluation.businessPurpose,null);
});
test('reject incomplete records, invalid sources/dates, and user-owned fields',()=>{
 for(const modify of [v=>delete v.evaluation.whyMe,v=>v.evaluation.sources.requirements=['javascript:alert(1)'],v=>v.applicationOrder=1,v=>v.evaluationPath='../outside.md',v=>v.evaluation.postedDate={date:'2026-02-30',text:'Feb 30',kind:'original',source:'https://example.com',verifiedAt:'2026-11-08T20:00:00Z'},v=>v.evaluation.postedDate.date='2026-11-08']){const v=valid();modify(v);assert.throws(()=>validateEvaluationRecord(v));}
});
