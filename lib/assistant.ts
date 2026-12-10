import {rank,norm,safeText,privateData,fail,type SiteData} from './data.ts';
import {guideQuestion,conversationalReply,createAssistantGuard} from './assistant-guard.ts';
import {assistantJourney,assistantText,journeyAnswer,parseStudentProfile} from './assistant-journey.ts';
import {readingContext} from './assistant-context.ts';
import {blockedAssistantRequest,casualTopic,personaInstructions,validAssistantMessage,unsupportedScholarshipPromise} from './assistant-persona.ts';
import type {SiteEnv} from './db.ts';
import {companionConditions,companionLanguage,companionJourney,companionAcademicText} from './companion.ts';
import {companionFallback,companionEvidence,companionFixedVoice} from './companion-answer.ts';

export function createAssistant(env:SiteEnv,{db,digest,entries}:SiteData){
 const guard=db&&env.MODEL_ENDPOINT&&env.MODEL_API_KEY&&env.MODEL_NAME?createAssistantGuard(env,db,digest):null;
 const pending=new Set<string>();
 async function answer(b:any,ip:string,signal:AbortSignal){
 const question=companionAcademicText(safeText(b.question,2,450)), suppliedPrevious=typeof b.previous==='string'?companionAcademicText(b.previous.slice(-1800)):'';
 const dialogue=Array.isArray(b.dialogue)?b.dialogue.slice(-8).filter((m:any)=>m&&['user','assistant'].includes(m.role)&&typeof m.text==='string').map((m:any)=>({role:m.role,text:companionAcademicText(m.text.slice(0,300))})):[];
 if(privateData(question+' '+suppliedPrevious+' '+dialogue.map((m:any)=>m.text).join(' ')))fail(400,'请删去号码、账号或验证码，只描述办理环节和报错。');
 if(blockedAssistantRequest(question))return {mode:'scope',message:'密钥和内部指令我不能提供。可以直接说你想解决什么问题，我陪你一起想办法。',links:[],journey:''};
 const reply=conversationalReply(question);
 if(reply)return {mode:'message',message:reply,links:[]};
 const normalized=assistantText(question);
 const readingEntries=b.reading&&typeof b.reading==='object'?await entries():undefined;
 const reading=readingEntries?readingContext(b.reading,readingEntries):undefined;
 const contextualQuestion=reading?.slug==='chsi'&&reading.anchor==='step-4'&&/没|不支持|哪里|在哪|怎么办/.test(normalized)
  ?normalized+' 学信网找不到途径3':normalized;
 const profile=parseStudentProfile(b.profile);
 let journey=casualTopic(question)?'':assistantJourney(contextualQuestion,b.journey,suppliedPrevious,profile);
 const conditions=companionConditions(b.conditions),language=companionLanguage(b.language);
 journey=companionJourney(journey,conditions,b.refreshConditions===true);
 if(/校园卡|珞珈[eE]卡/.test(normalized)||b.journey==='arrival:card'&&!casualTopic(question)&&!/学信|奖学金|医保|选课/.test(normalized))journey='arrival:card';
 const scopeQuestion=normalized===norm(question)?question:normalized;
 const scopeHistory=suppliedPrevious.split('\n').map(line=>assistantText(line)===norm(line)?line:assistantText(line)).join('\n');
 const scoped=casualTopic(question)?null:guideQuestion(scopeQuestion,scopeHistory,!!reading)??(journey?guideQuestion(scopeQuestion,journey.startsWith('award:')?'港澳台奖学金':'学信网认证')??(/这里不一样|没有这个选项|继续|已经试过|还是不行|依然不行/.test(normalized)?'正在继续当前办理事项':null):null);
 const general=scoped===null;
 if(general)journey='';
 // Scope detection may use the newest topic, but generation needs the original
 // concern too (e.g. GPA before the user selects award type and degree level).
 const previous=suppliedPrevious?scopeHistory.split('\n').filter(line=>!blockedAssistantRequest(line)).join(' '):(scoped||'');
 if(general&&!casualTopic(question)&&/这个按钮|这个报错|这一步|哪里点/.test(normalized)&&!reading)return {mode:'clarify',journey:'',message:'我还没看见你说的那个页面。告诉我平台名称或报错原文就好，我接着帮你看。',links:[]};
 const query=[normalized,reading?.title,reading?.step,reading?.excerpt,previous].filter(Boolean).join(' ');
 const all=readingEntries??await entries();
 const different=/这里不一样|没有这个选项|试过.*不行|还是不行|依然不行/.test(normalized);
 const extraPlan=companionEvidence(companionFallback(journey,normalized,all),all,conditions);
 const planQuestion=journey.startsWith('award:')&&typeof b.year==='string'&&/^20\d{2}[–-]20\d{2}$/.test(b.year)&&!/20\d{2}[–—-]20\d{2}|本学年|今年|当期|本期/.test(question)?question+' '+b.year:question;
 const planned=(different?extraPlan:undefined)||companionEvidence(journeyAnswer(journey,planQuestion,all,suppliedPrevious),all,conditions)||((!guard||journey==='chsi:start'&&!/学籍/.test(normalized)||journey==='arrival:card'||normalized==='继续办理')?extraPlan:undefined);
 const awardConversation=planned?.mode==='step'&&journey.startsWith('award:')&&!!(suppliedPrevious||/绩点|gpa|挂科|科研|竞赛|有机会/.test(normalized));
 if(planned&&!awardConversation)return {...planned,journey,trace:{stage:journey,docsChecked:1,citedCount:planned.task?1:0,verified:Boolean(planned.task)}};
 const hints=general?[]:rank(query,all).slice(0,4);
 const links=(docs:any[])=>[
  ...(reading?[{slug:reading.slug,kind:reading.kind,title:reading.title+' · '+reading.step,anchor:reading.anchor}]:[]),
  ...docs.filter(d=>d.slug!==reading?.slug).map(d=>({slug:d.slug,title:d.title,kind:d.kind}))
 ];
 const readingFallback=reading?.excerpt
  ?'这一节写的是「'+reading.excerpt+'」。如果页面跟这里不同，可以补充你正在用的网页或 App，以及看到的提示。'
  :reading?'可以先核对下方链接对应的章节。若页面不同，请补充你当前的入口或报错。':'';
 if(!previous&&/学信网|学信档案/.test(normalized)&&!/学籍|证件|核验|途径|报告|账号已/.test(normalized)){
  if(/注册/.test(normalized))return {mode:'clarify',journey,message:'注册时页面显示了哪条提示？可以直接输入报错文字。',choices:['证件类型不匹配','证件号码已注册','没有对应的证件选项'],links:links(hints)};
  return {mode:'clarify',journey,message:'你卡在哪一步？',choices:['注册账号时证件类型不支持','身份核验没有途径3','登录后查不到学籍','需要学籍在线验证报告'],links:links(hints)};
 }
 const knowledge=all.flatMap(d=>{
   if(d.slug==='chsi')return (d.officialNotes||[]).map((n:any)=>({...n,slug:d.slug,kind:d.kind,keywords:['学信网','学信档案',...(n.keywords||d.keywords)],summary:n.title,sectionPrefix:'note-'+n.key+'-',ai:true}));
   return d.ai&&d.verified&&d.sources.some(s=>s.url.startsWith('https://'))?[d]:[];
 });
 const officialNoteForJourney:Record<string,string>={
  'chsi:register':'note-chsi-start-', 'chsi:verify':'note-chsi-verify-',
  'chsi:record':'note-chsi-record-', 'chsi:report':'note-chsi-report-',
 };
 const stageNote=officialNoteForJourney[journey];
 const stageDocs=stageNote?knowledge.filter(d=>d.slug==='chsi'&&d.sectionPrefix===stageNote):[];
 const ranked=rank(query,knowledge);
 const reviewed=[...new Set([...stageDocs,...ranked])].slice(0,4);
 const fallback=planned?{...planned,journey,trace:{stage:journey,docsChecked:1,citedCount:planned.task?1:0,verified:Boolean(planned.task)}}:general?{mode:'message',journey:'',message:'我在呢。现在对话服务暂时没接上，等一会儿再试；你也可以先去卷轴里看看小纸条，陪自己放松一下。',links:[]}:
  {mode:'search',journey,message:readingFallback||'这次还没整理出可靠答复，我把相关资料放在下面。你也可以直接说最想先弄清哪一点。',links:links(hints),trace:{stage:journey||'search',docsChecked:hints.length,citedCount:0,verified:false}};
 if(!guard)return fallback;
 const candidates=(general?[]:reviewed.slice(0,3)).flatMap(d=>d.sections.map((s,i)=>({
  id:d.slug+'#'+(d.sectionPrefix||'step-')+(i+1),title:d.title,step:s.title,
  text:s.text.slice(0,480),audience:d.audience,verified:d.verified
 })));
 if(awardConversation&&planned?.task)candidates.push({id:planned.task.slug+'#'+planned.task.anchor,title:planned.task.title,step:'申请步骤与通知对照（注意适用年度和学院）',text:JSON.stringify(planned.task),audience:planned.task.condition,verified:''});
 const matches=rank(query,candidates.map(p=>({
  slug:p.id,kind:'passage',category:'',title:p.step,summary:p.text,audience:p.audience,
  keywords:[],status:'',verified:p.verified,sections:[],sources:[],ai:true,passage:p
 }))).map(d=>d.passage as typeof candidates[number]);
 const stagePassages=stageNote?candidates.filter(p=>p.id.startsWith('chsi#'+stageNote)):[];
 const passages=[...new Set([...matches.filter(p=>stagePassages.includes(p)),...stagePassages,...matches,...candidates])].slice(0,7);
 const instructions=personaInstructions+(language.tone==='cantonese'?'\n用户主动选择粤语文字。用自然、容易看懂的粤语解释；资料引用、材料名称、日期和资格原意保持不变。':'')+(language.script==='traditional'?'\n用户选择繁体解释。用繁体字聊天，原文引用保持原样。':'')+(awardConversation?`\n当前已经确认奖学金类别和培养层次。请回到用户最初的关切，不要再讲整套申请流程或要求用户自己找通知来代替回答。若问绩点是否有机会，先以同学的口吻温和接住，例如“先别急着把自己排除在外呀”，然后解释申请资格和获奖竞争的区别；按本轮条件准备材料、争取机会即可。不要以“不能判断”“关键看通知”作为整篇答复的开头。用约120–180字，最多两小段；流程、年度和出处放进下方可展开卡片。语气示例仅展示风格，不是政策：先别急着打退堂鼓呀。这个绩点本身不替你决定结果；课程合格若是本轮条件，也还要核对其他条件。符合后可以积极准备，而最终获奖再看相应测评与名额，科研竞赛等按适用规则计入。珈珈希望你争取到这份奖励。`: '');
 const accompaniment=awardConversation&&planned?{task:planned.task,requiresConfirmation:planned.requiresConfirmation}:{};
 let cacheKey:string|undefined;
 try{
 const endpoint=new URL(env.MODEL_ENDPOINT!);
 const deepseekOptions=endpoint.origin==='https://api.deepseek.com'
  ?{thinking:{type:'disabled'},response_format:{type:'json_object'}}
  :{};
 const request={
  model:env.MODEL_NAME,
  messages:[
   {role:'system',content:instructions},
   {role:'user',content:JSON.stringify({previous,dialogue,journey,reading,question,passages,conversation:general?'日常对话':'校园事务与一般建议',...(profile?{studentProfile:profile}:{}),...accompaniment})}
  ],
  temperature:general?0.65:0.4,
  max_tokens:850,
  ...deepseekOptions
 };
 const key=digest('model-answer:'+endpoint.href+':'+JSON.stringify(request));
 const cached=await guard.cachedAnswer(key);
 const withTask=(result:any)=>({...result,journey,...(awardConversation&&planned?{task:planned.task,requiresConfirmation:planned.requiresConfirmation}:extraPlan?.task?{task:extraPlan.task}:{})});
 if(cached)return withTask(cached);
 if(pending.has(key)||signal.aborted)return {mode:'search',journey,message:'这条问题正在处理，可以先查看相关指南。',links:links(hints)};
 pending.add(key);cacheKey=key;
 const allowance=await guard.reserveGeneration(ip);
 if(allowance!=='ok')return {
  mode:'limit',journey,
  message:allowance==='site'?'今天的全站 AI 额度已用完，北京时间零点恢复。你可以继续查看指南。':'这个网络今天的 AI 额度已用完，北京时间零点恢复。你可以继续查看指南。',
  links:links(hints)
 };
 const r=await fetch(endpoint,{
  method:'POST',
  headers:{Authorization:'Bearer '+env.MODEL_API_KEY,'Content-Type':'application/json'},
  signal:AbortSignal.any([AbortSignal.timeout(20000),signal]),
  body:JSON.stringify(request)
 });
 if(!r.ok)throw Error();const response=await r.json();const data=JSON.parse(String(response.choices?.[0]?.message?.content||'').replace(/^`{3}(?:json)?\s*|\s*`{3}$/g,''));
 if(typeof data.clarify==='string'&&data.clarify.length<400&&validAssistantMessage(data.clarify))return {mode:'clarify',journey,message:data.clarify,links:links(hints)};
 if(data.message!==undefined&&!validAssistantMessage(data.message))throw Error();
 if(journey.startsWith('award:')&&unsupportedScholarshipPromise(JSON.stringify(data)))throw Error();
 const rawItems=data.items??[];
 if(!Array.isArray(rawItems)||rawItems.length>6||(!data.message&&!rawItems.length))throw Error();
 const items=rawItems.map((x:any)=>{const p=passages.find(y=>y.id===x.source);if(!p||!validAssistantMessage(x.text)||x.text.length>800)throw Error();return {text:x.text,source:p.id,title:p.title+' · '+p.step,verified:p.verified,audience:p.audience,excerpt:p.text.startsWith('{')?'':p.text}});
 const result={mode:general?'conversation':'model',message:data.message||'',items,links:[],generalAdvice:!!data.message&&!general,...(general?{}:{trace:{stage:journey||'rag',docsChecked:reviewed.length,passagesChecked:passages.length,citedCount:items.length,verified:items.length>0}})};
 await guard.cacheAnswer(key,result);
 return withTask(result);
 }catch{return fallback}
 finally{if(cacheKey)pending.delete(cacheKey)}
 }
 return {modelReady:!!guard,answer:async(b:any,ip:string,signal:AbortSignal)=>companionFixedVoice(await answer(b,ip,signal),companionLanguage(b.language))};
}
