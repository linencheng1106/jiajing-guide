import {isIP} from 'node:net';
import {createApi,json} from '../../lib/api.ts';
import {openPostgres} from '../../lib/db-postgres.ts';
import type {SiteEnv} from '../../lib/db.ts';

declare const Netlify:{env?:{toObject?:()=>Record<string,string>}}|undefined;
type NetlifyContext={ip?:string};

let retryAfter=0;

function readEnv():SiteEnv{
 if(typeof Netlify!=='undefined'&&typeof Netlify?.env?.toObject==='function'){
  return {...process.env,...Netlify.env.toObject()};
 }
 return {...process.env};
}

function databaseIssue(code:string){
 if(['ERR_INVALID_URL','DATABASE_URL_INVALID'].includes(code))return 'database-url';
 if(['28P01','28000'].includes(code))return 'database-auth';
 if(/CERT|SELF_SIGNED|TLS|VERIFY_LEAF/.test(code))return 'database-tls';
 if(code==='42501')return 'database-permission';
 return 'database-unavailable';
}

async function prepare(env:SiteEnv){
 const connection=env.MAKERS_DATABASE_URL?.trim();
 const publicOrigin=env.APP_ORIGIN?.trim();
 if(publicOrigin&&!publicOrigin.startsWith('https://'))throw Error('APP_ORIGIN must use HTTPS');
 const origin=publicOrigin?new URL(publicOrigin).origin:undefined;
 const config={
  ...env,
  SITE_NAME:env.JIAJING_SITE_NAME?.trim()||'珈境指南',
  MODEL_ENDPOINT:env.MODEL_ENDPOINT?.trim()||'https://api.deepseek.com/chat/completions',
  MODEL_NAME:env.MODEL_NAME?.trim()||'deepseek-flash',
  MODEL_API_KEY:env.MODEL_API_KEY?.trim()
 };
 const options={origin,makers:true};
 if(!connection)return createApi(config,null,{...options,storage:'read-only'});
 let database:Awaited<ReturnType<typeof openPostgres>>|undefined;
 try{
  database=await openPostgres(connection,env.MAKERS_DATABASE_CA);
  return await createApi(config,database,{...options,storage:'postgresql'});
 }catch(error:any){
  await database?.close().catch(()=>{});
  const code=typeof error.code==='string'?error.code:error.name;
  const storageError=databaseIssue(code);
  console.error('Jiajing Netlify setup failed:',code,storageError);
  retryAfter=Date.now()+30000;
  return createApi(config,null,{...options,storage:'read-only',storageError});
 }
}

let app:ReturnType<typeof prepare>|undefined;

export default async (request:Request,context:NetlifyContext)=>{
 try{
  if(retryAfter&&Date.now()>=retryAfter){retryAfter=0;app=undefined}
  app??=prepare(readEnv()).catch(error=>{app=undefined;throw error});
  const handle=await app;
  const clientIp=context?.ip;
  return await handle(request,clientIp&&isIP(clientIp)?clientIp:'netlify-unknown');
 }catch(error:any){
  console.error('Jiajing Netlify setup failed:',typeof error.code==='string'?error.code:error.name);
  return json({ok:false,error:'网站服务初始化失败，请检查 Netlify 函数日志和环境变量。'},503);
 }
};

export const config={path:'/api/*'};
