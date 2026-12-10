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

  const nickname=String(body.nickname||'').trim()||'珈友'+randomInt(1000,9999);
  if(nickname.length>20||privateData(nickname))fail(400,'昵称请使用 20 字以内的公开称呼。');
  await limit('password-register-ip:'+ip,20,3600000);
  const salt=randomBytes(16),hash=await derivePassword(password,salt);
  const stored='scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex');
  return db.transaction(async sql=>{
   const {rows}=await sql.query('INSERT INTO jiajing.users(phone_key,nickname) VALUES(?,?) ON CONFLICT(phone_key) DO NOTHING RETURNING id',digest('password-user:'+identity),nickname);
   if(!rows[0])fail(409,'这个登录账号已被使用，请登录或换一个账号。');
   const id=Number(rows[0].id);
   await sql.query('INSERT INTO jiajing.password_accounts(user_id,login_key,password_hash) VALUES(?,?,?)',id,key,stored);
   return startSession(sql,id,previousCookie);
  });
 }

 return {authMode,session,logout,auth,isAdminUser};
}
