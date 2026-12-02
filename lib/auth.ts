import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import {fail,safeText,privateData,type SiteData} from './data.ts';
import type {SiteEnv,Database} from './db.ts';

const tests=['+8613800000001','+8613800000002','+85200000001','+85300000001','+886900000001'];
const tokenOf=(cookie:string)=>/\bjgs=([a-f0-9]{64})\b/.exec(cookie)?.[1];

export function createAuth(env:SiteEnv,store:SiteData,local:boolean){
 const {db,digest,limit}=store;
 const providerReady=env.SMS_MODE==='twilio'&&!!(env.TWILIO_ACCOUNT_SID&&env.TWILIO_AUTH_TOKEN&&env.TWILIO_VERIFY_SERVICE_SID);
 const smsMode=!db?'off':providerReady?'twilio':local&&(!env.SMS_MODE||env.SMS_MODE==='local')?'local':'off';
 const regions=smsMode==='local'?['86','852','853','886']:(env.SMS_REGIONS||'').split(',').map(x=>x.replace('+','').trim()).filter(x=>['86','852','853','886'].includes(x));
 const testNumbers=smsMode==='local'?tests:[];
 const cookieFlags='; HttpOnly; Path=/; SameSite=Lax'+(local?'':'; Secure');

 async function session(cookie:string){
 const token=tokenOf(cookie);
 if(!token||!db)return null;
 const row=(await db.query('SELECT u.* FROM jiajing.sessions s JOIN jiajing.users u ON u.id=s.user_id WHERE s.key=? AND s.expires>?',digest(token),Date.now())).rows[0];
 if(!row)return null;
 const liveEditor=smsMode==='twilio'&&!!env.ADMIN_PHONE&&row.phone_key===digest('live:'+env.ADMIN_PHONE);
 const testEditor=local&&smsMode==='local'&&tests.includes(env.LOCAL_EDITOR_PHONE||'')&&row.phone_key===digest('local:'+env.LOCAL_EDITOR_PHONE);
 return {id:Number(row.id),nickname:row.nickname,admin:liveEditor||testEditor}
}
async function logout(cookie:string){
 const token=tokenOf(cookie);
 if(token&&db)await db.query('DELETE FROM jiajing.sessions WHERE key=?',digest(token));
 return 'jgs=; Max-Age=0'+cookieFlags;
}
async function twilio(path:string,values:Record<string,string>){
 const url='https://verify.twilio.com/v2/Services/'+encodeURIComponent(env.TWILIO_VERIFY_SERVICE_SID! )+'/'+path;
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN).toString('base64')},body:new URLSearchParams(values),signal:AbortSignal.timeout(12000)}).catch(()=>fail(503,'短信服务暂时无法连接，请稍后再试。'));
 if(!r.ok)fail(path==='Verifications'?503:400,path==='Verifications'?'当前号码暂时无法发送，请核对地区或稍后再试。':'验证码已失效或输入有误。');
 return r.json()
}
async function auth(action:string,b:any,ip:string){
 if(smsMode==='off'||!db)fail(503,'短信服务尚未配置。');
 const phone=safeText(b.phone,8,16).replace(/[ -]/g,'');
 const region=regions.find(r=>phone.startsWith('+'+r));
 const digits=region?phone.slice(region.length+1):'';
 if(!region||!/^\d+$/.test(digits)||digits.length!==({'86':11,'852':8,'853':8,'886':9} as any)[region])fail(400,'请核对区号和手机号码。');
 if(smsMode==='local'&&!tests.includes(phone))fail(400,'本地演示仅开放页面列出的测试号码。');
 const id=digest((smsMode==='local'?'local:':'live:')+phone), now=Date.now();
 if(action==='send'){
  await limit('sms-ip:'+ip,12,600000);await limit('sms-number:'+id,1,60000);
  const code=String(randomInt(100000,1000000));
  if(smsMode==='twilio')await twilio('Verifications',{To:phone,Channel:'sms'});
  await db.query('INSERT INTO jiajing.challenges VALUES(?,?,?,0) ON CONFLICT(phone_key) DO UPDATE SET digest=excluded.digest,expires=excluded.expires,tries=0',id,digest(id+code),now+300000);
  return {body:{sent:true,...(smsMode==='local'?{demoCode:code}:{})}};
 }
 await limit('check:'+ip,40,600000);
 const code=safeText(b.code,6,6);const nickname=String(b.nickname||'').trim()||'珈友'+randomInt(1000,9999);
 if(nickname.length>20||privateData(nickname))fail(400,'昵称请使用 20 字以内的公开称呼。');
 const c=(await db.query('UPDATE jiajing.challenges SET tries=tries+1 WHERE phone_key=? AND expires>? AND tries<5 RETURNING digest',id,now)).rows[0];
 if(!c)fail(400,'验证码已失效，请重新获取。');
 const ok=smsMode==='local'?timingSafeEqual(Buffer.from(String(c.digest)),Buffer.from(digest(id+code))):(await twilio('VerificationCheck',{To:phone,Code:code})).status==='approved';
 if(!ok)fail(400,'验证码不匹配。');
 const token=await createSession(db,id,c.digest,nickname,now);
 return {body:{ok:true},cookie:'jgs='+token+'; Max-Age=604800'+cookieFlags};
}

function createSession(db:Database,id:string,challenge:string,nickname:string,now:number){
 return db.transaction(async sql=>{
  if(!(await sql.query('DELETE FROM jiajing.challenges WHERE phone_key=? AND digest=? AND expires>?',id,challenge,Date.now())).changes)fail(400,'验证码已使用或过期。');
  await sql.query('INSERT INTO jiajing.users(phone_key,nickname) VALUES(?,?) ON CONFLICT(phone_key) DO NOTHING',id,nickname);
  const user=(await sql.query('SELECT id FROM jiajing.users WHERE phone_key=?',id)).rows[0];
  const token=randomBytes(32).toString('hex');
  await sql.query('DELETE FROM jiajing.sessions WHERE expires<=?',now);
  await sql.query('INSERT INTO jiajing.sessions VALUES(?,?,?)',digest(token),user.id,now+7*86400000);
  return token;
 });
}
 return {smsMode,regions,testNumbers,session,logout,auth};
}
