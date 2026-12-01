export const done=value=>typeof value==='number'&&Number.isFinite(value)||value==='✓';
export const pursuing=job=>typeof job.pursue==='boolean'?job.pursue:['High','Low'].includes(job.priority);
export const applied=job=>done(job.stages?.[3]);
export const active=job=>pursuing(job)&&!applied(job)&&!job.outcome&&job.priority!=='Rejected'&&job.careerOps?.availability?.status!=='closed';
export function queue(jobs){return jobs.filter(active).sort((a,b)=>(a.applicationOrder??Infinity)-(b.applicationOrder??Infinity)||(a.row??0)-(b.row??0));}
export function migrateFocus(data){
 const first=data.schemaVersion!==4;
 for(const job of data.jobs)if(typeof job.pursue!=='boolean')job.pursue=['High','Low'].includes(job.priority);
 const pending=data.jobs.filter(active);
 if(first)pending.sort((a,b)=>(a.priority==='High'?0:1)-(b.priority==='High'?0:1)||(a.row??0)-(b.row??0));
 let last=Math.max(0,...pending.map(j=>Number.isSafeInteger(j.applicationOrder)?j.applicationOrder:0));
 for(const job of pending)if(!Number.isSafeInteger(job.applicationOrder)||job.applicationOrder<1)job.applicationOrder=++last;
 data.schemaVersion=4;return data;
}
export function moveTo(jobs,id,position){
 const ordered=queue(jobs),index=ordered.findIndex(j=>j.id===id);
 if(index<0||!Number.isInteger(position)||position<1||position>ordered.length)throw Error('Choose a valid position in the application queue.');
 const [job]=ordered.splice(index,1);ordered.splice(position-1,0,job);
 ordered.forEach((j,i)=>j.applicationOrder=i+1);
}
export function phase(job){
 if(applied(job))return done(job.stages?.[4])?'interview':'submitted';
 if(!done(job.stages?.[0]))return 'evaluation';
 return done(job.stages?.[1])?'application':'resume';
}
export function nextAction(job){
 if(job.outcome)return job.outcome;
 if(job.priority==='Rejected')return 'Rejected';
 const availability=job.careerOps?.availability;
 if(!applied(job)&&availability?.status==='closed')return 'Posting recorded as closed; verify reopening before preparing further';
 if(!applied(job)&&['unavailable','not_listed'].includes(availability?.status))return 'Locate or verify the original application link before tailoring; closure is not confirmed';
 if(job.nextAction?.phase===phase(job)&&job.nextAction.text?.trim())return job.nextAction.text;
 if(applied(job))return done(job.stages?.[4])?'Record interview feedback and the agreed follow-up':'Await employer response; record any reply';
 if(!pursuing(job))return 'Select pursue to add to the application queue';
 if(!done(job.stages?.[0]))return 'Verify the posting and review the saved fit assessment';
 return done(job.stages?.[1])?'Review the saved materials and complete the application form':'Resume from the saved handoff; review the minimum resume changes';
}
