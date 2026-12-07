import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assistantJourney,journeyAnswer,parseStudentProfile} from '../lib/assistant-journey.ts';
import {createAssistant} from '../lib/assistant.ts';
import {readSeed} from '../lib/manuals.ts';
import {browserScript,renderShell} from '../lib/site-static.ts';

test('Extended structured journeys handle healthcare, alipay, national courses, and id-update',()=>{
 const seed=readSeed();
 assert.equal(assistantJourney('校医院看病怎么报销医保','',''),'care:healthcare');
 assert.equal(assistantJourney('回乡证在支付宝学生认证不了','',''),'verify:alipay');
 assert.equal(assistantJourney('今年海底捞学生优惠多少','',''),'');
 assert.equal(assistantJourney('港澳台生国情课怎么替代','',''),'course:national');
 assert.equal(assistantJourney('换领新回乡证后怎么更新学籍','',''),'id:update');

 for(const [j,q,expectedSlug] of [
  ['care:healthcare','校医院看病怎么报销','healthcare'],
  ['verify:alipay','海底捞学生认证失败','haidilao'],
  ['course:national','国情课怎么替代','course-credit'],
  ['id:update','换证怎么更新学籍','id-update']
 ] as const){
  const ans=journeyAnswer(j,q,seed) as any;
  assert.equal(ans?.mode,'step',j);
  assert.equal(ans?.task?.slug,expectedSlug,j);
  assert.ok(Array.isArray(ans?.task?.steps)&&ans.task.steps.length>=2,j);
 }
});

test('StudentProfile pre-fills award track/level when present without breaking default clarify',()=>{
 assert.equal(assistantJourney('我想申请奖学金','',''),'award:choose:choose');
 const profile=parseStudentProfile({region:'tw',level:'ug',permit:'no',ignored:'x'});
 assert.deepEqual(profile,{region:'tw',level:'ug',permit:'no'});
 assert.equal(assistantJourney('我想申请奖学金','','',profile),'award:tw:ug');
});

test('Assistant attaches explainable RAG trace metadata and respects CSP',async t=>{
 const originalFetch=globalThis.fetch;
 t.after(()=>{globalThis.fetch=originalFetch});
 const seed=readSeed();
 let payloadSent:any=null;
 globalThis.fetch=(async(_url:any,init:any)=>{
  const req=JSON.parse(init.body);
  payloadSent=JSON.parse(req.messages[1].content);
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({message:'建议先核对学校登记的证件字形。',items:[{text:'可向学院核对学籍上报字段。',source:payloadSent.passages[0].id}]})}}]}),{status:200});
 }) as typeof fetch;

 const db:any={query:async()=>({rows:[],changes:1}),transaction:async(fn:any)=>fn(db)};
 const data:any={db,entries:async()=>seed,digest:(s:string)=>createHash('sha256').update(s).digest('hex')};
 const env:any={MODEL_ENDPOINT:'https://api.deepseek.com/chat/completions',MODEL_API_KEY:'fixture-only',MODEL_NAME:'fixture'};
 const ai=createAssistant(env,data);

 const stepReply:any=await ai.answer({question:'校医院看病怎么报销'},'fixture',new AbortController().signal);
 assert.equal(stepReply.mode,'step');
 assert.equal(stepReply.trace.stage,'care:healthcare');
 assert.equal(stepReply.trace.verified,true);

 const ragReply:any=await ai.answer({question:'学信档案实名证件类型不对怎么办',profile:{region:'hk',level:'ug',permit:'no'}},'fixture',new AbortController().signal);
 assert.equal(ragReply.mode,'model');
 assert.deepEqual(payloadSent.studentProfile,{region:'hk',level:'ug',permit:'no'});
 assert.equal(ragReply.trace.verified,true);
 assert.equal(ragReply.trace.citedCount,1);

 const script=browserScript();
 const shell=renderShell('珈境指南');
 assert.ok(script.includes('enhanceGlossaryTerms'));
 assert.ok(script.includes('buildTriageCard'));
 assert.ok(script.includes('toSimplifiedText'));
 assert.ok(script.includes('draw-twin'));
 assert.ok(!/\bstyle="/i.test(shell));
 assert.ok(!/style="/i.test(script));
});
