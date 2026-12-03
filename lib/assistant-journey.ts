import {norm,type Entry} from './data.ts';
import {scholarshipComparison} from './scholarship-notices.ts';

const chsiStages=['start','register','verify','missing','record','report'] as const;
const awardTracks=['choose','hkmo','tw'] as const;
const levels=['choose','ug','pg'] as const;
const journeyIds=new Set([
 ...chsiStages.map(stage=>'chsi:'+stage),
 ...awardTracks.flatMap(track=>levels.map(level=>'award:'+track+':'+level))
]);

export function assistantText(input:string){
 return norm(input)
  .replace(/唔到/g,'不了').replace(/冇/g,'没有').replace(/咗/g,'了')
  .replace(/登入|登陆/g,'登录').replace(/研究生|碩士|硕士|博士/g,'研究生')
  .replace(/嗰|個/g,'个').replace(/門/g,'门').replace(/點樣|点样/g,'怎么').replace(/路径([3三])/g,'途径$1')
  .replace(/類型/g,'类型').replace(/唔支援|不支援/g,'不支持').replace(/搵唔到|揾唔到/g,'找不到').replace(/喺邊|喺边/g,'在哪');
}
function chsiScreenshot(q:string){
 return q.startsWith('这是报错截图里的提示:')&&
  (/学信网|学信档案/.test(q)||(/高等教育.{0,20}学业信息/.test(q)&&/核验|证件类型/.test(q)));
}

export function assistantJourney(question:string, incoming:unknown, previous:string){
 const prior=typeof incoming==='string'&&journeyIds.has(incoming)?incoming:'';
 const q=assistantText(question).replace(/证件类型不匹配|证件不匹配/g,'证件类型不支持');
 const historical=assistantText(previous);
 const wantsAward=/奖助|奖学金/.test(q);
 const missing=/((没有|找不到|不见|看不到).{0,8}(途径[三3]|客服协助))|只(有|看到)途径[一1和二2、]+/.test(q);
 const wantsChsi=/学信网|学信档案|途径[三3]|在线验证报告/.test(q)||chsiScreenshot(q);
 const other=/海底捞|学生优惠|学生票|医保|电动车|电单车|校园卡|珞珈e卡|宿舍|选课|退课|支付宝|图书馆|微信学生/.test(q);
 if(other&&!wantsChsi&&!wantsAward)return '';
 if(wantsAward||(!wantsChsi&&(prior.startsWith('award:')||(!prior&&/奖学金/.test(historical))))){
  const [,,savedLevel]=prior.split(':');
  const savedTrack=prior.split(':')[1];
  const level=/研究生/.test(q)?'pg':/本科|大一|大二|大三|大四/.test(q)?'ug':levels.find(x=>x===savedLevel)||'choose';
  const track=/台湾|台籍|台胞|^我是台生/.test(q)?'tw':/香港|澳门|港澳(?!台)|华侨|^港生|^澳生/.test(q)?'hkmo':awardTracks.find(x=>x===savedTrack)||'choose';
  return 'award:'+track+':'+level;
 }
 if(wantsChsi||/学籍/.test(q)||prior.startsWith('chsi:')||(!prior&&/学信网|学信档案/.test(historical))){
  if(missing)return 'chsi:missing';
  if(/验证报告/.test(q))return 'chsi:report';
  if(/查不到学籍|查不到.*学籍|看不到.*学籍|没有.*学籍|没有显示学籍/.test(q))return 'chsi:record';
  if(/证件类型不支持/.test(q)&&/注册/.test(historical)&&!/登录|核验/.test(q))return 'chsi:register';
  if(/身份核验|实名认证|证件类型不支持|登录后.*核验|高等教育.*学业信息/.test(q)&&!/注册/.test(q))return 'chsi:verify';
  if(/注册/.test(q))return 'chsi:register';
  if(prior.startsWith('chsi:'))return prior;
  if(/注册/.test(historical))return 'chsi:register';
  return 'chsi:start';
 }
 return '';
}

export function journeyAnswer(journey:string,question:string, all:Entry[],previous=''){
 const q=assistantText(question);
 const find=(slug:string)=>all.find(e=>e.slug===slug);
 const entryLink=(e:Entry)=>({slug:e.slug,kind:e.kind,title:e.title});
 if(journey==='chsi:verify'&&/^(?:证件(?:类型)?不(?:支持|匹配)|证件类型不匹配)$/.test(q)){
  const e=find('chsi');
  if(e)return {mode:'clarify',message:'这条提示出现在注册表，还是登录后的身份核验页？两个环节的处理入口不同。',choices:['注册时证件类型不支持','登录后身份核验证件类型不支持'],links:[entryLink(e)]};
 }
 if(journey==='chsi:missing'){
  const e=find('chsi'), section=e?.sections[3];
  const note=e?.officialNotes?.find((n:any)=>n.key==='chsi-verify');
  if(!e||!section||!norm(section.title).includes('途径3'))return;
  const image=section.blocks?.find((b:any)=>b.type==='image');
  const help=e.sources.find(s=>s.title.includes('联系我们'));
  return {mode:'step',message:'你卡在登录后的身份核验。先用同一个账号打开网页版学信档案，查看页面实际提供的核验方式。',
   task:{id:journey,topic:'学信网认证',title:'找不到「途径 3」',slug:e.slug,anchor:'step-4',
    condition:'适用于已登录学信档案，身份核验页没有「客服协助验证」选项的同学。',
    steps:['如果页面提供高等教育学业信息核验，按实际情况选「在校大学生」或相应学历状态，再填页面要求的就读或毕业学校。','如果网页和 App 都没有适用选项，请通过学信网官方帮助渠道说明页面提示和已经尝试的方式。'],
    verified:note?.verified, image:image?.src, imageCaption:image?.caption,
    source:note?.sources?.find((s:any)=>s.url?.includes('/brcxff.jsp'))||e.sources.find(s=>s.title.includes('查询本人学籍')), help},
   links:[],choices:[]};
 }
 if(journey==='chsi:verify'&&(chsiScreenshot(q)||q==='继续办理')){
  const e=find('chsi'),section=e?.sections[0];
  const note=e?.officialNotes?.find((n:any)=>n.key==='chsi-verify');
  if(!e||!section||!note?.sections?.[1])return;
  const image=section.blocks?.find((b:any)=>b.type==='image'&&b.src.endsWith('/chsi-03.webp'));
  return {mode:'step',message:'这段提示更像是学信档案的身份核验。先确认具体是哪一种核验方式显示证件不支持。',
   task:{id:journey,topic:'学信网认证',title:'查看当前可用的身份核验方式',slug:e.slug,anchor:'note-chsi-verify-2',
    condition:'适用于学信档案身份核验。不同账号可用的方式以页面显示为准。',
    steps:['在同一账号的网页版学信档案中查看身份核验入口与可选方式。','如果页面提供高等教育学业信息核验，按页面要求选择实际学籍状态并填学校。'],
    verified:note.verified,image:image?.src,imageCaption:image?.alt,source:note.sources?.[0],
    help:e.sources.find(s=>s.title.includes('联系我们'))},
   links:[],choices:['我的页面没有途径3','登录后查不到学籍']};
 }
 if(!journey.startsWith('award:'))return;
 const [,track,level]=journey.split(':');
 const hkmo=find('scholarship-hkmo'),tw=find('scholarship-tw');
 const awards=[hkmo,tw].filter((e):e is Entry=>Boolean(e));
 if(track==='choose'&&awards.length)return {mode:'clarify',message:'可以，我们一起看看申请机会。你问的是港澳及华侨学生奖学金，还是台湾学生奖学金？',choices:awards.map(e=>e.title),links:awards.map(entryLink)};
 const e=track==='hkmo'?hkmo:tw;
 if(!e)return;
 if(level==='choose')return {mode:'clarify',message:'好，就看'+e.title+'。再确认一下：你是本科生还是研究生？这会影响适用的申请条件。',choices:['本科生','研究生'],links:[entryLink(e)]};
 const example=level==='ug'?find('aid-handbook'):undefined;
 const help=find(level==='ug'?'office-undergrad':'office-gat');
 const requestedYear=/(20\d{2})[–—-](20\d{2})/.exec(q);
 const comparison=scholarshipComparison(level,new Date(),requestedYear?requestedYear[1]+'–'+requestedYear[2]:'');
 const concern=assistantText(previous+' '+question);
 const gpa=/(?:绩点|gpa)(\d(?:\.\d{1,2})?)/i.exec(concern)?.[1];
 const eligibility=/绩点|gpa|挂科|能申请|可以申请|有机会|能拿|能获/.test(concern);
 const requiresConfirmation=/截止|日期|哪天|现在能/.test(q)&&!comparison.current.length;
 return {mode:'step',requiresConfirmation,message:requiresConfirmation
  ?'现有资料是往期通知，我还不能确认你所在单位本轮的截止日。请先查当期通知或问培养单位。'
  :eligibility?(gpa?'绩点 '+gpa+' 先别让你打退堂鼓。':'先别急着否定自己。')+'申请资格和最后能否获奖是两回事，仅凭绩点还不能下结论。如果本轮要求课程合格，你还要核对身份、年级等其他申请条件；通过资格审核后，再按对应测评看成绩和适用的科研、竞赛等表现。可以先把成绩单和已有经历整理起来，珈珈也希望你争取到这份奖励！'
  :'好，我们就看'+e.title+'的'+(level==='ug'?'本科生':'研究生')+'申请。先核对本轮资格，再准备成绩单和要求的证明材料；能申请与最后获奖是两回事。我把步骤和通知对照放在下面，需要时再展开看。',
  task:{id:journey,topic:'港澳台专项奖学金',title:e.title+' · '+(level==='ug'?'本科生':'研究生'),
   slug:e.slug,anchor:level==='ug'?'undergraduate':'graduate',
   condition:'适用于查找相关申报入口。本期资格、名额、材料和截止日以所在单位当期通知为准。',
   steps:level==='ug'?['在学院通知中确认申请类别和适用学年。','下载当期申请表和测评附件，再对照准备成绩单及所需证明。']:
    ['联系培养单位或研究生辅导员，查本轮研究生专项通知。','核对申报对象、所需证明和本单位提交时间。'],
   comparison,example:example?.sections[2]?{slug:example.slug,anchor:'step-3'}:undefined,
   help:help?{slug:help.slug,title:help.title}:undefined},
  links:[],choices:[]};
}
