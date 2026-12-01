import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {assertPackageOutput} from '../career-ops/pdf-paths.mjs';

test('resume output supports sibling application folders and rejects paths outside the package',async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'careerops-pdf-paths-'));
  try {
    const output=path.join(root,'Application/Example--Role/resume.pdf');
    assert.equal(await assertPackageOutput(root,output),output);
    await assert.rejects(assertPackageOutput(root,path.join(root,'../escape.pdf')));
    await assert.rejects(assertPackageOutput(root,root));
  } finally {await fs.rm(root,{recursive:true,force:true});}
});

test('PDF output refuses escaping and dangling symlinks',async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'careerops-pdf-links-'));
  const outside=await fs.mkdtemp(path.join(os.tmpdir(),'careerops-outside-'));
  try {
    await fs.symlink(outside,path.join(root,'linked'),'dir');
    await assert.rejects(assertPackageOutput(root,path.join(root,'linked/resume.pdf')));
    await fs.symlink(path.join(outside,'missing.pdf'),path.join(root,'dangling.pdf'));
    await assert.rejects(assertPackageOutput(root,path.join(root,'dangling.pdf')));
  } finally {await fs.rm(root,{recursive:true,force:true});await fs.rm(outside,{recursive:true,force:true});}
});
