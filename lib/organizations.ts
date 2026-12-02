import type {Entry} from './data.ts';

const directory=[
 {slug:'office-gat',group:'school',number:'3.1',title:'武汉大学港澳台事务办公室',summary:'咨询港澳台学生专项通知、交流项目和活动。',keywords:['港澳台办','港澳台事务办公室']},
 {slug:'office-undergrad',group:'school',number:'1.2',title:'本科生院',summary:'查本科选课、转专业、学籍证明和教务通知。',keywords:['本科生院','本科教务','选课','学籍']},
 {slug:'office-graduate',group:'school',number:'1.4',title:'研究生院',summary:'查研究生学籍、在读证明和成绩单的办理入口。',keywords:['研究生院','在读证明','研究生教务']},
 {slug:'office-aid',group:'school',number:'1.3',title:'党委学生工作部',summary:'查本科奖助评审、结果和学生事务通知。',keywords:['学生工作部','学工部','咨询奖助']},
 {slug:'office-service',group:'school',number:'1.5',title:'综合事务服务中心',summary:'按事项找校园卡、学籍证明等业务的办理窗口。',keywords:['服务中心','一站式','补办校园卡']},
 {slug:'office-college',group:'campus',number:'2.6',title:'学院本科办与辅导员',summary:'核对本人学籍、培养方案、课程认定或学院申报安排。',keywords:['学院本科办','辅导员','学院教务','核对学籍','学籍证件'],contact:{title:'从学校官网进入所在院系',url:'https://www.whu.edu.cn/'}},
 {slug:'office-sports',group:'campus',number:'2.4',title:'武汉大学体育部',summary:'查体测通知、预约入口和成绩。',keywords:['体育部','珞珈体育','体测预约'],channel:'微信搜索「珞珈体育」，确认与下方服务号截图一致。'},
 {slug:'org-ipca',group:'regional',number:'3.2',title:'武汉大学港澳台学生交流协会（IPCA）',summary:'了解港澳台学生交流、迎新与校园文化活动。',keywords:['IPCA','港澳台学生交流协会','港澳台学生在武大'],channel:'可查阅武汉大学新闻网的活动报道，再向学院核对当期招新及联络渠道。'},
 {slug:'org-hong-kong',group:'regional',number:'3.3',title:'港生会',summary:'想认识香港同学，可向辅导员咨询现有交流渠道。',keywords:['港生会','香港学生组织'],shared:true},
 {slug:'org-macao',group:'regional',number:'3.3',title:'澳生会',summary:'想认识澳门同学，可向辅导员咨询现有交流渠道。',keywords:['澳生会','澳门学生组织'],shared:true},
 {slug:'org-taiwan',group:'regional',number:'3.3',title:'台生会',summary:'想认识台湾同学，可向辅导员咨询现有交流渠道。',keywords:['台生会','台湾学生组织'],shared:true},
 {slug:'org-student-union',group:'student',number:'2.1',title:'武汉大学学生会',summary:'关注校级学生活动，以及学生会转发的通知。',keywords:['武汉大学学生会','校学生会'],channel:'查看原资料所列的校学生会公众号，搜索时核对其认证主体。'},
 {slug:'org-student-rights',group:'student',number:'2.2',title:'武汉大学学生会权益部',summary:'查询学生权益活动与校园生活相关资讯。',keywords:['学生会权益部','全心权益'],channel:'微信搜索「武汉大学全心权益」，核对账号与下方截图是否一致。'},
 {slug:'org-college-union',group:'student',number:'2.3',title:'各院系学生会',summary:'咨询院内活动、赛事报名及学院学生权益反馈。',keywords:['院系学生会','学院学生会'],contact:{title:'从学校官网进入所在院系',url:'https://www.whu.edu.cn/'}},
 {slug:'org-clubs',group:'student',number:'2.5',title:'武汉大学社团指导中心',summary:'查社团活动通知和社团参加方式。',keywords:['社团指导中心','社团中心','学生社团'],channel:'查看原资料中的社团中心公众号截图，按当期通知核对。'},
];

export function organizationEntries(published:Entry[],hidden:Set<string>):Entry[]{
 const handbook=published.find(entry=>entry.slug==='help-handbook');
 if(!handbook)return published;
 const blocksByNumber=new Map<string,any[]>();
 for(const section of handbook.sections){
  let group:any[]|undefined;
  for(const block of section.blocks||[]){
   const heading=block.type==='text'&&/^([123]\.\d+)[ 　]/.exec(block.text);
   if(heading){group=[];blocksByNumber.set(heading[1],group)}
   else group?.push(block);
  }
 }
 const bySlug=new Map(published.map(entry=>[entry.slug,entry]));
 const organizations=directory.flatMap(item=>{
  if(hidden.has(item.slug))return [];
  const current=bySlug.get(item.slug);
  if(current?.organizationGroup)return [current]; // Allow an editor to maintain a replacement in the existing admin flow.
  const blocks=item.shared?[]:blocksByNumber.get(item.number)||[];
  const manualLink=blocks.find(block=>block.type==='link'&&block.href?.startsWith('https://'));
  const contact=item.contact||(manualLink?{title:manualLink.label,url:manualLink.href}:undefined);
  const sources=[...(current?.sources||[])];
  if(contact&&!sources.some(s=>s.url===contact.url))sources.push(contact);
  const sections=[...(current?.sections||[])];
  if(blocks.length)sections.push({
   title:'原资料与操作截图',
   text:blocks.map(b=>b.text||b.label||b.caption).filter(Boolean).join('\n'),
   blocks
  });
  if(item.shared)sections.push({
   title:'怎样进一步联系',
   text:'原指南把港生会、澳生会、台生会同列为地区学生交流组织。可请年级辅导员确认当年有无公开联络或招新方式。',
   blocks:[{type:'text',text:'原指南把港生会、澳生会、台生会同列为地区学生交流组织。可请年级辅导员确认当年有无公开联络或招新方式。'},{type:'link',href:'/help/org-peers',label:'查看原指南的共同联络说明'}]
  });
  return [{
   slug:item.slug,kind:'help',title:current?.edited?current.title:item.title,
   summary:current?.edited?current.summary:item.summary,category:'组织与求助',audience:current?.audience||'武汉大学学生',
   status:current?.status||(item.shared?'当期联络待核实':'原资料指引 · 当期信息请核对'),
   verified:current?.verified||null,ai:current?.ai||false,published:true,
   keywords:[...new Set([...item.keywords,...(current?.keywords||[])])],
   sources,sections,contact,channel:item.channel,organizationGroup:item.group
  }];
 });
 const remaining=published.filter(entry=>!directory.some(item=>item.slug===entry.slug)).map(entry=>{
  if(entry.slug!=='org-peers'||!blocksByNumber.has('3.3'))return entry;
  const blocks=blocksByNumber.get('3.3')!;
  return {...entry,sections:[...entry.sections,{title:'原指南的共同说明',text:blocks.map(b=>b.text||'').join('\n'),blocks}]}
 });
 return [...remaining,...organizations];
}

