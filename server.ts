import http from 'node:http';
import {readFileSync,statSync} from 'node:fs';
import {extname} from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
import {isIP} from 'node:net';
import {db,root,seed,entries,searchEntries,limit,fail,safeText,privateData,communityRows} from './lib/data.ts';
import {session,logout,auth,host,local,smsMode,regions,testNumbers} from './lib/auth.ts';
import {answer,modelReady} from './lib/assistant.ts';
import {aliases,checklistData} from './lib/manuals.ts';
seed();
const env=process.env, port=Number(env.PORT||4280);
const loopback=new Set(['127.0.0.1','::1','::ffff:127.0.0.1']);
const origin=env.APP_ORIGIN||('http://'+(host==='::1'?'[::1]':host)+':'+port);
if(env.NODE_ENV==='production'&&!env.APP_ORIGIN?.startsWith('https://'))throw Error('Production requires APP_ORIGIN with HTTPS');
const name=env.SITE_NAME||'珈境指南', subtitle=env.SITE_SUBTITLE||'武汉大学港澳台学生事务指南';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const shell=readFileSync(new URL('public/index.html',root),'utf8').replaceAll('@@SITE@@',esc(name));
const script=stripTypeScriptTypes(['app','panels','manuals','resources','actions'].map(name=>readFileSync(new URL('client/'+name+'.ts',root),'utf8')).join('\n'));
const list=()=>communityRows();
function visiblePosts(){return list().map(p=>({...p,kind:'community',slug:String(p.parent||p.id),title:p.title||String(db.prepare('SELECT title FROM posts WHERE id=?').get(p.parent!)?.title||'回答'),summary:p.body,sections:[],keywords:[p.category],status:'同学经验',verified:String(p.created).slice(0,10),sources:[]}))}
const json=(res:any,data:any)=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
function required(u:any){if(!u)fail(401,'请先使用手机号登录。');return u}
function bodyText(v:unknown,min:number,max:number){const s=safeText(v,min,max);if(privateData(s))fail(400,'请删除个人号码、邮箱、凭据等信息再提交。');return s}
function editEntry(b:any){
 const x=b.entry;if(!x||!['guide','manual','scholarship','event','help'].includes(x.kind)||!/^[-a-z0-9]{1,80}$/.test(x.slug))fail(400,'条目编号或类型无效。');
 for(const key of ['title','category','summary','audience','status'])safeText(x[key],1,600);
 if(!Array.isArray(x.sections)||!x.sections.length||!Array.isArray(x.keywords)||!x.keywords.every((s:any)=>typeof s==='string')||!Array.isArray(x.sources)||!x.sources.every((s:any)=>typeof s.title==='string'&&/^https?:\/\//.test(s.url)))fail(400,'请检查小节、检索词和来源。');
 for(const s of x.sections){safeText(s.title,1,180);safeText(s.text,1,6000)}
 if(x.ai&&(!x.verified||!x.sources.length))fail(400,'纳入 AI 资料需要有效来源和复核日期。');
 db.prepare('INSERT INTO entries(slug,data,published,edited) VALUES(?,?,?,1) ON CONFLICT(slug) DO UPDATE SET data=excluded.data,published=excluded.published,edited=1').run(x.slug,JSON.stringify(x),b.published?1:0)
}
const app=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url||'/',origin), path=url.pathname, u=session(req);
 const peer=req.socket.remoteAddress||'local';
 const forwarded=env.TRUST_LOOPBACK_PROXY==='1'&&loopback.has(peer)?req.headers['x-real-ip']:undefined;
 const ip=typeof forwarded==='string'&&isIP(forwarded)?forwarded:peer;
 res.setHeader('Cache-Control','no-cache');
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 if(local && ![new URL(origin).host,'localhost:'+port].includes(req.headers.host||''))fail(403,'请使用本机预览地址。');
 if(req.method==='GET'){
 const legacy=path.startsWith('/guides/')?path.slice(8):'';
 if(Object.hasOwn(aliases,legacy)){res.writeHead(302,{Location:'/guides/'+aliases[legacy]});return res.end()}
 if(path==='/api/bootstrap')return json(res,{name,subtitle,user:u,smsMode,regions,testNumbers,modelReady,entries:entries(),checklist:checklistData(root)});
 if(path==='/api/search'){const q=String(url.searchParams.get('q')||'').slice(0,200);return json(res,searchEntries(q,[...entries().filter(e=>e.slug!=='help-handbook'),...visiblePosts()] as any).slice(0,100))}
 if(path==='/api/community')return json(res,list());
 if(path==='/api/admin'){if(!u?.admin)fail(403,'需要编辑权限。');return json(res,{entries:entries(true),feedback:db.prepare('SELECT * FROM feedback ORDER BY id DESC LIMIT 200').all(),moderation:db.prepare('SELECT id,title,body,hidden,withdrawn FROM posts ORDER BY id DESC LIMIT 200').all()})}
 if(path==='/app.js'){res.setHeader('Content-Type','text/javascript;charset=utf-8');return res.end(script)}
 if(path==='/style.css'||path==='/manuals.css'||/^\/assets\/(?:manuals\/)?[a-z0-9_-]+\.(webp|png|jpg|ico)$/i.test(path)){
 const asset=new URL('public'+path,root);try{statSync(asset)}catch{fail(404,'图片暂不可用。')}
 res.setHeader('Content-Type',({' .css':'','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'} as any)[extname(path)]);
 return res.end(readFileSync(asset))}
 if(path.startsWith('/api/'))fail(404,'接口不存在。');res.setHeader('Content-Type','text/html;charset=utf-8');return res.end(shell)
 }
 if(req.method!=='POST'||!path.startsWith('/api/'))fail(405,'请求方法不支持。');
 const same=req.headers.origin===origin||(local&&req.headers.origin==='http://localhost:'+port);
 if(!same||!req.headers['content-type']?.startsWith('application/json'))fail(403,'请通过本站页面提交。');
 const chunks:Buffer[]=[];let size=0;
 for await(const part of req){size+=part.length;if(size>65536)fail(413,'提交内容过长。');chunks.push(part)}
 let b;try{b=JSON.parse(Buffer.concat(chunks).toString())}catch{fail(400,'提交格式有误。')}
 if(!b||typeof b!=='object')fail(400,'提交格式有误。');
 if(path==='/api/auth/send'||path==='/api/auth/check')return json(res,await auth(path.endsWith('send')?'send':'check',b,ip,res));
 if(path==='/api/logout'){logout(req,res);return json(res,{ok:true})}
 if(path==='/api/ask'){const ctl=new AbortController();res.on('close',()=>ctl.abort());return json(res,await answer(b,ip,ctl.signal))}
 if(path==='/api/feedback'){limit('feedback:'+ip,15,3600000);db.prepare('INSERT INTO feedback(target,note,created) VALUES(?,?,?)').run(bodyText(b.target,1,120),bodyText(b.note,2,1000),new Date().toISOString());return json(res,{ok:true})}
 required(u);
 if(path==='/api/admin'){if(!u?.admin)fail(403,'需要编辑权限。');if(b.action==='entry')editEntry(b);else if(b.action==='moderate'){db.prepare('UPDATE posts SET hidden=? WHERE id=?').run(b.hide?1:0,Number(b.id))}else if(b.action==='resolve'){db.prepare('UPDATE feedback SET closed=1 WHERE id=?').run(Number(b.id))}else fail(400,'操作无效。');return json(res,{ok:true})}
 if(smsMode==='off')fail(503,'短信认证服务未配置。');
 if(path==='/api/posts'){
 const nonce=safeText(b.nonce,10,90);const duplicate=db.prepare('SELECT id,parent FROM posts WHERE author=? AND nonce=?').get(u!.id,nonce);if(duplicate)return json(res,duplicate);
 limit('post:'+u!.id,30,3600000);
 const parent=b.parent?Number(b.parent):null; if(parent&&!db.prepare('SELECT id FROM posts WHERE id=? AND parent IS NULL AND hidden=0 AND withdrawn=0').get(parent))fail(404,'原问题已不可见。');
 const body=bodyText(b.body,2,4000),title=parent?'':bodyText(b.title,3,100),category=parent?'回答':bodyText(b.category||'其他',1,30);
 const value=db.prepare('INSERT INTO posts(parent,author,title,body,category,created,nonce) VALUES(?,?,?,?,?,?,?)').run(parent,u!.id,title,body,category,new Date().toISOString(),nonce);
 return json(res,{id:Number(value.lastInsertRowid),parent})
 }
 if(path==='/api/post-action'){
 const id=Number(b.id),p=db.prepare('SELECT * FROM posts WHERE id=? AND hidden=0 AND withdrawn=0').get(id);if(!p)fail(404,'内容已撤下。');
 if(p.author!==u!.id)fail(403,'只有作者可以修改此内容。');
 if(b.action==='withdraw'){db.exec('BEGIN');try{db.prepare('UPDATE posts SET withdrawn=1 WHERE id=?').run(id);db.prepare('UPDATE posts SET accepted=NULL WHERE accepted=?').run(id);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
 else if(b.action==='edit')db.prepare('UPDATE posts SET body=?,title=? WHERE id=?').run(bodyText(b.body,2,4000),p.parent?'':bodyText(b.title,3,100),id);
 else if(b.action==='accept'){const aid=Number(b.answer);if(!db.prepare('SELECT id FROM posts WHERE id=? AND parent=? AND withdrawn=0 AND hidden=0').get(aid,id))fail(400,'回答不可用。');db.prepare('UPDATE posts SET accepted=? WHERE id=?').run(aid,id)}
 else fail(400,'操作无效。');return json(res,{ok:true})
 }
 fail(404,'接口不存在。')
 }catch(e:any){if(!res.headersSent){res.statusCode=e.status||500;json(res,{error:e.status?e.message:'服务暂时未能完成请求。'})}else res.end()}
});
app.listen(port,host,()=>console.log('珈境指南 '+origin));
