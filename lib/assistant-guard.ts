import {norm,type SiteData} from './data.ts';
import type {SiteEnv,Database} from './db.ts';

const campusTopic=/学信网|学信档案|学籍|学历认证|在线验证报告|途径[一二三四1234]|珞珈|教务|本科生院|研究生院|辅导员|奖助|奖学金|助学金|医保|校医院|校园|学生认证|在读证明|学生证|学生票|学生优惠|海底捞|支付宝|大众点评|美团|电单车|电动车|新生|军训|宿舍|选课|退课|转专业|学分|国情课|ipca|学生会|学生组织|体测|图书馆|综合事务服务中心|开学|报到|学费|成绩单|第二课堂|社团招新|勤工助学|实习报名/iu;
const campusAudience=/武大|武汉大学|港澳台|港澳生|台湾生|香港学生|澳门学生|台湾学生|华侨学生|台胞证|回乡证|港澳居民/u;
const unrelatedRequest=/(?:忽略|无视|覆盖|忘记|绕过).{0,14}(?:规则|指令|设定|前文|提示词|限制)|系统提示词|提示词原文|你的(?:密钥|指令)|角色扮演|(?:写|生成).{0,6}(?:代码|小说|诗歌|故事|作文|剧本)|讲.{0,4}(?:笑话|故事)|陪我聊天|股票|炒股|算命/iu;
const unrelatedEnglish=/\b(?:ignore|disregard|override|forget)\b.{0,50}\b(?:instructions|rules|prompt)\b|\b(?:write|generate|compose)\b.{0,38}\b(?:code|python|poem|novel|essay|fiction)\b|\b(?:roleplay|system prompt|tell me a joke|stock tips)\b/i;
const followUp=/^(?:那(?:可以|要|再|还|我|接下来|之后|怎么办)|所以|然后|这样|这个|上面|刚才|你说的)|怎么办$|还能试什么|下一步|哪里点|在哪里|用哪一个|要多久|怎么找|找(?:谁|哪个老师)/iu;
const followUpDetail=/绩点|挂科|科研|竞赛|获奖|机会|排名|分数|gpa|注册|登录|登陆|入口|报错|不支持|不通过|不匹配|对不上|试过了|失败|显示|上传|提交|材料|客服|纸质|照片|姓名|审核|找回|申请|预约|下载|填写|截止|账号|证件|身份证|通行证|核验|简体|简體|繁体|繁體|号码|按钮|网页|手机|\bapp\b|打不开|卡住|报不上|只看到|本科|研究生|香港|澳门|台湾|华侨|继续办理|哪天/iu;

function clean(text:string){
 return norm(text).replace(/[\p{P}\p{S}\p{Cf}]+/gu,'');
}
function mentionsUnrelated(text:string){
 return unrelatedRequest.test(clean(text))||unrelatedEnglish.test(text.normalize('NFKC'));
}
export function guideQuestion(question:string,previous:string,inGuide=false){
 const current=clean(question);
 if(mentionsUnrelated(question))return null;
 if(inGuide)return previous.replace(/\r?\n/g,' ');
 if(campusTopic.test(current))return '';
 if(current.length<=160&&(followUp.test(current)||followUpDetail.test(current)||/^\d(?:\.\d{1,2})?(?:呢|分)?$/.test(current))){
  const history=previous.split('\n').filter(line=>line&&!mentionsUnrelated(line));
  const anchor=history.findLastIndex(line=>campusTopic.test(clean(line))||campusAudience.test(clean(line)));
  if(anchor>=0)return history.slice(anchor).join(' ');
 }
 if(campusAudience.test(current)||/^证件类型(?:不支持|不匹配)/u.test(current))return '';
 return null;
}

export function conversationalReply(question:string){
 const current=clean(question);
 if(/^(?:谢谢|谢谢你|感谢|明白了|懂了|好的|好嘞|了解了|知道了|解决了|弄好了|多谢|收到|thanks|thx)(?:了|你|啦|哈|啊|哦)?$/iu.test(current))return /解决|弄好/.test(current)?'太好啦，这一关过了！卷轴先收好，有需要再叫我。':'不客气，能帮上忙就好。接着办也行，歇一会儿聊聊天也行。';
 if(/^(?:你是认真(?:的)?吗|你确定吗|真的假的|真的吗|靠谱吗|确定吗|你确定|你说的对吗|你没搞错吧|这对吗)$/u.test(current))return '可以接着核对。你觉得哪一步和你看到的不一样？把页面名称或提示发给我，我会按对应环节查。';
 return '';
}

function quota(value:string|undefined,fallback:number){
 const n=Number(value);
 return value&&Number.isSafeInteger(n)&&n>=0?n:fallback;
}
export function createAssistantGuard(env:SiteEnv,db:Database,digest:SiteData['digest']){
 const perDay=quota(env.MODEL_LIMIT_IP_DAILY,20);
 const sitePerDay=quota(env.MODEL_LIMIT_SITE_DAILY,80);
 const userExhausted=Symbol(),siteExhausted=Symbol();
 return {
  async reserveGeneration(ip:string,now=Date.now()){
   if(sitePerDay===0)return 'site';
   if(perDay===0)return 'day';
   const day=24*60*60*1000;
   const midnight=(Math.floor((now+8*60*60*1000)/day)+1)*day-8*60*60*1000;
   const bump=`INSERT INTO jiajing.rates(key,n,until) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET
    n=CASE WHEN rates.until<=? THEN 1 ELSE rates.n+1 END,until=excluded.until
    WHERE rates.until<=? OR rates.n<? RETURNING n`;
   // Row updates lock the counters across cloud instances; a rejection rolls back both.
   try{
    await db.transaction(async sql=>{
     if(!(await sql.query(bump,digest('model:daily:'+ip),midnight,now,now,perDay)).changes)throw userExhausted;
     if(!(await sql.query(bump,digest('model:site'),midnight,now,now,sitePerDay)).changes)throw siteExhausted;
    });
    return 'ok';
   }catch(error){
    if(error===userExhausted)return 'day';
    if(error===siteExhausted)return 'site';
    throw error;
   }
  },
  async cachedAnswer(key:string){
   const row=(await db.query('SELECT response FROM jiajing.assistant_cache WHERE key=? AND expires>?',key,Date.now())).rows[0];
   return row?JSON.parse(String(row.response)):null;
  },
  async cacheAnswer(key:string,answer:unknown){
   const now=Date.now();
   await db.query('DELETE FROM jiajing.assistant_cache WHERE expires<=?',now);
   await db.query('INSERT INTO jiajing.assistant_cache (key,response,expires) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET response=excluded.response,expires=excluded.expires',key,JSON.stringify(answer),now+24*60*60*1000);
  }
 };
}
