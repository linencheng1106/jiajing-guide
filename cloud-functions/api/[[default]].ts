import {isIP} from 'node:net';
import {createApi,json} from '../../lib/api.ts';
import {openPostgres} from '../../lib/db-postgres.ts';
import type {SiteEnv} from '../../lib/db.ts';

type FunctionContext={request:Request;env?:SiteEnv;clientIp?:string};

async function prepare(env:SiteEnv){
 const connection=env.MAKERS_DATABASE_URL?.trim();
 const publicOrigin=env.APP_ORIGIN?.trim();
 if(publicOrigin&&!publicOrigin.startsWith('https://'))throw Error('APP_ORIGIN must use HTTPS');
 const origin=publicOrigin?new URL(publicOrigin).origin:undefined;
 const database=connection?await openPostgres(connection,env.MAKERS_DATABASE_CA):null;
 const config={...env,MODEL_ENDPOINT:env.MODEL_ENDPOINT?.trim()||'https://api.deepseek.com/chat/completions',MODEL_NAME:env.MODEL_NAME?.trim()||'deepseek-flash',MODEL_API_KEY:env.MODEL_API_KEY?.trim()};
 try{return await createApi(config,database,{origin,makers:true,storage:database?'postgresql':'read-only'})}
 catch(error){await database?.close();throw error}
}

let app:ReturnType<typeof prepare>|undefined;

export async function onRequest({request,env,clientIp}:FunctionContext){
 try{
  app??=prepare({...process.env,...env}).catch(error=>{app=undefined;throw error});
  const handle=await app;
  // Use the platform identity, never a request-supplied forwarding header.
  return await handle(request,clientIp&&isIP(clientIp)?clientIp:'makers-unknown');
 }catch(error:any){
  console.error('Jiajing Makers setup failed:',typeof error.code==='string'?error.code:error.name);
  return json({ok:false,error:'网站数据库初始化失败，请检查 Makers 的运行日志和数据库环境变量。'},503);
 }
}
