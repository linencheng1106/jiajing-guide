// Shared, deterministic task rules. No model output is executed as an action.
export type CompanionConditions={region:string,level:string,stage:string};
export type CompanionLanguage={script:string,tone:string};
export function companionAcademicText(text:string){
 return text.replace(/(?<![\dA-Za-z])(20\d{2})[-—–](20\d{2})(?=学年|學年)/g,(full,a,b)=>Number(b)===Number(a)+1?a+'–'+b:full);
}
export type CompanionTask={
 version:1,id:string,title:string,topic:string,slug:string,anchor:string,condition:string,
 steps:string[],cursor:number,tried:string[],checked:number[],questions:string[],
 status:'未开始'|'进行中'|'等待补充'|'等待外部确认'|'用户确认完成',
 conditions:CompanionConditions,created:string,updated:string,verified:string,
 evidence:{title:string,text:string,url?:string,anchor?:string,kind:string}[],
 help?:{title:string,url?:string,slug?:string},comparison?:any
};
export function companionConditions(value:any):CompanionConditions{
 const pick=(key:string,allowed:string[])=>allowed.includes(value?.[key])?value[key]:'';
 return {region:pick('region',['hk','mo','tw','overseas']),level:pick('level',['ug','pg']),stage:pick('stage',['new','current','graduate'])};
}
export function companionLanguage(value:any):CompanionLanguage{
 return {script:value?.script==='traditional'?'traditional':'simplified',tone:value?.tone==='cantonese'?'cantonese':'mandarin'};
}
export function companionJourney(journey:string,value:any,refresh=false){
 if(!journey.startsWith('award:'))return journey;
 const prefs=companionConditions(value),parts=journey.split(':');
 if(prefs.region&&(parts[1]==='choose'||refresh))parts[1]=prefs.region==='tw'?'tw':'hkmo';
 if(prefs.level&&(parts[2]==='choose'||refresh))parts[2]=prefs.level;
 return parts.join(':');
}
export function companionFromStep(step:any,conditions:any,old?:CompanionTask,now=new Date().toISOString()):CompanionTask{
 const same=old?.id===step.id&&old.comparison?.currentYear===step.comparison?.currentYear&&JSON.stringify(old.steps)===JSON.stringify(step.steps.slice(0,12).map((s:string)=>s.slice(0,1600)));
 return {version:1,id:step.id,title:step.title,topic:step.topic,slug:step.slug,anchor:step.anchor,
 condition:step.condition,steps:step.steps.slice(0,12).map((s:string)=>s.slice(0,1600)),cursor:same?Math.min(old.cursor,step.steps.length-1):0,
 tried:same?old.tried:[],checked:same?old.checked:[],questions:same?old.questions:[],
 status:same?old.status:'未开始',conditions:companionConditions(step.conditions||conditions),created:same?old.created:now,updated:now,
 verified:step.verified||'',evidence:step.evidence||[],help:step.help,comparison:step.comparison};
}
export function companionTransition(task:CompanionTask,event:string,value='',now=new Date().toISOString()):CompanionTask{
 const next={...task,tried:[...task.tried],checked:[...task.checked],questions:[...task.questions],updated:now};
 if(event==='tried'){
  const text=next.steps[next.cursor];
  if(text&&!next.tried.includes(text))next.tried.push(text);
  next.cursor=Math.min(next.cursor+1,next.steps.length-1);next.status='进行中';
 }
 if(event==='different'){
  next.status='等待补充';
  if(!next.questions.includes('当前页面与指南不同，请补充入口和报错文字。'))next.questions.push('当前页面与指南不同，请补充入口和报错文字。');
 }
 if(event==='waiting')next.status='等待外部确认';
 if(event==='complete')next.status='用户确认完成';
 if(event==='reopen')next.status='进行中';
 if(event==='note'&&value.trim())next.questions=[...next.questions,value.trim().slice(0,250)].slice(-8);
 if(event==='check'){
  const index=Number(value);
  if(Number.isInteger(index)&&index>=0&&index<next.steps.length)next.checked=next.checked.includes(index)?next.checked.filter(n=>n!==index):[...next.checked,index];
 }
 return next;
}
export function validCompanionTask(value:any):value is CompanionTask{
 return value?.version===1&&typeof value.id==='string'&&/^(chsi:(start|register|verify|missing|record|report)|award:(tw|hkmo):(ug|pg)|arrival:card)$/.test(value.id)
  &&['title','topic','slug','anchor','condition','created','updated','verified'].every(k=>typeof value[k]==='string'&&value[k].length<1600)
  &&['未开始','进行中','等待补充','等待外部确认','用户确认完成'].includes(value.status)
  &&['steps','tried','questions'].every(k=>Array.isArray(value[k])&&value[k].length<=12&&value[k].every((s:any)=>typeof s==='string'&&s.length<=1600))
  &&value.steps.length>0&&Number.isInteger(value.cursor)&&value.cursor>=0&&value.cursor<value.steps.length
  &&Array.isArray(value.checked)&&value.checked.every((n:any)=>Number.isInteger(n)&&n>=0&&n<value.steps.length)
  &&!!value.conditions&&typeof value.conditions==='object'
  &&(!value.help||typeof value.help.title==='string')
  &&(!value.comparison||typeof value.comparison.currentYear==='string'&&['current','examples'].every(k=>Array.isArray(value.comparison[k])&&value.comparison[k].length<=12&&value.comparison[k].every((n:any)=>n&&['year','unit','state','eligibility','materials','deadlineLabel'].every(f=>typeof n[f]==='string')&&typeof n.source?.title==='string'&&typeof n.source?.url==='string')))
  &&Array.isArray(value.evidence)&&value.evidence.length<=16&&value.evidence.every((e:any)=>e&&typeof e.title==='string'&&typeof e.text==='string'&&typeof e.kind==='string'&&e.text.length<10000);
}
export function companionOcrMarks(data:any,width:number,height:number){
 const lines=(data?.blocks||[]).flatMap((b:any)=>(b.paragraphs||[]).flatMap((p:any)=>p.lines||[]));
 return lines.filter((line:any)=>Number(line.confidence)>=55&&/证件|證件|核验|核驗|不支持|途径|途徑|学籍|學籍|失败|失敗|错误|錯誤|验证|驗證/.test(line.text||''))
  .map((line:any)=>{const b=line.bbox||{};return {x:Math.max(0,b.x0),y:Math.max(0,b.y0),right:Math.min(width,b.x1),bottom:Math.min(height,b.y1)}})
  .filter((b:any)=>[b.x,b.y,b.right,b.bottom].every(Number.isFinite)&&b.right>b.x&&b.bottom>b.y).slice(0,12);
}
