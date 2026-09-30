// Actual copied TypeScript, executed with Node type stripping; not a typecheck or API test.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = new URL('../../../',import.meta.url);
const inputs = [
 ['packages/shared/src/offers.ts','offers.mts'],
 ['packages/shared/src/ordering.ts','ordering.mts'],
 ['packages/shared/src/search.ts','search.mts'],
 ['packages/shared/src/reporting.ts','reporting.mts'],
 ['packages/shared/src/job.ts','job.mts'],
 ['packages/shared/src/bulk.ts','bulk.mts']
];
const digest = b=>createHash('sha256').update(b).digest('hex');
const originals = new Map();
const temp = await mkdtemp(join(tmpdir(),'perch-query-offer-'));
const runner = String.raw`
import assert from 'node:assert/strict';
import {draftOffer,submitOffer,decideOffer,transitionOffer} from './offers.mts';
import {positionBetween,reorderStage} from './ordering.mts';
import {searchCandidates,normalizeCandidateQuery} from './search.mts';
import {funnelReport,completedStageDurations} from './reporting.mts';
import {createJob,reviseJob,transitionJob} from './job.mts';
import {parseCandidateCsv,exportCandidateCsv,validateBulkCommand} from './bulk.mts';
let checks=0;const check=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};const throws=(fn,pattern)=>{assert.throws(fn,pattern);checks++;};
const draft=draftOffer({organizationId:'o',applicationId:'a',salaryCents:100,currency:'USD',approverIds:['m','f']},'offer','T1');
check(draft.status,'draft','draft status');const pending=submitOffer(draft,'T2');check(pending.decisions,[],'fresh round');
throws(()=>decideOffer(pending,'f','approved','ok','T3'),/out of order/);
const rejected=decideOffer(pending,'m','rejected','revise','T3');check(rejected.status,'rejected','rejection status');check(submitOffer(rejected,'T4').decisions,[],'resubmission clears current round');
const first=decideOffer(pending,'m','approved','scope','T3');check(first.status,'pending_approval','first approval pending');const approved=decideOffer(first,'f','approved','budget','T4');check(approved.status,'approved','final approval');
throws(()=>transitionOffer(approved,'accepted','T5'),/Illegal/);check(transitionOffer(transitionOffer(approved,'sent','T5'),'accepted','T6').status,'accepted','send then accept');check(draft.decisions,[],'input draft unchanged');
check(positionBetween(),1000,'empty position');check(positionBetween(undefined,1000),0,'prepend');check(positionBetween(1000),2000,'append');check(positionBetween(1000,2000),1500,'midpoint');throws(()=>positionBetween(2,1),/increase/);check(positionBetween(1,1+Number.EPSILON),1,'adjacent finite midpoint rounds to bound');
const stages=['a','b','c'].map((id,i)=>({id,jobId:'j',name:id,position:(i+1)*1000,terminal:false}));const moved=reorderStage(stages,'c','b');check(moved.map(x=>x.id),['a','c','b'],'reorder identities');check(stages.map(x=>x.position),[1000,2000,3000],'input order positions unchanged');throws(()=>reorderStage(stages,'b','b'),/Target/);
const candidate=id=>({id,organizationId:'o',name:'Candidate '+id,email:id+'@example.test',resumeText:'TypeScript',source:'careers',tags:['staff'],createdAt:id});
const initial=[candidate('3'),candidate('2'),candidate('1')];const page=searchCandidates(initial,{offset:0,limit:2});check(page.items.map(x=>x.id),['3','2'],'first page');check(searchCandidates([candidate('4'),...initial],{offset:0,limit:2,cursor:page.nextCursor}).items.map(x=>x.id),['1'],'insertion continuation');const missing=searchCandidates([candidate('3'),candidate('1')],{offset:0,limit:2,cursor:page.nextCursor});check([missing.items.length,missing.total,missing.offset],[0,2,0],'missing cursor retains total');check(normalizeCandidateQuery({limit:1000,offset:-2,tags:['a','a']}).limit,100,'limit clamped');check(Number.isNaN(normalizeCandidateQuery({limit:NaN}).limit),true,'NaN not repaired');
const apps=[{currentStageId:'a'},{currentStageId:'b'},{currentStageId:'c'},{currentStageId:'unknown'}];check(funnelReport(apps,stages).map(x=>[x.reached,x.conversionFromStart]),[[3,.75],[2,.5],[1,.25]],'current rank and full denominator');
const event=(to,time)=>({applicationId:'app',toStageId:to,occurredAt:time});check(completedStageDurations([event('a','2026-01-01T00:00:00Z'),event('b','2026-01-01T01:00:00Z'),event('c','2026-01-01T03:00:00Z')]),{a:[3600000],b:[7200000]},'completed intervals only');
const job=createJob({organizationId:'o',title:' Title ',department:'D',location:'L',description:'Desc'},'j','T');check(job.title,'Title','job title trim');const closed=transitionJob(job,'closed','T2');throws(()=>transitionJob(closed,'draft','T3'),/Illegal/);const revised=reviseJob(closed,{status:'draft'},'T3');check(transitionJob(revised,'draft','T4').status,'draft','spread-before-transition composition bypasses original edge');
check(validateBulkCommand({idempotencyKey:'k',applicationIds:['a','b','a'],destinationStageId:'s',reason:''}).applicationIds,['a','b'],'bulk dedup order');const row={name:'Ada, "A"\nLovelace'};check(parseCandidateCsv(exportCandidateCsv([row],['name'])),[row],'quoted CSV roundtrip');check(parseCandidateCsv(exportCandidateCsv([{name:'A\rB'}],['name'])),[{name:'A'},{name:'B'}],'bare carriage return roundtrip differs');
console.log(JSON.stringify({scope:'Actual copied pure functions under type stripping; no services/routes/typecheck',assertions:checks,passed:true}));
`;
try {
 for(const [relative,name] of inputs){const bytes=await readFile(new URL(relative,root));originals.set(relative,digest(bytes));await writeFile(join(temp,name),bytes);}
 await writeFile(join(temp,'runner.mjs'),runner,'utf8');
 const output=execFileSync(process.execPath,['--experimental-strip-types',join(temp,'runner.mjs')],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
 const result=JSON.parse(output.trim());
 for(const [relative] of inputs){if(digest(await readFile(new URL(relative,root)))!==originals.get(relative))throw new Error('Original source changed: '+relative);}
 console.log(JSON.stringify({...result,source_hashes:Object.fromEntries(originals),originals_unchanged:true},null,2));
} finally {
 const resolvedTemp=resolve(temp);
 if(dirname(resolvedTemp)!==resolve(tmpdir()) || !basename(resolvedTemp).startsWith('perch-query-offer-')) throw new Error('Refusing unexpected cleanup path');
 await rm(resolvedTemp,{recursive:true,force:true});
}
