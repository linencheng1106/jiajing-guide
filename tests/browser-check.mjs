// Run against a fresh loopback service with its own DATA_DIR. The two accounts create test posts.
import { createRequire } from 'node:module';
import { dirname,join,resolve } from 'node:path';
import { existsSync,mkdirSync,mkdtempSync,rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
let lib;try{lib=require('playwright')}catch{lib=require(join(dirname(dirname(process.execPath)),'node_modules','playwright'))}
const binary=[process.env.BROWSER_BINARY,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p));
const portProbe=net.createServer();portProbe.listen(0,'127.0.0.1');await once(portProbe,'listening');
const port=portProbe.address().port;await new Promise(r=>portProbe.close(r));
const origin='http://127.0.0.1:'+port;
const dir=mkdtempSync(join(tmpdir(),'jiajing-browser-'));
const server=spawn(process.execPath,['server.ts'],{cwd:fileURLToPath(new URL('../',import.meta.url)),env:{...process.env,PORT:String(port),HOST:'127.0.0.1',APP_ORIGIN:'',NODE_ENV:'test',DATA_DIR:dir,MODEL_API_KEY:''},stdio:['ignore','pipe','inherit']});
await once(server.stdout,'data');
const browser=await lib.chromium.launch({executablePath:binary,headless:true,args:['--no-proxy-server']});
const out=fileURLToPath(new URL('../docs/preview/',import.meta.url));mkdirSync(out,{recursive:true});
const errors=[];const make=async(w,h)=>{const c=await browser.newContext({viewport:{width:w,height:h},locale:'zh-CN'});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));return p};
try{
 const p=await make(1440,1000);const goto=async(page,path)=>{await page.goto(origin+path);await page.locator('main h1').waitFor()};
 await goto(p,'/');await p.locator('.heroPhoto img').evaluate(img=>img.decode());
 for(const w of [360,390,768,1280,1440]){await p.setViewportSize({width:w,height:w<500?844:1000});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);if(w===390||w===1440)await p.screenshot({path:join(out,'home-'+w+'.png')})}
 await p.locator('.searchForm input').fill('學信網查不到學籍');await p.locator('.searchForm button').click();await p.locator('.cardlist .item').first().waitFor();assert.equal(await p.locator('.cardlist .item h3 a').first().getAttribute('href'),'/guides/chsi');await p.screenshot({path:join(out,'search.png')});
 const formSearch=p.locator('.searchForm input');
 await formSearch.fill('  林恩丞  ');await formSearch.press('Enter');
 await p.getByRole('dialog',{name:'彩蛋'}).getByText('大帅哥',{exact:true}).waitFor();
 await p.keyboard.press('Escape');
 assert.ok(await formSearch.evaluate(el=>el===document.activeElement));
 await formSearch.fill('黄骏瑜');await formSearch.press('Enter');
 await p.getByRole('dialog',{name:'彩蛋'}).getByText('帅哥',{exact:true}).waitFor();
 await p.keyboard.press('Escape');
 await formSearch.fill('没有途径3');await p.locator('.searchForm button').click();
 const direct=p.getByRole('link',{name:'直达：找不到途径3'});await direct.waitFor();
 assert.equal(await direct.getAttribute('href'),'/guides/chsi#step-4');
 await direct.click();
 await p.waitForFunction(()=>document.querySelector('.toc a[href="#step-4"][aria-current="location"]'));
 assert.match(await p.locator('#step-4').innerText(),/客服协助/);
 await goto(p,'/');const heroInput=p.locator('.searchForm input');
 await heroInput.fill('林恩丞');await heroInput.dispatchEvent('compositionstart');
 await p.locator('.searchForm').evaluate(form=>form.requestSubmit());
 assert.equal(await p.getByRole('dialog',{name:'彩蛋'}).isVisible(),false);
 await heroInput.dispatchEvent('compositionend');
 await p.locator('.searchForm button').click();
 await p.getByRole('dialog',{name:'彩蛋'}).waitFor();
 await p.screenshot({path:join(out,'easter.png')});
 await p.getByRole('button',{name:'关闭弹窗'}).click();
 await heroInput.fill('林恩丞 学信网');await heroInput.press('Enter');
 await p.locator('main h1').filter({hasText:'站内搜索'}).waitFor();
 assert.equal(await p.getByRole('dialog',{name:'彩蛋'}).isVisible(),false);
 await p.getByRole('link',{name:'关于本站',exact:true}).click();
 await p.getByRole('heading',{name:'制作人员'}).waitFor();
 assert.deepEqual(await p.locator('.teamList li').allTextContents(),['林恩丞','黄骏瑜','周善呈','蒋志豪','刘骐恺']);
 assert.match(await p.locator('#author').innerText(),/lecbushihanhan/);
 await p.screenshot({path:join(out,'about.png')});
 await goto(p,'/guides');
 assert.equal(await p.locator('.shelf').count(),6);assert.equal(await p.locator('.mast nav a').count(),6);
 assert.equal(await p.getByRole('link',{name:'学信网认证'}).count(),1);await p.screenshot({path:join(out,'guides.png')});
 await goto(p,'/guides/chsi-verify');assert.equal(new URL(p.url()).pathname,'/guides/chsi');assert.equal(await p.locator('.sourceFigure img').count(),10);
 const firstImage=p.locator('.sourceFigure img').first();await firstImage.scrollIntoViewIfNeeded();await firstImage.evaluate(im=>im.decode());
 await p.locator('[data-act=zoom]').first().click();assert.ok(await p.locator('dialog').isVisible());await p.keyboard.press('Escape');await p.screenshot({path:join(out,'guide.png')});
 assert.doesNotMatch(await p.locator('article').innerText(),/图文整理：我有豆包队 Enson/);
 await goto(p,'/help');assert.equal(await p.locator('.directoryCard').count(),15);
 await p.screenshot({path:join(out,'help.png')});
 for(const [name,slug,pictures] of [['本科生院','office-undergrad',3],['武汉大学港澳台事务办公室','office-gat',1],['武汉大学体育部','office-sports',3],['武汉大学港澳台学生交流协会（IPCA）','org-ipca',1]]){
  await p.locator('.directoryCard').filter({hasText:name}).press('Enter');
  await p.waitForURL(origin+'/help/'+slug);assert.equal(await p.locator('.sourceFigure img').count(),pictures);
  if(slug==='office-sports')await p.screenshot({path:join(out,'office-sports.png')});
  await p.getByRole('link',{name:'返回组织目录'}).click();
  await p.getByRole('heading',{name:'你要找谁？'}).waitFor();assert.match(p.url(),/#step-[123]$/);
 }
 await goto(p,'/scholarships');assert.equal(await p.locator('.scholarshipCard').count(),3);
 await p.getByRole('link',{name:'查看完整申请说明和表格截图'}).click();
 await p.locator('.sourceFigure img').first().waitFor();assert.equal(await p.locator('.sourceFigure img').count(),8);
 await goto(p,'/events');assert.ok(await p.locator('.eventFilters').isVisible());assert.equal(await p.locator('.sourceFigure img').count(),7);assert.equal(await p.locator('.sourceTable').count(),2);await p.screenshot({path:join(out,'events.png')});
 await goto(p,'/guides/course-catalog');assert.equal(await p.locator('tr[data-course]').count(),37);
 await p.locator('#course-special').check();assert.equal(await p.locator('tr[data-course]:visible').count(),7);
 await p.locator('#course-query').fill('法学院');assert.equal(await p.locator('tr[data-course]:visible').count(),1);
 await p.locator('#course-special').uncheck();await p.locator('#course-query').fill('中国传统文化');
 assert.equal(await p.locator('tr[data-course]:visible').count(),1);
 await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.screenshot({path:join(out,'course-catalog.png')});await p.setViewportSize({width:1440,height:1000});
 await goto(p,'/new-students');const cb=p.locator('[data-check]').first();await p.locator('.resourceTool summary').first().click();await cb.check();assert.ok(await cb.evaluate(el=>el===document.activeElement));await p.reload();await p.locator('.resourceTool summary').first().click();await cb.waitFor();assert.ok(await cb.isChecked());
 await p.locator('.phaseLinks a').filter({hasText:'开学第一个月'}).click();await p.waitForFunction(()=>document.querySelector('.toc a[href="#step-4"][aria-current="location"]'));
 await goto(p,'/new-students#part-2-2');await p.locator('#part-2-2').waitFor();
 await p.setViewportSize({width:390,height:844});
 for(const url of ['/guides','/guides/chsi','/scholarships','/events','/help','/new-students','/about']){
  await goto(p,url);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow '+url);
  if(url==='/guides/chsi'){const im=p.locator('.sourceFigure img').first();await im.scrollIntoViewIfNeeded();await im.evaluate(i=>i.decode());await p.screenshot({path:join(out,'chsi-mobile.png')})}
 }
 await goto(p,'/new-students');
 const mobileToc=p.locator('.docAside details');
 assert.equal(await mobileToc.getAttribute('open'),null);
 await mobileToc.locator('summary').click();
 await p.locator('.toc a[href="#step-2"]').click();
 await p.waitForFunction(()=>document.querySelector('.toc a[href="#step-2"][aria-current="location"]'));
 await p.setViewportSize({width:640,height:450});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.setViewportSize({width:1440,height:1000});
 await goto(p,'/assistant');
 const askForm=p.locator('#ask-form'),bubble=p.locator('.bubble:not(.mine)').last();
 async function ask(question){await askForm.locator('textarea').fill(question);await askForm.getByRole('button',{name:'发给珈珈'}).click();await askForm.getByRole('button',{name:'发给珈珈'}).waitFor()}
 await ask('学信网为什么我没法注册');assert.match(await bubble.innerText(),/页面显示了哪条提示/);
 await ask('证件类型不匹配');assert.ok(await bubble.getByRole('link',{name:'学信网认证',exact:true}).isVisible());assert.match(await bubble.innerText(),/站内资料检索/);
 await ask('你是认真的吗');assert.match(await bubble.innerText(),/可以接着核对/);
 await p.screenshot({path:join(out,'assistant.png')});
 async function register(page,identifier,nickname){
  await page.getByRole('link',{name:'还没有账号？注册'}).click();
  const form=page.locator('#login-form');
  await form.locator('[name=identifier]').fill(identifier);
  await form.locator('[name=password]').fill('a fixture password for the browser test');
  await form.locator('[name=nickname]').fill(nickname);
  await form.getByRole('button',{name:'注册并登录'}).click();
  await page.waitForURL(url=>!url.pathname.startsWith('/login'));
 }
 await goto(p,'/community/new');await p.locator('[name=title]').fill('学籍记录在哪里核对？');await p.locator('[name=body]').fill('我已登录学信档案，想确认下一步。');await p.locator('#post-form button').click();await p.locator('#login-form').waitFor();await p.screenshot({path:join(out,'login.png')});await register(p,'demo-reader','界面测试甲');await p.locator('#post-form').waitFor();assert.equal(await p.locator('[name=title]').inputValue(),'学籍记录在哪里核对？');await p.locator('#post-form button').click();await p.waitForURL(/community\/\d+/);const route=new URL(p.url()).pathname;
 const b=await make(390,844);await goto(b,route);await b.locator('#post-form textarea').fill('进入高等教育信息后可以选择学籍。');await b.locator('#post-form button').click();await register(b,'student@example.test','界面测试乙');await b.locator('#post-form button').click();await b.waitForURL(/#answer-/);
 await p.reload();await p.locator('[data-act=accept]').click();await p.getByText('已采纳',{exact:true}).waitFor();await p.screenshot({path:join(out,'community.png')});assert.deepEqual(errors,[]);
 console.log('PASS: 5 viewports, search, guide zoom, checklist persistence, AI clarification, two independent browser contexts, login draft recovery, reply, adoption. Screenshots: '+out);
}finally{await browser.close();const ended=once(server,'exit');server.kill();await ended;rmSync(dir,{recursive:true,force:true})}
