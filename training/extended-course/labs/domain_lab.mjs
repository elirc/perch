// Actual copied TypeScript, executed with Node type stripping; not a typecheck or API test.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root = new URL('../../../',import.meta.url);
const inputs = [
 ['packages/shared/src/interviews.ts','interview-domain.mts'],
 ['packages/db/src/interviews.ts','interview-store.mts'],
 ['packages/shared/src/collaboration.ts','comment-domain.mts'],
 ['packages/db/src/collaboration.ts','comment-store.mts']
];
const digest = b=>createHash('sha256').update(b).digest('hex');
const originals = new Map();
const temp = await mkdtemp(join(tmpdir(),'perch-domain-'));
const runner = String.raw`
import assert from 'node:assert/strict';
import {scheduleInterview,submitScorecard} from './interview-domain.mts';
import {InMemoryInterviewRepository} from './interview-store.mts';
import {resolveMentions,createComment,mentionNotifications} from './comment-domain.mts';
import {InMemoryCollaborationRepository} from './comment-store.mts';
let checks=0;
const check=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);checks++;};
const throws=(fn,pattern)=>{assert.throws(fn,pattern);checks++;};
const input={organizationId:'o1',applicationId:'a1',stageId:'s1',scheduledAt:'synthetic-time',durationMinutes:15,panelMemberIds:['u1','u1','u2']};
const interview=scheduleInterview(input,'i1');
check(interview.panelMemberIds,['u1','u2'],'panel deduplicated');
check(input.panelMemberIds,['u1','u1','u2'],'input panel unchanged');
throws(()=>scheduleInterview({...input,durationMinutes:14},'i2'),/valid duration/);
throws(()=>scheduleInterview({...input,panelMemberIds:[]},'i2'),/panel/);
const scoreInput={interviewId:'i1',interviewerId:'u1',overallRating:4,recommendation:'yes',feedback:' clear evidence '};
const score=submitScorecard(scoreInput,'sc1','T');
check(score.feedback,'clear evidence','feedback trimmed');
check(score.submittedAt,'T','supplied time retained');
throws(()=>submitScorecard({...scoreInput,feedback:' '},'sc2','T'),/required/);
const interviews=new InMemoryInterviewRepository();await interviews.createInterview(interview);
check((await interviews.findInterview('o1','i1')).id,'i1','scoped lookup');
check(await interviews.findInterview('o2','i1'),undefined,'wrong organization absent');
check((await interviews.interviewsForApplication('o1','a1')).length,1,'application scope');
await interviews.createScorecard(score);
await assert.rejects(()=>interviews.createScorecard({...score,id:'sc2'}),/already submitted/);checks++;
await interviews.createScorecard({...score,id:'sc3',interviewerId:'u2'});
check((await interviews.scorecards('i1')).length,2,'different panelist pair accepted');
const directory=[{userId:'u1',handle:'Ada'},{userId:'u2',handle:'Grace'},{userId:'u1',handle:'ada.alias'}];
check(resolveMentions('@ADA @ada.alias @Grace',directory),['u1','u2'],'case and user dedup');
check(resolveMentions('email@Ada (@Grace) @unknown',directory),[],'mention boundary and unknown handle');
const comment=createComment({organizationId:'o1',candidateId:'c1',authorId:'u1',body:' @Ada @Grace ',directory},'cmt1','T1');
check(comment.body,'@Ada @Grace','comment trimmed');
check(Object.hasOwn(comment,'directory'),false,'directory omitted from comment');
throws(()=>createComment({organizationId:'o1',candidateId:'c1',authorId:'u1',body:' ',directory},'bad','T'),/required/);
let sequence=0;const notices=mentionNotifications(comment,()=> 'n'+(++sequence));
check(notices.map(n=>n.recipientId),['u2'],'self mention suppressed');
check(notices[0].createdAt,'T1','notification inherits comment time');
const comments=new InMemoryCollaborationRepository();await comments.addComment(comment,notices);
check((await comments.comments('o2','c1')).length,0,'comment organization scope');
check((await comments.notifications('o1','u1')).length,0,'recipient scope');
check(await comments.markRead('o2','u2',['n1'],'T2'),0,'wrong organization cannot mark');
check(await comments.markRead('o1','u2',['n1'],'T2'),1,'first read marks one');
check(await comments.markRead('o1','u2',['n1'],'T3'),0,'repeated mark is no-op');
check((await comments.notifications('o1','u2'))[0].readAt,'T2','first read time retained');
console.log(JSON.stringify({scope:'Actual copied pure domain and in-memory repositories; no services/routes/browser; type stripping is not typechecking',assertions:checks,passed:true}));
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
 if(dirname(resolvedTemp)!==resolve(tmpdir()) || !basename(resolvedTemp).startsWith('perch-domain-')) throw new Error('Refusing unexpected cleanup path');
 await rm(resolvedTemp,{recursive:true,force:true});
}
