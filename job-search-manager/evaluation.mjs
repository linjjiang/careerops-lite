import {applied,pursuing,active} from './focus.mjs';

export function recommendation(job){
 const value=job.careerOps?.recommendation??job.recommendation;
 return ['pursue','maybe','skip'].includes(value)?value:null;
}
export function category(job){
 if(applied(job)||pursuing(job))return 'pursue';
 const decision=job.userDecision??job.careerOps?.userSelection?.decision;
 if(['maybe','skip'].includes(decision))return decision;
 return recommendation(job)??({Maybe:'maybe',Skip:'skip'}[job.priority])??null;
}
export function posting(job,today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())){
 const p=job.careerOps?.evaluation?.postedDate;
 const date=p?.date;
 const valid=typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
 const verified=valid&&/^https?:\/\//.test(p?.source||'')&&!!p?.verifiedAt&&['original','reposted'].includes(p?.kind);
 const age=verified?(Date.parse(today)-Date.parse(date))/86400000:null;
 return {date:verified?date:null,text:p?.text||null,kind:p?.kind||'unknown',source:p?.source||null,recent:age!==null&&age>=0&&age<=7,age};
}
export function suggestions(jobs,today){
 return [...jobs].sort((a,b)=>{
  const pa=posting(a,today),pb=posting(b,today);
  return Number(pb.recent)-Number(pa.recent)
   ||(a.careerOps?.suggestedOrder??Infinity)-(b.careerOps?.suggestedOrder??Infinity)
   ||(pa.recent&&pb.recent?pa.age-pb.age:0)
   ||(a.row??0)-(b.row??0)||a.id.localeCompare(b.id);
 });
}
export function decorateEvaluations(jobs,today){
 const ranks=new Map();
 for(const group of ['pursue','maybe','skip'])suggestions(jobs.filter(j=>category(j)===group&&!applied(j)&&!pursuing(j)),today).forEach((j,i)=>ranks.set(j.id,i+1));
 for(const job of jobs){
  job.reviewCategory=category(job);job.aiRecommendation=recommendation(job);
  job.recordedDecision=job.userDecision??job.careerOps?.userSelection?.decision??null;
  job.posting=posting(job,today);job.suggestedRank=ranks.get(job.id)??null;
  job.reviewState=applied(job)?'applied':active(job)?'focus':pursuing(job)?'inactive':'suggested';
 }
}
