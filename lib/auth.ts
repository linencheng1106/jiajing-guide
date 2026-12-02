import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { db,digest,limit,fail,safeText,privateData } from './data.ts';
const env=process.env;
export const host=env.HOST||'127.0.0.1';
export const local=env.NODE_ENV!=='production'&&['127.0.0.1','::1','localhost'].includes(host)&&!env.APP_ORIGIN;
const providerReady=env.SMS_MODE==='twilio'&&!!(env.TWILIO_ACCOUNT_SID&&env.TWILIO_AUTH_TOKEN&&env.TWILIO_VERIFY_SERVICE_SID);
export const smsMode=providerReady?'twilio':local&&(!env.SMS_MODE||env.SMS_MODE==='local')?'local':'off';
export const regions=(smsMode==='local'?['86','852','853','886']:(env.SMS_REGIONS||'').split(',').map(x=>x.replace('+','').trim()).filter(x=>['86','852','853','886'].includes(x)));
const tests=['+8613800000001','+8613800000002','+85200000001','+85300000001','+886900000001'];
export const testNumbers=smsMode==='local'?tests:[];
export function session(req:any){
 const token=/\bjgs=([a-f0-9]{64})\b/.exec(req.headers.cookie||'')?.[1];
 if(!token)return null;
 const row=db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.key=? AND s.expires>?').get(digest(token),Date.now());
 if(!row)return null;
 const liveEditor=smsMode==='twilio'&&!!env.ADMIN_PHONE&&row.phone_key===digest('live:'+env.ADMIN_PHONE);
 const testEditor=local&&smsMode==='local'&&tests.includes(env.LOCAL_EDITOR_PHONE||'')&&row.phone_key===digest('local:'+env.LOCAL_EDITOR_PHONE);
 return {id:Number(row.id),nickname:row.nickname,admin:liveEditor||testEditor}
}
const cookieFlags='; HttpOnly; Path=/; SameSite=Lax'+(env.NODE_ENV==='production'||env.APP_ORIGIN?.startsWith('https:')?'; Secure':'');
export function logout(req:any,res:any){
 const v=/\bjgs=([a-f0-9]{64})\b/.exec(req.headers.cookie||'')?.[1];if(v)db.prepare('DELETE FROM sessions WHERE key=?').run(digest(v));
 res.setHeader('Set-Cookie','jgs=; Max-Age=0'+cookieFlags)
}
async function twilio(path:string,values:Record<string,string>){
 const url='https://verify.twilio.com/v2/Services/'+encodeURIComponent(env.TWILIO_VERIFY_SERVICE_SID! )+'/'+path;
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN).toString('base64')},body:new URLSearchParams(values),signal:AbortSignal.timeout(12000)}).catch(()=>fail(503,'短信服务暂时无法连接，请稍后再试。'));
 if(!r.ok)fail(path==='Verifications'?503:400,path==='Verifications'?'当前号码暂时无法发送，请核对地区或稍后再试。':'验证码已失效或输入有误。');
 return r.json()
}
export async function auth(action:string,b:any,ip:string,res:any){
 if(smsMode==='off')fail(503,'短信服务尚未配置。');
 const phone=safeText(b.phone,8,16).replace(/[ -]/g,'');
 const region=regions.find(r=>phone.startsWith('+'+r));
 const digits=region?phone.slice(region.length+1):'';
 if(!region||!/^\d+$/.test(digits)||digits.length!==({'86':11,'852':8,'853':8,'886':9} as any)[region])fail(400,'请核对区号和手机号码。');
 if(smsMode==='local'&&!tests.includes(phone))fail(400,'本地演示仅开放页面列出的测试号码。');
 const id=digest((smsMode==='local'?'local:':'live:')+phone), now=Date.now();
 if(action==='send'){
  limit('sms-ip:'+ip,12,600000); limit('sms-number:'+id,1,60000);
  const code=String(randomInt(100000,1000000));
  if(smsMode==='twilio')await twilio('Verifications',{To:phone,Channel:'sms'});
  db.prepare('INSERT OR REPLACE INTO challenges VALUES(?,?,?,0)').run(id,digest(id+code),now+300000);
  return {sent:true,...(smsMode==='local'?{demoCode:code}:{})}
 }
 limit('check:'+ip,40,600000);
 const code=safeText(b.code,6,6);const nickname=String(b.nickname||'').trim()||'珈友'+randomInt(1000,9999);
 if(nickname.length>20||privateData(nickname))fail(400,'昵称请使用 20 字以内的公开称呼。');
 const c=db.prepare('UPDATE challenges SET tries=tries+1 WHERE phone_key=? AND expires>? AND tries<5 RETURNING digest').get(id,now);
 if(!c)fail(400,'验证码已失效，请重新获取。');
 const ok=smsMode==='local'?timingSafeEqual(Buffer.from(String(c.digest)),Buffer.from(digest(id+code))):(await twilio('VerificationCheck',{To:phone,Code:code})).status==='approved';
 if(!ok)fail(400,'验证码不匹配。');
 if(!db.prepare('DELETE FROM challenges WHERE phone_key=? AND digest=? AND expires>?').run(id,c.digest,Date.now()).changes)fail(400,'验证码已使用或过期。');
 db.prepare('INSERT OR IGNORE INTO users(phone_key,nickname) VALUES(?,?)').run(id,nickname);
 const user=db.prepare('SELECT id FROM users WHERE phone_key=?').get(id)!;
 const token=randomBytes(32).toString('hex'); db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),user.id,now+7*86400000);
 res.setHeader('Set-Cookie','jgs='+token+'; Max-Age=604800'+cookieFlags); return {ok:true}
}
