import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {stripEmptySections} from '../career-ops/cv-sections-core.mjs';
test('shipped resume template removes empty sections while retaining layout scripts and document end',async()=>{
 const template=await fs.readFile(new URL('../career-ops/templates/cv-template.html',import.meta.url),'utf8');
 const stripped=stripEmptySections(template,{projects:[{name:'Example'}],education:[{title:'Example'}],awards:[],certifications:[],competencies:[],omitted_sections:['competencies']},'html');
 for(const key of ['AWARDS','CERTIFICATIONS','COMPETENCIES'])assert.ok(!stripped.includes('{{SECTION_'+key+'}}'),key+' heading removed');
 for(const key of ['SUMMARY','EXPERIENCE','PROJECTS','EDUCATION','SKILLS'])assert.ok(stripped.includes('{{SECTION_'+key+'}}'),key+' preserved');
 assert.match(stripped,/<script>/);assert.match(stripped,/<\/html>/);
});
