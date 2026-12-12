import {createGameRankings} from './game-rankings.ts';
import {createData,searchEntries,fail,safeText,privateData} from './data.ts';
import {createAuth} from './auth.ts';
import {createAssistant} from './assistant.ts';
import {checklistData} from './manuals.ts';
import type {Database,SiteEnv,SqlRow} from './db.ts';

export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
export const siteName=(env:SiteEnv)=>env.JIAJING_SITE_NAME||(env.NETLIFY||env.SITE_ID||env.DEPLOY_ID?'':env.SITE_NAME)||'珈境指南';
type ApiOptions={local?:boolean;origin?:string;localPort?:number;makers?:boolean;storage:'sqlite'|'postgresql'|'read-only';storageError?:string};

export function json(data:unknown,status=200,cookie?:string){
 const headers=new Headers({...securityHeaders,'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8'});
 if(cookie)headers.set('Set-Cookie',cookie);
 return new Response(JSON.stringify(data),{status,headers});
}

function bodyText(value:unknown,min:number,max:number){
 const text=safeText(value,min,max);
 if(privateData(text))fail(400,'请删除个人号码、邮箱、凭据等信息再提交。');
 return text;
}

const maxBodyBytes=65536;

async function readStreamedBody(request:Request,maximum=maxBodyBytes){
 const reader=request.body?.getReader();
 if(!reader)fail(400,'提交格式有误。');
 const decoder=new TextDecoder();let size=0,text='';
 try{
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>maximum){await reader.cancel().catch(()=>{});fail(413,'提交内容过长。')}
   text+=decoder.decode(value,{stream:true});
  }
  text+=decoder.decode();
 }finally{reader.releaseLock()}
 try{return JSON.parse(text)}catch{fail(400,'提交格式有误。')}
}

async function readBody(request:Request,makers?:boolean,maximum=maxBodyBytes){
 if(Number(request.headers.get('content-length'))>maximum)fail(413,'提交内容过长。');
 let body;
 if(makers){
  // The Makers request adapter exposes json(), but its body is not always a Web ReadableStream.
  try{body=await request.json()}catch{fail(400,'提交格式有误。')}
 }else body=await readStreamedBody(request,maximum);
 if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'提交格式有误。');
 if(makers&&new TextEncoder().encode(JSON.stringify(body)).byteLength>maximum)fail(413,'提交内容过长。');
 return body;
}

async function editEntry(db:Database,b:any){
 const x=b.entry;
 if(!x||!['guide','manual','scholarship','event','help'].includes(x.kind)||!/^[-a-z0-9]{1,80}$/.test(x.slug))fail(400,'条目编号或类型无效。');
 for(const key of ['title','category','summary','audience','status'])safeText(x[key],1,600);
 if(!Array.isArray(x.sections)||!x.sections.length||!Array.isArray(x.keywords)||!x.keywords.every((s:any)=>typeof s==='string')||!Array.isArray(x.sources)||!x.sources.every((s:any)=>typeof s.title==='string'&&/^https?:\/\//.test(s.url)))fail(400,'请检查小节、检索词和来源。');
 for(const s of x.sections){safeText(s.title,1,180);safeText(s.text,1,6000)}
 if(x.ai&&(!x.verified||!x.sources.length))fail(400,'纳入 AI 资料需要有效来源和复核日期。');
 await db.query('INSERT INTO jiajing.entries(slug,data,published,edited) VALUES(?,?,?,1) ON CONFLICT(slug) DO UPDATE SET data=excluded.data,published=excluded.published,edited=1',x.slug,JSON.stringify(x),b.published?1:0);
}

function publicPost(row:SqlRow){
 const {topic_title,login_key,...post}=row;
 return post;
}

function acceptsSubmission(request:Request,url:URL,options:ApiOptions){
 const type=request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
 if(type!=='application/json')return false;
 const fetchSite=request.headers.get('sec-fetch-site');
 if(fetchSite==='cross-site'||fetchSite==='same-site')return false;
 const origin=request.headers.get('origin');
 if(origin==='null')return false;
 if(origin===(options.origin||url.origin)||(options.local&&origin==='http://localhost:'+options.localPort))return true;
 if(!options.makers||options.origin)return false;
 // Makers may give the function a different URL than the address used by the browser.
 // Browsers protect Fetch Metadata and must preflight the custom header on cross-origin requests.
 // This API rejects OPTIONS and does not issue CORS permissions.
 return fetchSite==='same-origin'||(!fetchSite&&request.headers.get('x-jiajing-request')==='1');
}

export async function createApi(env:SiteEnv,database:Database|null,options:ApiOptions){
 const store=await createData(database);
 const {entries,editedEntries,invalidateEntriesCache,communityRows,limit}=store;
 const {auth,session,logout,authMode,isAdminUser,hasAdminRole,recoveryQuestion,setRecovery,resetPassword}=createAuth(env,store,!!options.local);
 const {answer,modelReady}=createAssistant(env,store);
 const rankings=await createGameRankings(database);
 const name=siteName(env),subtitle=env.SITE_SUBTITLE||'武汉大学港澳台学生事务指南';
 const checklist=checklistData();
 const status={ok:!options.storageError,storage:options.storage,modelReady,authMode,...(options.storageError?{storageError:options.storageError}:{})};

 return async function handle(request:Request,ip:string){
  try{
   const url=new URL(request.url),path=url.pathname;
   const cookie=request.headers.get('cookie')||'';
   if(request.method==='GET'){
    if(path==='/api/games/rankings')return json(await rankings.board(url.searchParams.get('game')||'doodle',url.searchParams.get('kind')||'best',(await session(cookie))?.id,url.searchParams.get('version')||undefined));
    if(path==='/api/health')return json(status,status.ok?200:503);
    if(path==='/api/bootstrap'){const [user,list]=await Promise.all([session(cookie),entries()]);return json({name,subtitle,user,authMode,modelReady,entries:list,checklist})}
    if(path==='/api/session'){const [user,overrides]=await Promise.all([session(cookie),editedEntries()]);return json({name,subtitle,user,authMode,modelReady,overrides})}
    if(path==='/api/search'){
     const q=String(url.searchParams.get('q')||'').slice(0,200);
     const [catalog,community]=await Promise.all([entries(),communityRows()]);
     const guides=catalog.filter(e=>e.slug!=='help-handbook');
     const posts=community.map(p=>({...publicPost(p),kind:'community',slug:String(p.parent||p.id),title:p.title||String(p.topic_title||'回答'),summary:p.body,sections:[],keywords:[p.category],status:'同学经验',verified:String(p.created).slice(0,10),sources:[]}));
     return json(searchEntries(q,[...guides,...posts] as any).slice(0,100));
    }
    if(path==='/api/reviews'){
     const rows=await store.reviewRows();
     return json(rows.map(p=>({...publicPost(p),isTeam:hasAdminRole(Number(p.author),String(p.login_key))})));
    }
    if(path==='/api/community')return json((await communityRows()).map(publicPost));
    if(path==='/api/admin'){
     if(!database||!(await session(cookie))?.admin)fail(403,'需要编辑权限。');
     const feedback=(await database.query('SELECT * FROM jiajing.feedback ORDER BY id DESC LIMIT 200')).rows;
     const moderation=(await database.query('SELECT id,title,body,hidden,withdrawn FROM jiajing.posts ORDER BY id DESC LIMIT 200')).rows;
     return json({entries:await entries(true),feedback,moderation});
    }
    fail(404,'接口不存在。');
   }
   if(request.method!=='POST')fail(405,'请求方法不支持。');
   if(!acceptsSubmission(request,url,options))fail(403,'请通过本站页面提交。');
   const b=await readBody(request,options.makers,path==='/api/games/settle'?524288:maxBodyBytes);
   if(path==='/api/ask')return json(await answer(b,ip,request.signal instanceof AbortSignal?request.signal:new AbortController().signal));
   if(path==='/api/logout')return json({ok:true},200,await logout(cookie));
   if(path==='/api/auth/register'||path==='/api/auth/login'){
    const result=await auth(path.endsWith('/register')?'register':'login',b,ip,cookie);
    return json(result.body,200,result.cookie);
   }
   if(path==='/api/auth/recovery-question')return json(await recoveryQuestion(b,ip));
   if(path==='/api/auth/recovery-settings')return json(await setRecovery(b,cookie));
   if(path==='/api/auth/reset-password')return json(await resetPassword(b,ip));
   if(path.startsWith('/api/auth/'))fail(404,'接口不存在。');
   if(!database)fail(503,'此部署正在提供指南浏览与搜索，数据库功能尚未启用。');
   if(path==='/api/feedback'){
    await limit('feedback:'+ip,15,3600000);
    await database.query('INSERT INTO jiajing.feedback(target,note,created) VALUES(?,?,?)',bodyText(b.target,1,120),bodyText(b.note,2,1000),new Date().toISOString());
    return json({ok:true});
   }
   const user=await session(cookie);
   if(path==='/api/games/finale-discovery'){
    await limit('finale-discovery:'+ip,40,3600000);
    return json(await rankings.discoverFinale(b.browser,user?.id));
   }
   if(!user)fail(401,'请先登录。');
   if(path==='/api/games/start'){await limit('game-start:'+user.id,30,3600000);return json(await rankings.begin(user.id,b.game))}
   if(path==='/api/games/settle'){await limit('game-settle:'+user.id,40,3600000);return json(await rankings.settle(user.id,b.id,b.log))}
   if(path==='/api/admin'){
    if(!user.admin)fail(403,'需要编辑权限。');
    if(b.action==='entry'){await editEntry(database,b);invalidateEntriesCache()}
    else if(b.action==='moderate')await database.query('UPDATE jiajing.posts SET hidden=? WHERE id=?',b.hide?1:0,Number(b.id));
    else if(b.action==='resolve')await database.query('UPDATE jiajing.feedback SET closed=1 WHERE id=?',Number(b.id));
    else fail(400,'操作无效。');
    return json({ok:true});
   }
   if(path==='/api/posts'){
    if(b.parent){
     const parent=(await database.query('SELECT category FROM jiajing.posts WHERE id=? AND parent IS NULL',Number(b.parent))).rows[0];
     if(parent?.category==='网站评价'&&!user.admin)fail(403,'网站评价由团队回复。');
    }
    return json(await createPost(database,user.id,limit,b));
   }
   if(path==='/api/post-action'){
    await updatePost(database,user.id,b);
    return json({ok:true});
   }
   fail(404,'接口不存在。');
  }catch(error:any){
   if(!error.status)console.error('Jiajing API failed:',typeof error.code==='string'?error.code:error.name);
   return json({error:error.status?error.message:'服务暂时未能完成请求。'},error.status||500);
  }
 };
}

async function createPost(db:Database,author:number,limit:(key:string,max:number,ms:number)=>Promise<void>,b:any){
 const nonce=safeText(b.nonce,10,90);
 const find='SELECT id,parent FROM jiajing.posts WHERE author=? AND nonce=?';
 const previous=(await db.query(find,author,nonce)).rows[0];
 if(previous)return previous;
 await limit('post:'+author,30,3600000);
 const parent=b.parent?Number(b.parent):null;
 const body=bodyText(b.body,2,4000),title=parent?'':bodyText(b.title,3,100),category=parent?'回答':bodyText(b.category||'其他',1,30);
 return db.transaction(async sql=>{
  if(parent&&!(await sql.query('UPDATE jiajing.posts SET hidden=hidden WHERE id=? AND parent IS NULL AND hidden=0 AND withdrawn=0 RETURNING id',parent)).changes)fail(404,'原问题已不可见。');
  const written=await sql.query('INSERT INTO jiajing.posts(parent,author,title,body,category,created,nonce) VALUES(?,?,?,?,?,?,?) ON CONFLICT(author,nonce) DO NOTHING RETURNING id,parent',parent,author,title,body,category,new Date().toISOString(),nonce);
  return written.rows[0]||(await sql.query(find,author,nonce)).rows[0];
 });
}

async function updatePost(db:Database,author:number,b:any){
 const id=Number(b.id);
 await db.transaction(async sql=>{
  const preview=(await sql.query('SELECT parent FROM jiajing.posts WHERE id=? AND hidden=0 AND withdrawn=0',id)).rows[0];
  if(!preview)fail(404,'内容已撤下。');
  if(preview.parent)await sql.query('UPDATE jiajing.posts SET hidden=hidden WHERE id=?',preview.parent);
  const p=(await sql.query('UPDATE jiajing.posts SET hidden=hidden WHERE id=? AND hidden=0 AND withdrawn=0 RETURNING author,parent',id)).rows[0];
  if(!p)fail(404,'内容已撤下。');
  if(p.author!==author)fail(403,'只有作者可以修改此内容。');
  if(b.action==='withdraw'){
   await sql.query('UPDATE jiajing.posts SET withdrawn=1 WHERE id=?',id);
   await sql.query('UPDATE jiajing.posts SET accepted=NULL WHERE accepted=?',id);
  }else if(b.action==='edit')await sql.query('UPDATE jiajing.posts SET body=?,title=? WHERE id=?',bodyText(b.body,2,4000),p.parent?'':bodyText(b.title,3,100),id);
  else if(b.action==='accept'){
   const aid=Number(b.answer);
   if(!(await sql.query('SELECT id FROM jiajing.posts WHERE id=? AND parent=? AND withdrawn=0 AND hidden=0',aid,id)).rows.length)fail(400,'回答不可用。');
   await sql.query('UPDATE jiajing.posts SET accepted=? WHERE id=?',aid,id);
  }else fail(400,'操作无效。');
 });
}
