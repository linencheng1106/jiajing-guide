import assert from 'node:assert/strict';
import {test} from 'node:test';
import {onRequest} from '../cloud-functions/api/[[default]].ts';
import {openPostgres} from '../lib/db-postgres.ts';
import {createApi} from '../lib/api.ts';
import {createAssistantGuard} from '../lib/assistant-guard.ts';
import {seedCatalogJson} from '../lib/site-static.ts';

const origin='https://guide.example.com';
const env={APP_ORIGIN:'',MAKERS_DATABASE_URL:'',MODEL_NAME:'fixture',MODEL_ENDPOINT:'https://unused.example.com',MODEL_API_KEY:'fixture'};
const request=(path:string,body?:unknown,site=origin)=>new Request(origin+'/api/'+path,body?{
 method:'POST',headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify(body)
}:{});

test('Makers serves guides and search with private services disabled',async()=>{
 const send=(path:string,body?:unknown,site?:string)=>onRequest({request:request(path,body,site),env,clientIp:'192.0.2.1'});
 assert.deepEqual(await (await send('health')).json(),{ok:true,storage:'read-only',modelReady:false,authMode:'off'});
 const bootstrap=await (await send('bootstrap')).json();
 const chsi=bootstrap.entries.find((e:any)=>e.slug==='chsi');
 assert.equal(chsi.sections.flatMap((s:any)=>s.blocks).filter((b:any)=>b.type==='image').length,10);
 const search=await (await send('search?q='+encodeURIComponent('没有途径3'))).json();
 assert.equal(search[0].searchSection.id,'step-4');
 const followUp=await (await send('ask',{question:'证件类型不匹配',previous:'学信网为什么我没法注册'})).json();
 assert.equal(followUp.mode,'step');
 assert.equal(followUp.task.id,'chsi:register');
 assert.equal(followUp.links[0].slug,'chsi');
 assert.equal((await send('ask',{question:'学信网'},'https://example.net')).status,403);
 assert.equal((await send('feedback',{target:'测试',note:'测试'})).status,503);
 assert.deepEqual(await (await send('community')).json(),[]);
 const sessionData=await (await send('session')).json();
 assert.deepEqual(sessionData,{name:'珈境指南',subtitle:'武汉大学港澳台学生事务指南',user:null,authMode:'off',modelReady:false,overrides:{updated:[],hidden:[]}});
 const staticSeed=JSON.parse(seedCatalogJson('珈境指南'));
 assert.ok(staticSeed.entries.some((e:any)=>e.slug==='chsi'));
 assert.equal(staticSeed.checklist.length,4);
});

test('Makers accepts same-origin browser posts when the function URL is rewritten',async()=>{
 const url='http://internal.example/api/ask';
 const send=(headers:Record<string,string>,contentType='application/json')=>onRequest({
  request:new Request(url,{method:'POST',headers:{Origin:origin,'Content-Type':contentType,...headers},body:JSON.stringify({question:'证件类型不匹配',previous:'学信网为什么我没法注册'})}),
  env,clientIp:'192.0.2.1'
 });
 const proxied=await send({'Sec-Fetch-Site':'same-origin'});
 assert.equal(proxied.status,200);
 assert.equal((await proxied.json()).mode,'step');
 assert.equal((await send({'X-Jiajing-Request':'1'})).status,200);
 assert.equal((await send({})).status,403);
 for(const site of ['cross-site','same-site'])assert.equal((await send({'Sec-Fetch-Site':site,'X-Jiajing-Request':'1'})).status,403);
 assert.equal((await send({'Sec-Fetch-Site':'same-origin',Origin:'null'})).status,403);
 assert.equal((await send({'Sec-Fetch-Site':'same-origin'},'application/jsonp')).status,403);
 const preflight=await onRequest({request:new Request(url,{method:'OPTIONS',headers:{Origin:'https://another.example','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'x-jiajing-request,content-type'}}),env});
 assert.equal(preflight.status,405);
 assert.equal(preflight.headers.get('access-control-allow-origin'),null);
 const pinned=await createApi({},null,{origin,makers:true,storage:'read-only'});
 const requestFromOtherSite=new Request(url,{method:'POST',headers:{Origin:'https://another.example','Sec-Fetch-Site':'same-origin','X-Jiajing-Request':'1','Content-Type':'application/json'},body:'{"question":"谢谢"}'});
 assert.equal((await pinned(requestFromOtherSite,'192.0.2.1')).status,403);
});

test('Makers parses JSON without a Web ReadableStream or AbortSignal',async()=>{
 const send=(data:unknown,length?:string)=>onRequest({
  request:{url:'http://internal.example/api/ask',method:'POST',headers:new Headers({Origin:origin,'Content-Type':'application/json','X-Jiajing-Request':'1',...(length?{'Content-Length':length}:{})}),body:Buffer.from('adapter-owned'),json:async()=>data} as unknown as Request,
  env,clientIp:'192.0.2.1'
 });
 const response=await send({question:'登录后查不到武汉大学学籍'});
 assert.equal(response.status,200);
 assert.equal((await response.json()).mode,'step');
 assert.equal((await send({question:'谢谢',unused:'测'.repeat(23000)})).status,413);
 assert.equal((await send({question:'谢谢'},'65537')).status,413);
 assert.equal((await send(['谢谢'])).status,400);
});

test('Makers keeps guides available and reports invalid database configuration',async()=>{
 const brokenEnv={...env,MAKERS_DATABASE_URL:'postgresql://postgres:[YOUR-DATABASE-PASSWORD]@db.example.com:6543/postgres'};
 const {onRequest:brokenApp}=await import('../cloud-functions/api/[[default]].ts?invalid-database');
 const health=await brokenApp({request:request('health'),env:brokenEnv});
 assert.equal(health.status,503);
 assert.deepEqual(await health.json(),{ok:false,storage:'read-only',modelReady:false,authMode:'off',storageError:'database-url'});
 const bootstrap=await brokenApp({request:request('bootstrap'),env:brokenEnv});
 assert.equal(bootstrap.status,200);
 assert.ok((await bootstrap.json()).entries.some((entry:any)=>entry.slug==='chsi'));
 const answer=await brokenApp({request:request('ask',{question:'登录后查不到武汉大学学籍'}),env:brokenEnv});
 assert.equal((await answer.json()).mode,'step');
});

const databaseUrl=process.env.MAKERS_TEST_DATABASE_URL;
test('PostgreSQL shares accounts and quotas across instances and persists feedback',{skip:!databaseUrl},async t=>{
 const ca=process.env.MAKERS_TEST_DATABASE_CA;
 const first=await openPostgres(databaseUrl!,ca);
 t.after(()=>first.close());
 const second=await openPostgres(databaseUrl!,ca);
 t.after(()=>second.close());
 const [app,other]=await Promise.all([first,second].map(db=>createApi({},db,{storage:'postgresql',makers:true})));
 assert.equal((await (await app(request('health'),'test-ip')).json()).storage,'postgresql');
 assert.ok((await (await other(request('bootstrap'),'test-ip')).json()).entries.some((d:any)=>d.slug==='chsi'));
 const identifier='student-'+crypto.randomUUID().slice(0,8),password='a fixture password for the PostgreSQL test';
 const registered=await app(request('auth/register',{identifier,password,nickname:'测试学生'}),'test-ip');
 assert.equal(registered.status,200);
 const cookie=registered.headers.get('set-cookie')!;
 assert.match(cookie,/HttpOnly; Path=\/; SameSite=Lax; Secure/);
 const sessionRequest=new Request(origin+'/api/bootstrap',{headers:{Cookie:cookie.split(';')[0]}});
 const user=(await (await other(sessionRequest,'test-ip')).json()).user;
 assert.equal(user.nickname,'测试学生');
 const account=(await first.query('SELECT login_key,password_hash FROM jiajing.password_accounts WHERE user_id=?',user.id)).rows[0];
 assert.match(account.login_key,/^[a-f0-9]{64}$/);
 assert.match(account.password_hash,/^scrypt-v1:[a-f0-9]{32}:[a-f0-9]{64}$/);
 assert.equal((await other(request('auth/login',{identifier,password}),'test-ip')).status,200);
 const marker='makers-test-'+crypto.randomUUID().replace(/\d/g,digit=>'abcdefghij'[Number(digit)]);
 const feedback=await app(request('feedback',{target:marker,note:'验证跨实例数据持久化'}),marker);
 assert.equal(feedback.status,200);
 assert.equal((await second.query('SELECT note FROM jiajing.feedback WHERE target=?',marker)).rows[0]?.note,'验证跨实例数据持久化');
 const config={MODEL_LIMIT_IP_DAILY:'2',MODEL_LIMIT_SITE_DAILY:'3'};
 const guards=[first,second].map(db=>createAssistantGuard(config,db,value=>marker+':'+value));
 const sameVisitor=await Promise.all(Array.from({length:6},(_,i)=>guards[i%2].reserveGeneration('a')));
 assert.equal(sameVisitor.filter(value=>value==='ok').length,2);
 assert.equal(await guards[0].reserveGeneration('b'),'ok');
 assert.equal(await guards[1].reserveGeneration('b'),'site');
 assert.equal((await first.query('SELECT n FROM jiajing.rates WHERE key=?',marker+':model:daily:b')).rows[0]?.n,1);
});
