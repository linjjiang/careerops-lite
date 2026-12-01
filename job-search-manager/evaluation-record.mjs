// Only evaluation-owned fields can be saved through this contract.
export const evaluationFields=['businessPurpose','responsibilities','requirements','whyMe','whyThisJob','recommendationReason'];
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=20000;
const http=v=>{try{return ['https:','http:'].includes(new URL(v).protocol)}catch{return false}};
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const timestamp=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v));
function requireValue(ok,message){if(!ok)throw Error(message)}
function keys(value,allowed){requireValue(object(value),'Expected an object.');for(const key of Object.keys(value))requireValue(allowed.includes(key),'Unsupported evaluation field: '+key);}
export function validateEvaluationRecord(value){
 keys(value,['recommendation','suggestedOrder','evaluatedAt','evaluationPath','evaluation']);
 requireValue(['pursue','maybe','skip'].includes(value.recommendation),'Choose an explicit evaluation recommendation.');
 requireValue(Number.isInteger(value.suggestedOrder)&&value.suggestedOrder>0,'Suggested order must be a positive integer.');
 requireValue(timestamp(value.evaluatedAt),'Use the actual ISO evaluation timestamp.');
 requireValue(text(value.evaluationPath)&&!value.evaluationPath.startsWith('/')&&!value.evaluationPath.includes('\\')&&!value.evaluationPath.split('/').includes('..')&&/\.(md|txt)$/.test(value.evaluationPath),'Evaluation path must name a project-relative Markdown/text report.');
 const e=value.evaluation;
 keys(e,[...evaluationFields,'sources','postedDate']);keys(e.sources,evaluationFields);
 for(const field of evaluationFields){
  requireValue(Object.hasOwn(e,field)&&(e[field]===null||text(e[field])),field+' must contain a concise assessment or explicit null for unverified information.');
  requireValue(Array.isArray(e.sources[field])&&e.sources[field].every(http),field+' sources must be an array of complete HTTP(S) URLs.');
 }
 requireValue(text(e.recommendationReason),'A recommendation requires a rationale.');
 const p=e.postedDate;keys(p,['date','text','kind','source','verifiedAt']);
 requireValue(text(p.text),'Posting date needs a human-readable date or unknown explanation.');
 requireValue(['original','reposted','unknown'].includes(p.kind),'Invalid posting-date kind.');
 requireValue(p.source===null||http(p.source),'Invalid posting-date source.');
 requireValue(p.verifiedAt===null||timestamp(p.verifiedAt),'Invalid posting verification timestamp.');
 requireValue(p.date===null||(date(p.date)&&p.kind!=='unknown'&&http(p.source)&&timestamp(p.verifiedAt)),'A recorded posting date requires a valid calendar date, original/reposted kind, source and verification timestamp.');
 return structuredClone(value);
}
