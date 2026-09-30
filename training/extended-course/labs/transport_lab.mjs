// Actual copied TypeScript, executed with Node type stripping; not a typecheck or API test.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = new URL('../../../',import.meta.url);
const inputs = [
 ['apps/web/src/careers.ts','careers.mts'],
 ['apps/web/src/jobs.ts','jobs.mts'],
 ['apps/web/src/recruiting.ts','recruiting.mts'],
 ['apps/web/src/interviews.ts','interviews.mts'],
 ['apps/web/src/pipeline.ts','pipeline.mts']
];
const digest = b=>createHash('sha256').update(b).digest('hex');
const originals = new Map();
const temp = await mkdtemp(join(tmpdir(),'perch-transport-'));
const runner = String.raw`
import assert from 'node:assert/strict';
import * as careers from './careers.mts';import * as jobs from './jobs.mts';import * as recruiting from './recruiting.mts';import * as interviews from './interviews.mts';import * as pipeline from './pipeline.mts';
let checks=0;const check=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};const calls=[];let result=[];let ok=true;let failure;
globalThis.fetch=async(url,options)=>{calls.push({url,options});if(failure)throw failure;return {ok,status:ok?200:403,json:async()=>result};};
await careers.listPublicJobs();check(calls.at(-1).url,'/api/careers/demo/jobs','public jobs URL');
const application={name:'Ada',email:'ada@example.test',resumeText:'R',idempotencyKey:'attempt-1'};await careers.submitApplication('j1',application);check(calls.at(-1).url,'/api/careers/demo/jobs/j1/applications','application URL');check(JSON.parse(calls.at(-1).options.body),application,'attempt key forwarded');
ok=false;await assert.rejects(()=>careers.submitApplication('j1',application),/Could not submit application/);checks++;ok=true;
await jobs.listJobs('synthetic-token');check(calls.at(-1).options.headers.authorization,'Bearer synthetic-token','job bearer header');
await jobs.setJobStatus('j1','closed','synthetic-token');check(calls.at(-1).options.method,'PATCH','job patch method');check(JSON.parse(calls.at(-1).options.body),{status:'closed'},'job status body');check(jobs.jobStatusAction('closed'),'Reopen','closed action label');
result={items:[{id:'c1'}],total:26,nextCursor:'next'};check(await recruiting.listCandidates('synthetic-token'),[{id:'c1'}],'candidate helper returns only items');
await recruiting.applyCandidate('c1','j1','synthetic-token');check(JSON.parse(calls.at(-1).options.body),{candidateId:'c1'},'internal application payload');
const schedule={stageId:'s1',scheduledAt:'2026-01-01T00:00:00Z',durationMinutes:45,panelMemberIds:['u1']};await interviews.schedule('a1',schedule,'synthetic-token');check(calls.at(-1).url,'/api/organizations/demo/applications/a1/interviews','schedule URL');check(JSON.parse(calls.at(-1).options.body),schedule,'schedule body');
const score={overallRating:4,recommendation:'yes',feedback:'Evidence'};await interviews.submitScorecard('i1',score,'synthetic-token');check(JSON.parse(calls.at(-1).options.body),score,'score body');
await pipeline.moveApplication('a1','s2','synthetic-token');check(JSON.parse(calls.at(-1).options.body),{destinationStageId:'s2',reason:'Moved on pipeline board'},'board reason');
await pipeline.reorderPipeline('j1','s2',undefined,'synthetic-token');check(JSON.parse(calls.at(-1).options.body),{movingStageId:'s2'},'undefined target omitted');
const grouped=pipeline.groupApplications([{id:'s1'},{id:'s2'}],[{id:'a1',currentStageId:'s1'},{id:'a2',currentStageId:'unknown'}]);check(grouped.map(x=>x.applications.map(a=>a.id)),[['a1'],[]],'unknown-stage application omitted');
result={error:'synthetic malformed success'};check(await jobs.listJobs('synthetic-token'),result,'successful shape not runtime validated');
failure=new Error('synthetic transport failure');await assert.rejects(()=>jobs.listJobs('synthetic-token'),error=>error===failure);checks++;
console.log(JSON.stringify({scope:'Actual copied frontend transport helpers with fake fetch; no JSX/React/browser/API/typecheck',assertions:checks,passed:true}));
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
 if(dirname(resolvedTemp)!==resolve(tmpdir()) || !basename(resolvedTemp).startsWith('perch-transport-')) throw new Error('Refusing unexpected cleanup path');
 await rm(resolvedTemp,{recursive:true,force:true});
}
