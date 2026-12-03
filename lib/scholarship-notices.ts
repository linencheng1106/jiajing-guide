type AwardLevel='ug'|'pg';
type AwardNotice={
 year:string,level:AwardLevel,unit:string,type:'application'|'results',eligibility:string,materials:string,
 deadline?:string,source:{title:string,url:string},
 published?:string,quote?:string,checked?:string,
};
const notices:AwardNotice[]=[
 {
  year:'2025–2026',level:'ug',unit:'武汉大学口腔医学院',type:'application',
  published:'2026-10-10',checked:'2026-12-04',quote:'评选学年度内必修课程考核全部合格',
  eligibility:'该通知面向口腔医学院 2022 级与 2023 级相关类别本科生。要求评选学年必修课程全部合格，并满足通知所列其他条件。',
  materials:'按原通知取用相应类别的测评表、申请表及名单表，另备成绩单原件和适用的科研、活动、荣誉等证明。',
  deadline:'2026-10-12T11:30:00+08:00',
  source:{title:'口腔医学院本科生申报通知及附件',url:'https://www.whuss.com/article/13622'},
 },
 {
  year:'2025–2026',level:'pg',unit:'武汉大学第二临床学院',type:'results',
  eligibility:'这份公示说明了个人申报和学院审核环节。该页未列完整申报资格。',
  materials:'公示页未提供申请材料清单，请向培养单位查询研究生评审通知。',
  source:{title:'第二临床学院研究生拟推荐名单公示',url:'https://www.znhospital.cn/graduate_student_notice_detail/17885.html'},
 },
];

export function scholarshipComparison(level:string,now=new Date(),requestedYear=''){
 const [year,month]=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit'}).format(now).split('-').map(Number);
 const start=month>=9?year:year-1;
 const actualCurrentYear=start+'–'+(start+1);
 const match=/^(20\d{2})[–-](20\d{2})$/.exec(requestedYear);
 const currentYear=match&&Number(match[2])===Number(match[1])+1?match[1]+'–'+match[2]:actualCurrentYear;
 const applicable=notices.filter(notice=>notice.level===level);
 const current=applicable.filter(notice=>notice.year===currentYear);
 const examples=applicable.filter(notice=>notice.year!==currentYear).sort((a,b)=>b.year.localeCompare(a.year));
 const card=(notice:AwardNotice)=>({
  ...notice,state:notice.type==='results'?'公示参考':notice.deadline&&Date.parse(notice.deadline)<now.valueOf()?'已截止':'申报通知',
  deadlineLabel:notice.deadline?notice.deadline.slice(0,16).replace('T',' ')+'（北京时间）':'原公示未列申报截止日',
 });
 return {currentYear,actualCurrentYear,current:current.map(card),examples:examples.map(card)};
}
