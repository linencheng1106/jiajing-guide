import http from 'node:http';
import {readFileSync} from 'node:fs';
import {extname} from 'node:path';
import {isIP} from 'node:net';
import {Readable} from 'node:stream';
import {createApi,json,securityHeaders,siteName} from './lib/api.ts';
import {openSqlite} from './lib/db-sqlite.ts';
import {aliases} from './lib/manuals.ts';
import {browserScript,renderShell,root,seedCatalogJson} from './lib/site-static.ts';

const env=process.env,host=env.HOST||'127.0.0.1',port=Number(env.PORT||4280);
const loopback=new Set(['127.0.0.1','::1','::ffff:127.0.0.1']);
const local=env.NODE_ENV!=='production'&&['127.0.0.1','::1','localhost'].includes(host)&&!env.APP_ORIGIN;
const origin=env.APP_ORIGIN||('http://'+(host==='::1'?'[::1]':host)+':'+port);
if(env.NODE_ENV==='production'&&!env.APP_ORIGIN?.startsWith('https://'))throw Error('Production requires APP_ORIGIN with HTTPS');
const handle=await createApi(env,openSqlite(env.DATA_DIR),{local,origin,localPort:port,storage:'sqlite'});
const shell=renderShell(siteName(env)),script=browserScript(),seedCatalog=seedCatalogJson(siteName(env),env.SITE_SUBTITLE||'武汉大学港澳台学生事务指南');
const types:Record<string,string>={'.json':'application/json;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.js':'text/javascript;charset=utf-8','.mp3':'audio/mpeg','.gz':'application/gzip','.txt':'text/plain;charset=utf-8'};
const soundtrackPath=/^\/assets\/jiajia-pixel-soundtrack\/(?:playlist\.json|credits\.txt|(?:menu|explore|quiet|finale|ending)-[1-9][0-9]?\.mp3)$/;

async function send(res:http.ServerResponse,response:Response){
 for(const [key,value] of response.headers)res.setHeader(key,value);
 res.statusCode=response.status;
 res.end(Buffer.from(await response.arrayBuffer()));
}

const app=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url||'/',origin),path=url.pathname;
  if(local&&![new URL(origin).host,'localhost:'+port].includes(req.headers.host||''))return await send(res,json({error:'请使用本机预览地址。'},403));
  if(path.startsWith('/api/')){
   const peer=req.socket.remoteAddress||'local';
   const forwarded=env.TRUST_LOOPBACK_PROXY==='1'&&loopback.has(peer)?req.headers['x-real-ip']:undefined;
   const ip=typeof forwarded==='string'&&isIP(forwarded)?forwarded:peer;
   const ctl=new AbortController();res.on('close',()=>ctl.abort());
   const headers=new Headers();
   for(const [key,value] of Object.entries(req.headers))for(const item of typeof value==='string'?[value]:value||[])headers.append(key,item);
   const body=req.method==='POST'?{body:Readable.toWeb(req),duplex:'half' as const}:{};
   return await send(res,await handle(new Request(url,{method:req.method,headers,signal:ctl.signal,...body}),ip));
  }
  if(req.method!=='GET')return await send(res,json({error:'请求方法不支持。'},405));
  for(const [key,value] of Object.entries(securityHeaders))res.setHeader(key,value);
  res.setHeader('Cache-Control','no-cache');
  const legacy=path.startsWith('/guides/')?path.slice(8):'';
  if(Object.hasOwn(aliases,legacy)){res.writeHead(302,{Location:'/guides/'+aliases[legacy]});return res.end()}
  if(path==='/assets/seed-catalog.json'){res.setHeader('Cache-Control','public, max-age=300');res.setHeader('Content-Type','application/json;charset=utf-8');return res.end(seedCatalog)}
  if(path==='/app.js'){res.setHeader('Content-Type','text/javascript;charset=utf-8');return res.end(script)}
  if(path==='/entry.js'||path==='/assets/jiajia-challenge-board.js'||path==='/assets/jiajia-rankings.js'||path==='/assets/jiajia-rankings.css'||soundtrackPath.test(path)||/^\/assets\/jiajia-pixel-music\/(?:credits\.txt|(?:menu|explore|quiet|finale|ending)\.mp3)$/.test(path)||path==='/release.json'||path==='/style.css'||path==='/manuals.css'||path==='/mascot.css'||path==='/assistant.css'||path==='/companion.css'||/^\/assets\/jiajia-pixel(?:-world|-art|-levels|-puzzles|-fifty|-fifty-art|-combinations|-props|-remaster|-detail|-character|-audio|-score)?\.(js|css)$/.test(path)||/^\/assets\/jiajia-doodle(?:-world|-art|-store|-combat|-input)?\.(js|css)$/.test(path)||/^\/assets\/(?:manuals\/)?[a-z0-9_-]+\.(webp|png|jpg|ico)$/i.test(path)||/^\/assets\/ocr\/[a-z0-9_.-]+\.(js|gz|txt)$/i.test(path)){
   let asset;
   try{asset=readFileSync(new URL('public'+path,root))}catch{return await send(res,json({error:'图片暂不可用。'},404))}
   if(/\.(webp|png|jpg|ico)$/i.test(path))res.setHeader('Cache-Control','public, max-age=86400');
   res.setHeader('Content-Type',types[extname(path)]);
   return res.end(asset);
  }
  res.setHeader('Content-Type','text/html;charset=utf-8');
  res.end(shell);
 }catch(error){
  if(!res.headersSent)await send(res,json({error:'服务暂时未能完成请求。'},500));
  else res.end();
 }
});
app.listen(port,host,()=>console.log('珈境指南 '+origin));
