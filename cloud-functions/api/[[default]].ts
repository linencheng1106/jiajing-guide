import {isIP} from 'node:net';
import {createApi,json} from '../../lib/api.ts';
import {openPostgres} from '../../lib/db-postgres.ts';
import type {SiteEnv} from '../../lib/db.ts';

type FunctionContext={request:Request;env?:SiteEnv;clientIp?:string};
let retryAfter=0;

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
 const config={...env,MODEL_ENDPOINT:env.MODEL_ENDPOINT?.trim()||'https://api.deepseek.com/chat/completions',MODEL_NAME:env.MODEL_NAME?.trim()||'deepseek-flash',MODEL_API_KEY:env.MODEL_API_KEY?.trim()};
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
  console.error('Jiajing Makers setup failed:',code,storageError);
  // Keep guide browsing available while avoiding a fresh database connection on every request.
  retryAfter=Date.now()+30000;
  return createApi(config,null,{...options,storage:'read-only',storageError});
 }
}

let app:ReturnType<typeof prepare>|undefined;

export async function onRequest({request,env,clientIp}:FunctionContext){
 try{
  if(retryAfter&&Date.now()>=retryAfter){retryAfter=0;app=undefined}
  app??=prepare({...process.env,...env}).catch(error=>{app=undefined;throw error});
  const handle=await app;
  // Use the platform identity, never a request-supplied forwarding header.
  return await handle(request,clientIp&&isIP(clientIp)?clientIp:'makers-unknown');
 }catch(error:any){
  console.error('Jiajing Makers setup failed:',typeof error.code==='string'?error.code:error.name);
  return json({ok:false,error:'网站数据库初始化失败，请检查 Makers 的运行日志和数据库环境变量。'},503);
 }
}
