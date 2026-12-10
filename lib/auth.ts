import {randomBytes,randomInt,scrypt,timingSafeEqual} from 'node:crypto';
import {fail,safeText,privateData,type SiteData} from './data.ts';
import type {SiteEnv,SqlRunner} from './db.ts';

const sessionAge=7*86400000;
const tokenOf=(cookie:string)=>/\bjgs=([a-f0-9]{64})\b/.exec(cookie)?.[1];
const hashOptions={N:32768,r:8,p:3,maxmem:48*1024*1024};
const dummySalt=randomBytes(16);
const dummyHash=Buffer.alloc(32);

function accountIdentity(value:unknown){
 const text=safeText(value,3,254).normalize('NFKC').toLowerCase();
 if(/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/u.test(text))return 'email:'+text;
 const phone=text.replace(/[ -]/g,'');
 if(/^1[0-9]{10}$/u.test(phone))return 'phone:+86'+phone;
 if(/^\+[1-9][0-9]{7,14}$/u.test(phone))return 'phone:'+phone;
 if(/^[\p{L}\p{N}._-]{3,32}$/u.test(text)&&/\p{L}/u.test(text))return 'username:'+text;
 fail(400,'请输入有效的用户名、邮箱或带区号的手机号。用户名须包含字母或汉字。');
}

function derivePassword(password:string,salt:Buffer){
 return new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,32,hashOptions,(error,key)=>error?reject(error):resolve(key)));
}

async function verifyPassword(password:string,record?:string){
 const parts=/^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(record||'');
 const salt=parts?Buffer.from(parts[1],'hex'):dummySalt;
 const expected=parts?Buffer.from(parts[2],'hex'):dummyHash;
 const same=timingSafeEqual(await derivePassword(password,salt),expected);
 return !!parts&&same;
}

function recoveryAnswer(value:unknown){
 if(typeof value!=='string'||!value.trim()||value.length>500)fail(400,'请填写 1 至 500 个字符的密保答案。');
 return value.normalize('NFKC').trim();
}
async function hashSecret(value:string){
 const salt=randomBytes(16),hash=await derivePassword(value,salt);
 return 'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex');
}

export function createAuth(env:SiteEnv,store:SiteData,local:boolean){
 const {db,digest,limit}=store;
 const authMode=db?'password':'off';
 const adminId=/^[1-9][0-9]*$/.test(env.ADMIN_USER_ID||'')?Number(env.ADMIN_USER_ID):null;
 // Explicit owner account registered and verified on the production site.
 const ownerId=6,ownerIdentity='username:lec大帅哥';
 const hasAdminRole=(id:number,loginKey:string)=>id===adminId||(id===ownerId&&loginKey===digest('password-login:'+ownerIdentity));
 async function isAdminUser(id:number){
  if(id===adminId)return true;
  if(id!==ownerId||!db)return false;
  const account=(await db.query('SELECT login_key FROM jiajing.password_accounts WHERE user_id=?',id)).rows[0];
  return !!account&&hasAdminRole(id,String(account.login_key));
 }
 const cookieFlags='; HttpOnly; Path=/; SameSite=Lax'+(local?'':'; Secure');

 async function session(cookie:string){
  const token=tokenOf(cookie);
  if(!token||!db)return null;
  const {rows}=await db.query(`SELECT u.id,u.nickname,a.login_key FROM jiajing.sessions s
   JOIN jiajing.users u ON u.id=s.user_id JOIN jiajing.password_accounts a ON a.user_id=u.id
   WHERE s.key=? AND s.expires>?`,digest(token),Date.now());
  const row=rows[0];
  return row?{id:Number(row.id),nickname:row.nickname,admin:hasAdminRole(Number(row.id),String(row.login_key))}:null;
 }

 async function logout(cookie:string){
  const token=tokenOf(cookie);
  if(token&&db)await db.query('DELETE FROM jiajing.sessions WHERE key=?',digest(token));
  return 'jgs=; Max-Age=0'+cookieFlags;
 }

 async function startSession(sql:SqlRunner,id:number,previousCookie:string){
  const token=randomBytes(32).toString('hex');
  const now=Date.now(),previous=tokenOf(previousCookie);
  if(previous)await sql.query('DELETE FROM jiajing.sessions WHERE key=?',digest(previous));
  await sql.query('DELETE FROM jiajing.sessions WHERE expires<=?',now);
  await sql.query('INSERT INTO jiajing.sessions VALUES(?,?,?)',digest(token),id,now+sessionAge);
  return {body:{ok:true},cookie:'jgs='+token+'; Max-Age=604800'+cookieFlags};
 }

 async function auth(action:'register'|'login',body:any,ip:string,previousCookie:string){
  if(!db)fail(503,'站点数据库暂不可用，注册和登录稍后恢复。');
  const identity=accountIdentity(body.identifier),password=body.password;
  if(typeof password!=='string'||password.length===0)fail(400,'请输入密码。');
  const key=digest('password-login:'+identity);

  if(action==='login'){
   await limit('password-login-ip:'+ip,40,600000);
   await limit('password-login-id:'+key,10,600000);
   const {rows}=await db.query('SELECT user_id,password_hash FROM jiajing.password_accounts WHERE login_key=?',key);
   const account=rows[0];
   if(!await verifyPassword(password,account?.password_hash))fail(401,'账号或密码不正确。');
   return db.transaction(sql=>startSession(sql,Number(account.user_id),previousCookie));
  }

  await limit('password-register-ip:'+ip,20,3600000);
  let recovery: {question:string,hash:string}|undefined;
  if(body.securityQuestion!==undefined||body.securityAnswer!==undefined){
   const question=safeText(body.securityQuestion,2,160),answer=recoveryAnswer(body.securityAnswer);
   recovery={question,hash:await hashSecret(answer)};
  }
  const nickname=String(body.nickname||'').trim()||'珈友'+randomInt(1000,9999);
  if(nickname.length>20||privateData(nickname))fail(400,'昵称请使用 20 字以内的公开称呼。');
  const salt=randomBytes(16),hash=await derivePassword(password,salt);
  const stored='scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex');
  return db.transaction(async sql=>{
   const {rows}=await sql.query('INSERT INTO jiajing.users(phone_key,nickname) VALUES(?,?) ON CONFLICT(phone_key) DO NOTHING RETURNING id',digest('password-user:'+identity),nickname);
   if(!rows[0])fail(409,'这个登录账号已被使用，请登录或换一个账号。');
   const id=Number(rows[0].id);
   await sql.query('INSERT INTO jiajing.password_accounts(user_id,login_key,password_hash) VALUES(?,?,?)',id,key,stored);
   if(recovery)await sql.query('INSERT INTO jiajing.account_recovery(user_id,question,answer_hash) VALUES(?,?,?)',id,recovery.question,recovery.hash);
   return startSession(sql,id,previousCookie);
  });
 }


 async function recoveryQuestion(body:any,ip:string){
  if(!db)fail(503,'数据库暂不可用，请稍后重试。');
  const key=digest('password-login:'+accountIdentity(body.identifier));
  await limit('recovery-question-ip:'+ip,30,600000);
  const row=(await db.query('SELECT r.question FROM jiajing.account_recovery r JOIN jiajing.password_accounts a ON a.user_id=r.user_id WHERE a.login_key=?',key)).rows[0];
  if(!row)fail(400,'该账号暂无可用密保。请核对登录名；尚未设置密保的账号需登录后在个人中心设置。');
  return {question:row.question};
 }

 async function setRecovery(body:any,cookie:string){
  if(!db)fail(503,'数据库暂不可用，请稍后重试。');
  const user=await session(cookie);
  if(!user)fail(401,'请先登录。');
  await limit('recovery-settings:'+user.id,10,3600000);
  const question=safeText(body.securityQuestion,2,160),answer=recoveryAnswer(body.securityAnswer);
  const account=(await db.query('SELECT password_hash FROM jiajing.password_accounts WHERE user_id=?',user.id)).rows[0];
  if(typeof body.currentPassword!=='string'||!await verifyPassword(body.currentPassword,account?.password_hash))fail(401,'当前密码不正确。');
  const hash=await hashSecret(answer);
  await db.transaction(async sql=>{
   const locked=await sql.query('UPDATE jiajing.password_accounts SET password_hash=password_hash WHERE user_id=? AND password_hash=? RETURNING user_id',user.id,account.password_hash);
   if(!locked.changes)fail(409,'账号信息已变化，请重新登录后设置。');
   await sql.query('INSERT INTO jiajing.account_recovery(user_id,question,answer_hash) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET question=excluded.question,answer_hash=excluded.answer_hash',user.id,question,hash);
  });
  return {ok:true};
 }

 async function resetPassword(body:any,ip:string){
  if(!db)fail(503,'数据库暂不可用，请稍后重试。');
  const key=digest('password-login:'+accountIdentity(body.identifier));
  await limit('recovery-reset-ip:'+ip,20,900000);
  await limit('recovery-reset-account:'+key,5,900000);
  if(typeof body.newPassword!=='string'||!body.newPassword.length)fail(400,'请输入新密码。');
  const answer=recoveryAnswer(body.securityAnswer);
  const row=(await db.query('SELECT a.user_id,a.password_hash,r.answer_hash,r.question FROM jiajing.password_accounts a JOIN jiajing.account_recovery r ON r.user_id=a.user_id WHERE a.login_key=?',key)).rows[0];
  if(!await verifyPassword(answer,row?.answer_hash)||!row||body.securityQuestion!==row.question)fail(400,'密保验证未通过，请核对问题和答案。');
  const hash=await hashSecret(body.newPassword);
  await db.transaction(async sql=>{
   const updated=await sql.query('UPDATE jiajing.password_accounts SET password_hash=? WHERE user_id=? AND password_hash=? AND EXISTS (SELECT 1 FROM jiajing.account_recovery WHERE user_id=? AND answer_hash=? AND question=?) RETURNING user_id',hash,row.user_id,row.password_hash,row.user_id,row.answer_hash,row.question);
   if(!updated.changes)fail(409,'账号信息已变化，请重新验证密保。');
   await sql.query('DELETE FROM jiajing.sessions WHERE user_id=?',row.user_id);
  });
  return {ok:true};
 }

 return {authMode,session,logout,auth,isAdminUser,hasAdminRole,recoveryQuestion,setRecovery,resetPassword};

}
