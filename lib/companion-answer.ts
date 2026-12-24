import type {Entry} from './data.ts';
import {companionConditions} from './companion.ts';

export function companionFallback(journey:string,question:string,all:Entry[]){
 const different=/这里不一样|没有这个选项|试过.*不行|还是不行|依然不行/.test(question);
 if(journey==='arrival:card'){
  const e=all.find(d=>d.slug==='newcomer-handbook');if(!e)return;
  return {mode:'step',journey,message:different?'先停在校园卡这一步。记下提示文字，确认领取还是绑定环节有问题，再通过学院或官方校园卡服务核对。不要把密码或完整卡号发来。':'先把校园卡领用和状态核对办好。按学院指引领取卡片，再在官方校园卡服务查看状态；显示异常时，把提示记下来。',
   task:{id:journey,topic:'新生报到',title:'领取与核对校园卡',slug:e.slug,anchor:'part-2-2',condition:'适用于核对新生校园卡。实际领取安排以学院当年通知为准。',
    steps:['按学院当年报到指引确认校园卡领取方式和地点。','在官方校园卡服务核对卡片状态，姓名有误或绑定失败时记录提示，向学院或官方服务核对。'],help:{slug:'office-undergrad',title:'本科生院与学院教务咨询入口'}}};
 }
 if(!journey.startsWith('chsi:'))return;
 const e=all.find(d=>d.slug==='chsi');if(!e)return;
 const stage=journey.split(':')[1];
 if(stage==='register'&&/注册/.test(question)&&!/证件|继续|这里不一样|不支持/.test(question))return;
 if(stage==='start')return {mode:'clarify',journey,message:'先找准环节，我们就不用从头绕一遍了。现在是注册账号、登录后的身份核验，还是查不到学籍？',choices:['注册时证件类型不支持','登录后身份核验','登录后查不到学籍'],links:[{slug:e.slug,kind:e.kind,title:e.title}]};
 const key=stage==='missing'||stage==='verify'?'chsi-verify':stage==='register'?'chsi-start':stage==='record'?'chsi-record':'chsi-report';
 const note=e.officialNotes?.find((n:any)=>n.key===key);
 if(!note?.sections?.length)return;
 const index=stage==='verify'||stage==='missing'?Math.min(1,note.sections.length-1):0;
 const section=note.sections[index];
 return {mode:'step',journey,requiresConfirmation:different,message:different?'好，不从注册重新来。你已经到了「'+note.title+'」。请补充你在网页还是 App、页面实际有哪些选项；如果都不适用，把已试的方法整理给官方帮助渠道核对。':'我们接着看「'+note.title+'」。我把对应段落放进任务单，先核对这一环节，再继续下一步。',
  task:{id:journey,topic:'学信网认证',title:note.title,slug:e.slug,anchor:'note-'+key+'-'+(index+1),condition:note.audience||e.audience,
   steps:[...(stage==='register'?['按 Enson 指南第1.3步，“证件类型”务必选择“其他”，证件号码与姓名按第1.1步填写。']:stage==='missing'?['原稿常见问题2说明了网页版和 App 都没有途径3时的注销及重新注册流程，操作前请核对注销须知。']:[]),section.text,'页面不同或仍无法办理时，记录提示与已经尝试的方法，通过学信网官方帮助渠道核对。'],verified:note.verified,
   source:note.sources?.[0],help:e.sources.find(s=>s.title.includes('联系我们'))},links:[{slug:e.slug,kind:e.kind,title:e.title}],choices:[]};
}

export function companionEvidence(result:any,all:Entry[],preferences:any={}){
 if(!result?.task)return result;
 const task=result.task,e=all.find(d=>d.slug===task.slug);if(!e)return result;
 const match=/^note-(.+)-(\d+)$/.exec(task.anchor||'');
 const note=match?e.officialNotes?.find((n:any)=>n.key===match[1]):undefined;
 const section=note?note.sections[Number(match![2])-1]:/^step-\d+$/.test(task.anchor)?e.sections[Number(task.anchor.slice(5))-1]:undefined;
 const block=task.anchor?.startsWith('part-')?e.sections.flatMap(s=>(s as any).blocks||[]).find((b:any)=>b.anchor===task.anchor):undefined;
 const text=section?.text||block?.text;
 const evidence:any[]=text?[{title:(note?.title||e.title)+' · '+(section?.title||'原稿步骤'),text,anchor:task.anchor,kind:note?'站内核对说明':'学生实操原稿'}]:[];
 if(task.source?.url)evidence.push({title:task.source.title,text:'打开正式来源核对当前规则；站内说明并非该网页逐字原文。',url:task.source.url,kind:'官方入口'});
 if(task.comparison)for(const notice of [...task.comparison.current,...task.comparison.examples]){
  evidence.push({title:notice.source.title+' · '+notice.year+' · '+notice.unit,text:notice.eligibility+'\n'+notice.materials+'\n'+notice.deadlineLabel,url:notice.source.url,kind:'通知内容摘要（非逐字原文）'});
  if(notice.quote)evidence.push({title:notice.source.title+' · 发布 '+notice.published+' · 复核 '+notice.checked,text:notice.quote,url:notice.source.url,kind:'通知原句节选（仅限该通知所列对象）'});
 }
 const conditions=companionConditions(preferences);
 if(task.id.startsWith('award:')){
  const [,track,level]=task.id.split(':');
  conditions.region=track==='tw'?'tw':conditions.region==='tw'?'':conditions.region;
  conditions.level=level;
 }
 return {...result,task:{...task,evidence,conditions}};
}

export function companionFixedVoice(result:any,language:any){
 if(language?.tone!=='cantonese'||['model','conversation','scope','limit'].includes(result.mode))return result;
 let message='';
 if(result.task?.id==='chsi:missing')message=/这里不一样|不从注册/.test(result.message)?'好，唔使由註冊重新嚟。你而家已經到咗身份核驗呢一步。你用緊網頁定 App？畫面實際有邊幾個選項？講返提示文字就得，唔使傳證件號碼。':'你而家卡喺登入後嘅身份核驗。先用同一個帳號開網頁版學信檔案，睇清楚實際提供邊啲核驗方式。我將對應指南放喺任務單，唔使由頭搵。';
 else if(result.task?.id?.startsWith('chsi:'))message='我哋接住睇「'+result.task.title+'」。先對照任務單嗰一節；如果畫面唔同，講返入口同提示，我陪你逐步核對。';
 else if(result.task?.id?.startsWith('award:'))message='好，我哋睇「'+result.task.title+'」。申請資格同最後攞唔攞到獎係兩回事，唔好只憑績點就放棄。先核對所屬單位本輪通知，再整理成績同適用證明；下面嘅往期資料只供參考，唔當成本期要求。珈珈陪你準備。';
 else if(result.task?.id==='arrival:card')message='先搞清楚領卡定綁定嗰一步。跟學院當年指引領卡，再喺官方校園卡服務核對狀態；有錯誤提示就記低文字，唔好傳密碼或者完整卡號。';
 else if(result.mode==='clarify'&&result.journey?.startsWith('award:'))message=result.journey.split(':')[1]==='choose'?'你想睇港澳及華僑學生獎學金，定臺灣學生獎學金？揀返適用類別，我再幫你睇。':'本科生同研究生可能要睇唔同通知。你係本科生定研究生？';
 else if(result.mode==='clarify'&&result.journey?.startsWith('chsi:'))message='你而家卡喺邊一步：註冊、登入後身份核驗，定查唔到學籍？揀返對應環節，我哋唔使兜圈。';
 return message?{...result,message,languageNote:'粤语文字为产品试用表达，待目标同学审阅；资料原文保持原样。'}:result;
}
