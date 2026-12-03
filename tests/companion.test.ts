import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {readFileSync} from 'node:fs';
import {companionConditions,companionLanguage,companionJourney,companionFromStep,companionTransition,validCompanionTask,companionOcrMarks} from '../lib/companion.ts';
import {createAssistant} from '../lib/assistant.ts';
import {readSeed} from '../lib/manuals.ts';
import {rank} from '../lib/data.ts';
import {browserScript} from '../lib/site-static.ts';

const seed=readSeed();
const service=createAssistant({} as any,{db:null,entries:async()=>seed,digest:(s:string)=>s} as any);
const ask=(body:any)=>service.answer(body,'fixture',new AbortController().signal) as Promise<any>;

test('Preferences select an award route but do not override explicitly selected conditions until refresh',async()=>{
 assert.deepEqual(companionConditions({region:'tw',level:'pg',stage:'new',secret:'not retained'}),{region:'tw',level:'pg',stage:'new'});
 assert.equal(companionLanguage({tone:'auto',script:'unknown'}).tone,'mandarin');
 assert.equal(companionJourney('award:choose:choose',{region:'tw',level:'ug'}),'award:tw:ug');
 assert.equal(companionJourney('award:tw:ug',{region:'hk',level:'pg'}),'award:tw:ug');
 assert.equal(companionJourney('award:tw:ug',{region:'hk',level:'pg'},true),'award:hkmo:pg');
 const first=await ask({question:'我想申请奖学金',conditions:{region:'tw',level:'ug'}});
 assert.equal(first.task.id,'award:tw:ug');
 assert.equal(first.task.conditions.level,'ug');
 assert.ok(first.task.comparison.currentYear);assert.equal(first.task.comparison.current.length,0);
 const next=await ask({question:'按我当前选择的条件更新奖学金任务',journey:first.journey,conditions:{region:'hk',level:'pg'},refreshConditions:true});
 assert.equal(next.task.id,'award:hkmo:pg');
 assert.match(next.task.title,/研究生/);assert.equal(next.task.conditions.region,'hk');
 const override=await ask({question:'台湾学生奖学金本科生',conditions:{region:'hk',level:'pg'}});
 assert.equal(override.task.conditions.region,'tw');assert.equal(override.task.conditions.level,'ug');
});

test('A short mismatch stays in verification and does not restart registration; freshman card has a sourced route',async()=>{
 const first=await ask({question:'我已经登录学信档案，没有途径3'});
 assert.equal(first.task.id,'chsi:missing');
 const next=await ask({question:'这里不一样，没有这个选项',journey:first.journey});
 assert.equal(next.task.id,'chsi:missing');assert.match(next.message,/不从注册重新来/);
 assert.match(next.task.anchor,/note-chsi-verify/);
 assert.ok(next.task.evidence.some((e:any)=>e.kind==='站内核对说明'&&e.text.length>10));
 const card=await ask({question:'新生校园卡怎么领'});
 assert.equal(card.task.id,'arrival:card');assert.equal(card.task.slug,'newcomer-handbook');
 assert.equal(card.task.anchor,'part-2-2');assert.ok(card.task.evidence.length);
 const fresh=await ask({question:'校园卡绑定不成功',journey:'award:tw:ug',conditions:{region:'tw',level:'ug'}});
 assert.equal(fresh.task.id,'arrival:card');assert.doesNotMatch(fresh.task.condition,/奖学金/);
});

test('Task progress is explicit, survives serialization, and does not claim third-party success',async()=>{
 const result=await ask({question:'学信网没有途径3'});
 let task=companionFromStep(result.task,{});
 assert.equal(task.status,'未开始');
 task=companionTransition(task,'tried');assert.equal(task.status,'进行中');assert.equal(task.tried.length,1);
 task=companionTransition(task,'check','0');assert.equal(task.status,'进行中');
 task=companionTransition(task,'different');assert.equal(task.status,'等待补充');
 task=companionTransition(task,'waiting');assert.equal(task.status,'等待外部确认');
 const restored=JSON.parse(JSON.stringify(task));assert.ok(validCompanionTask(restored));
 const continued=companionFromStep(result.task,{},restored);assert.deepEqual(continued.tried,task.tried);
 assert.equal(continued.status,'等待外部确认');
 assert.equal(companionTransition(task,'complete').status,'用户确认完成');
 assert.equal(companionTransition(companionTransition(task,'complete'),'reopen').status,'进行中');
 assert.equal(validCompanionTask({...restored,conditions:null}),false);
 assert.equal(validCompanionTask({...restored,comparison:{}}),false);
 assert.equal(validCompanionTask({...restored,cursor:99}),false);
});

test('Traditional queries reach the same source; generated evidence distinguishes excerpts from summaries',async()=>{
 assert.equal(rank('臺灣學生獎學金',seed)[0].slug,rank('台湾学生奖学金',seed)[0].slug);
 const result=await ask({question:'臺灣學生獎學金本科生'});
 assert.equal(result.task.id,'award:tw:ug');
 assert.ok(result.task.evidence.some((e:any)=>e.kind.includes('非逐字原文')));
 assert.ok(result.task.evidence.some((e:any)=>e.kind.includes('原句节选')));
 assert.ok(result.task.evidence.every((e:any)=>!e.url||/^https:\/\//.test(e.url)));
 const casual=await ask({question:'今天好累，想聊聊天',conditions:{region:'tw',level:'pg'}});
 assert.equal(casual.task,undefined);
});

test('Notice year is explicit, persists across follow-ups, and Cantonese keeps source evidence unchanged',async()=>{
 const old=await ask({question:'查看2025-2026学年的台湾学生奖学金本科生通知'});
 assert.equal(old.task.comparison.currentYear,'2025–2026');
 assert.equal(old.task.comparison.current[0].state,'已截止');
 const follow=await ask({question:'需要什么材料',journey:old.journey,year:'2025–2026'});
 assert.equal(follow.task.comparison.currentYear,'2025–2026');
 const voice=await ask({question:'学信网已经登录，没有途径3',language:{tone:'cantonese'}});
 assert.match(voice.message,/而家/);
 const neutral=await ask({question:'学信网已经登录，没有途径3'});
 assert.deepEqual(voice.task.evidence,neutral.task.evidence);
 assert.equal((await ask({question:'學信網證件類型不支援'})).journey,'chsi:verify');
});

test('OCR highlights use actual, confident line coordinates and never invent a button position',()=>{
 const line=(text:string,confidence:number,bbox:any)=>({text,confidence,bbox});
 const result=companionOcrMarks({blocks:[{paragraphs:[{lines:[
  line('证件类型不支持',90,{x0:10,y0:20,x1:95,y1:40}),
  line('错误',30,{x0:0,y0:0,x1:30,y1:20}),line('下一步',99,{x0:0,y0:0,x1:100,y1:50}),
  line('验证失败',90,{x0:NaN,y0:1,x1:3,y1:5})]}]}]},100,100);
 assert.deepEqual(result,[{x:10,y:20,right:95,bottom:40}]);
 assert.deepEqual(companionOcrMarks({text:'识别不出坐标'},100,100),[]);
});

test('Browser bundle compiles; task panel escapes source text and persistence leaves unrelated keys untouched',async()=>{
 new vm.Script(browserScript());
 const store=new Map([['jiajing.stickers','keep'],['jiajing.assistant.progress','[]'],['jiajing.doodle.progress.v2','keep']]);
 const context=vm.createContext({assistantProgress:()=>[],params:()=>new URLSearchParams(),busy:false,document:{addEventListener(){}},localStorage:{getItem:(k:string)=>store.get(k)||null,setItem:(k:string,v:string)=>store.set(k,v)},h:(v:any)=>String(v??'').replaceAll('<','&lt;'),enc:encodeURIComponent,notice(){},docs:seed,assistantStepHref:()=>'/guides/chsi#step-4',sourceLink:()=>'<a>source</a>',awardComparisonCard:()=>'<p>comparison</p>'});
 const shared=readFileSync(new URL('../lib/companion.ts',import.meta.url),'utf8').replace(/^export /gm,'');
 vm.runInContext(stripTypeScriptTypes(shared+'\n'+readFileSync(new URL('../client/companion.ts',import.meta.url),'utf8')),context);
 const result=await ask({question:'学信网没有途径3'});
 (context as any).fixture={...result,task:{...result.task,title:'<img onerror=bad>'}};
 vm.runInContext('companionCapture(fixture); companionPersistCurrent()',context);
 const markup=vm.runInContext('companionTaskPane()',context);
 assert.ok(markup.includes('&lt;img'));assert.ok(!markup.includes('<img onerror'));
 assert.ok(store.has('jiajing.companion.tasks.v1'));
 assert.equal(store.get('jiajing.stickers'),'keep');assert.equal(store.get('jiajing.doodle.progress.v2'),'keep');
 vm.runInContext('currentCompanion=undefined; companionTasks=companionRead(companionTaskKey,[]).filter(validCompanionTask)',context);
 assert.equal(vm.runInContext('companionTasks.length',context),1);
 store.delete('jiajing.companion.tasks.v1');
 (context as any).assistantProgress=()=>[{id:'chsi:missing'}];
 vm.runInContext('currentCompanion=undefined;companionTasks=[];companionCapture(fixture)',context);
 assert.ok(store.has('jiajing.companion.tasks.v1'),'Resuming an old saved guide creates a full task without deleting the old key');
 assert.equal(store.get('jiajing.assistant.progress'),'[]');
});
