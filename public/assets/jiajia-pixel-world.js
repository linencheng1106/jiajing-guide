import {tickHellHeart} from './jiajia-pixel-combat.js?v=hell-three-hearts-12';
import {hellScene,hellSave,hellLaunch} from './jiajia-pixel-hell.js?v=hell-three-hearts-12';
import {fiftyScenes,resetTroll,trollSolids,trollBefore,trollTick,trollExit,trollEvent,canReturnForFinaleSign} from './jiajia-pixel-fifty.js?v=hell-three-hearts-12';
import {remasterScenes,resetAction,actionSolids,actionTick} from './jiajia-pixel-remaster.js?v=soft-footsteps-1';
import {puzzleScenes,puzzleSolutions,resetPuzzle,puzzleTick,puzzleSolids} from './jiajia-pixel-puzzles.js?v=soft-footsteps-1';
import {extraNotes,extraScenes} from './jiajia-pixel-levels.js?v=soft-footsteps-1';

const area=(x,y,w,h)=>({x,y,w,h});
const floor=(x,y,w,kind='stone')=>({...area(x,y,w,180-y),kind});
const ledge=(x,y,w,kind='green')=>({...area(x,y,w,10),kind});
const special=(id,box)=>({...box,id});

export const worldFrame={x:-32,y:-36,width:384,height:216};
const roomRight=worldFrame.x+worldFrame.width;
const scenesAtOriginalSize=[
 {
  name:'入门 · 跳过小坑', theme:'training',
  start:[16,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,139),floor(184,160,136)],
  hidden:[],traps:[],
  signs:[{x:116,y:158,color:'gold',up:true}],
  intro:'走近坑边时，继续向右并按下跳跃。',
 },
 {
  name:'山门口的欢迎仪式', theme:'gate',
  start:[16,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,124),floor(207,160,113),ledge(79,146,21)],
  hidden:[special('brick',ledge(115,119,16,'brick'))],
  traps:[{id:'banner',type:'fall',trigger:area(240,149,10,11),box:area(249,92,13,17),end:146,delay:.15,speed:330}],
  signs:[{x:102,y:144,color:'gold'},{x:225,y:158,color:'gold'}],
  intro:'教学结束。过了山门以后，记得抬头看看。',
 },
 {
  name:'樱坡的落脚点', theme:'sakura',
  start:[15,160], exit:area(296,94,17,24),
  platforms:[floor(0,160,87),floor(274,118,46),ledge(153,126,35)],
  hidden:[special('sakura-brick',ledge(191,90,20,'brick'))],
  traps:[
   {id:'crumble',type:'collapse',box:ledge(105,145,36),delay:.34},
   {id:'petal',type:'spike',trigger:area(153,125,35,1),box:area(153,108,35,18),delay:1.35},
   {id:'gust',type:'fall',trigger:area(281,106,13,12),box:area(293,59,12,16),end:107,delay:.29},
  ],
  signs:[{x:68,y:158,color:'gold'}],
  intro:'这里的落脚点，远看都挺诚恳。',
 },
 {
  name:'档案室的误导箭头', theme:'archive',
  start:[15,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,125),floor(292,160,28),{...ledge(87,134,29),h:9},ledge(131,109,29),ledge(174,98,27),ledge(218,116,31)],
  hidden:[special('archive-brick',ledge(209,88,16,'brick'))],
  traps:[
   {id:'shortcut',type:'vanish',box:floor(125,160,122),delay:0},
   {id:'books',type:'fall',trigger:area(166,75,12,34),box:area(181,24,15,12),end:87,delay:.15,speed:380},
   {id:'archive-end',type:'vanish',box:floor(247,160,45),delay:0},
  ],
  signs:[{x:117,y:157,color:'red'},{x:83,y:126,color:'blue',up:true}],
  intro:'红箭头写着「直达」。珈珈忽然想起上一次的「沿着指示走」。',
 },
 {
  name:'卷轴塔的假出口', theme:'tower',
  start:[15,160], exit:area(296,49,17,26),
  platforms:[floor(0,160,164),floor(205,160,115),{...ledge(64,137,31),h:6},ledge(108,113,31),ledge(177,103,25),ledge(216,83,25),floor(254,75,66,'tower')],
  hidden:[special('tower-brick',ledge(146,131,16,'brick')),special('tower-upper-brick',ledge(144,83,16,'brick'))],
  traps:[
   {id:'false-door',type:'vanish',box:floor(164,160,41),delay:0},
   {id:'bell',type:'fall',trigger:area(257,67,14,8),box:area(271,21,13,15),end:64,delay:.34},
  ],
  signs:[{x:153,y:156,color:'red'},{x:65,y:129,color:'blue',up:true}],
  falseDoor:area(178,134,17,26),
  intro:'两个出口看起来一模一样。珈珈决定先看看哪边好走。',
 },
];
export const legacyScenes=[...scenesAtOriginalSize.map(scene=>({
 ...scene,
 start:[scene.start[0]-24,scene.start[1]],
 exit:{...scene.exit,x:scene.exit.x+32},
 platforms:scene.platforms.map(box=>{
  const x=box.x===0?worldFrame.x:box.x;
  const right=box.x+box.w===320?roomRight:box.x+box.w;
  return {...box,x,w:right-x};
 }),
})),...extraScenes];

const order=[1,2,'imprint',3,'book',4,6,'wind',5,15,7,8,'shadow',10,'bucket',12,'parcel',9,'bells',14,'clip',11,'magnet',13,'erase','echo','plane','mirror','phase','library','ticket','laststep','footprints','lights','blank','noise','bus','delay','flow','rewrite'];
legacyScenes.forEach((s,i)=>s.id='old-'+(i+1));
export const previousScenes=order.map(id=>typeof id==='number'?legacyScenes[id-1]:puzzleScenes.find(s=>s.puzzle===id)).map(s=>remasterScenes.find(r=>r.id===s.id)||s).map((s,i)=>({...s,number:i+1}));
export const scenes=fiftyScenes(legacyScenes);
export const sceneFor=run=>run?.hell?hellScene:scenes[run?.index??0];
export function createHellRun(saved,training=false){
 const run={index:50,hell:true,elapsed:saved?.elapsed??0,deaths:saved?.deaths??0,found:new Map(),phase:'playing',hellTraining:training,hellLearned:!training,noviceStep:(saved?.invulnerable??saved?.assisted)?2:0,hellAssisted:Boolean(saved?.assisted)};
 const entry=hellScene.checkpoints.find(p=>p.id===saved?.point);
 if(entry)run.checkpoint={id:entry.id,start:entry.start,flags:[],hell:saved.state};
 startScene(run,true);
 if(saved?.state?.sign)run.troll.drag={...hellScene.sign,...saved.state.sign};
 return run;
}
export const legacyIndex=old=>scenes.findIndex(s=>s.id==='old-'+old);
export const notes={
 ...Object.fromEntries(puzzleScenes.map(s=>[s.id,[s.intro,puzzleSolutions[s.puzzle]]])),
 ...Object.fromEntries(remasterScenes.flatMap(s=>(s.devices||[]).map(d=>[d.id,['碰到地刺了，下一次提前起跳。',puzzleSolutions[s.puzzle]]]))),
 ...extraNotes,
 brick:['这砖刚刚还没来上班吧？','走到悬崖边的高石头右边，在边缘前原地顶砖。回到高石头上，再跳上显形的砖。'],
 banner:['欢迎横幅刚才是不是砸下来了？','看到横幅就提前起跳，或触发落物后马上向左退。'],
 'sakura-brick':['跳向右边时，珈珈的头撞出一块砖。','顶出砖后先落回地刺板。靠左起跳，双脚高过砖面再向右踩上去。'],
 crumble:['这块砖开裂的速度比我翻书还快。','落在裂砖的右半边就起跳，别等裂纹爬满。'],
 petal:['看起来是普通台阶，摸起来像花刺。','第二次踩回这块板就赶紧起跳，刺冒出来前要离开。'],
 gust:['花瓣怎么还有配重啊？','地上有影子时继续向右，站在落点附近会挨砸。'],
 shortcut:['好一个「直达」。直达楼下。','回头看蓝色向上的牌子，沿上方几层书架跳过去。'],
 books:['档案室这本书是给谁盖章呢？','翻到第二层书架后向右跳，别站在那本悬着的书正下方。'],
 'archive-brick':['书架旁也有一块顶头砖。','顶出砖后先落回左边的书架，再绕到砖上，别直冲右侧。'],
 'archive-end':['落到地上也不一定安全。','出口前那段路会消失，从上层平台直接跳过它。'],
 'tower-brick':['怎么这里也有一块没登记的砖？','先在地上顶出卷轴砖，可以多一个落脚点。蓝箭头那侧也有上楼的路线。'],
 'tower-upper-brick':['卷轴塔上面还有一块漏登记的砖。','落回第二级绿台，在砖左侧起跳，脚高过砖面再向右。'],
 'false-door':['门牌写着出口，底下写的是「外出取件」吧。','下面的门是假的。回到左边，从蓝箭头上方的绿瓦往上走。'],
 bell:['珈珈进门前，钟先给自己盖了个章。','上了门前的高台就往右走，留意地上的圆影。'],
};

const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const feetOn=(p,b)=>p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.03;
const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));
export const stepTime=1/120;
export const noviceHelpAction=384;
export const cancelSignAction=400;
export const novicePrompts=[
 '已关闭本关无敌。',
 '你以为你是菜鸟你就能跳关了吗？菜就多练！',
 '开发者大发慈悲可怜可怜你，本关获得无敌效果',
];

export function createRun(index=0){
 const run={index,elapsed:0,deaths:0,found:new Map(),phase:'playing'};
 startScene(run);
 return run;
}
export function startScene(run,keepCheckpoint=false){
 const scene=sceneFor(run);
 if(!keepCheckpoint){run.checkpoint=null;run.noviceStep=0;}
 run.noviceAt=undefined;
 const [x,y]=run.checkpoint?.start||scene.start;
 run.player={x,y:y-17,w:12,h:17,vy:0,facing:1,grounded:true,coyote:0,buffer:0};
 run.flags=new Set(run.checkpoint?.flags);
 run.started={};
 run.pressed=new Set();
 run.traps=scene.traps.map(trap=>({...trap,remaining:null,y:trap.box.y,fallStep:0}));
 run.revealed=new Set();
 run.puzzleFailure=false;run.failureCause='';
 run.sceneTime=0;
 resetPuzzle(run);
 resetAction(run);
 if(scene.troll)resetTroll(run,scene,keepCheckpoint);run.trollDeath=null;
 run.direction=0;
 run.deathTime=0;
 run.lastThreat='';
 run.phase='playing';
 if(!run.hellTraining)run.message=run.hell&&run.checkpoint?'已从地狱挑战的检查点出发。':scene.troll===50&&run.checkpoint?(run.troll.reverse?'已从检查点出发。左右仍然对调。':'已从检查点出发。左右方向正常。'):scene.intro;
 run.event='';
}
function find(run,id,failure=false){
 const entry=run.found.get(id)||{failures:0};
 if(failure)entry.failures++;
 run.found.set(id,entry);
 run.message=failure&&entry.failures>=2?notes[id]?.[1]||'观察机关变化，再试一次。':notes[id]?.[0]||'这处机关已经记在卷轴。';
}
function die(run,id,fallen=false){
 if(run.phase!=="playing"||run.noviceStep===2&&!fallen)return false;
 run.deaths++;
 run.revealed.clear();
 run.deathTime=.58;
 run.phase='dead';
 run.event='hurt';
 if(id&&notes[id])find(run,id,true);
 else run.message='这一步踩空了。再来！';
 return true;
}
function activate(run,trap){
 if(trap.remaining!==null)return;
 trap.remaining=trap.delay;
 run.lastThreat=trap.id;
 find(run,trap.id);
}
export function fallStrikeBox(trap,previousY=trap.y){
 // Only sweep the actual body over this physics step, never the full route.
 const top=Math.min(previousY,trap.y);
 return area(trap.box.x,top,trap.box.w,trap.box.h+Math.abs(trap.y-previousY));
}
function advanceFall(run,trap,p,advancing,dt){
 const rising=trap.fallStep===1;
 if((rising&&!trap.feint)||(trap.fallStep===2&&!trap.dropAgain)||trap.fallStep>2)return;
 const counter=trap.fallStep>0;
 if(trap.remaining===null){
  if(counter){
   const inStrikeLane=p.x+p.w>=trap.box.x-trap.feint.line&&p.x<trap.box.x;
   if(!advancing||!inStrikeLane||(rising&&p.grounded))return;
   trap.remaining=rising?trap.feint.riseDelay:trap.feint.dropDelay;
   run.message=rising?'伞架要往上窜了！':'伞架又要掉下来了！';
  }else{
   if(!(trap.trigger?(overlaps(p,trap.trigger)||feetOn(p,trap.trigger)):feetOn(p,trap.box)))return;
   activate(run,trap);
  }
 }
 trap.remaining-=dt;
 if(trap.remaining>0)return;
 const target=rising?trap.box.y:trap.end;
 const speed=trap.speed||260;
 const previous=trap.y;
 const travel=speed*dt;
 trap.y=Math.abs(target-previous)<=travel?target:previous+Math.sign(target-previous)*travel;
 const impact=fallStrikeBox(trap,previous);
 if(trap.y!==previous&&overlaps(p,impact)&&die(run,trap.id))return;
 if(trap.y===target){
  trap.fallStep++;
  trap.remaining=null;
 }
}
const breaksUnderfoot=trap=>trap.type==='collapse'||trap.type==='vanish';
const active=(device,run)=>!device.requires||run.flags.has(device.requires);
export function deviceView(device,run){
 const time=run.sceneTime;
 const enabled=active(device,run);
 const since=time-(run.started[device.id]??Infinity);
 switch(device.type){
 case 'cycle':{
  if(!enabled)return {...device,visible:false,open:true,lamps:0};
  const phase=(time+device.offset)%device.period;
  return {...device,open:phase<device.openFor,lamps:Math.ceil((device.period-phase)/(device.period-device.openFor)*3)};
 }
 case 'gate':return {...device,open:device.invert?!enabled:enabled};
 case 'hatch':return {...device,open:enabled};
 case 'dash':return {...device,visible:enabled&&since>=0&&device.box.x+since*device.speed<device.end,
  box:{...device.box,x:device.box.x+Math.max(0,since)*device.speed}};
 case 'pendulum':{
  if(!enabled)return {...device,visible:false};
  const angle=Math.sin((time/device.period+device.offset)*Math.PI*2)*1.09;
  const [x,y]=device.anchor;
  const size=device.size;
  return {...device,box:area(x+Math.sin(angle)*device.length-size/2,y+Math.cos(angle)*device.length-size/2,size,size)};
 }
 case 'lift':{
  const cycle=(time/device.period)%1;
  const path=cycle<.15?0:cycle<.43?(cycle-.15)/.28:cycle<.64?1:Math.max(0,1-(cycle-.64)/.28);
  return {...device,visible:enabled,box:{...device.box,id:device.id,y:device.bottom+(device.top-device.bottom)*path}};
 }
 case 'sweep':{
  const spikes=[];
  if(since>=0)for(let x=0,i=0;x<device.box.w;x+=12,i++){
   const age=since-device.delay-i*device.step;
   if(age>=-.10&&age<device.activeFor)spikes.push({...device.box,x:device.box.x+x,w:Math.min(12,device.box.w-x),warning:age<0});
  }
  return {...device,spikes};
 }
 default:return {...device,visible:enabled};
 }
}
function solidsFor(run,scene){
 return [...scene.platforms,...(scene.troll?trollSolids(run,scene):[]),...(scene.remastered?actionSolids(run,scene):scene.puzzle?puzzleSolids(run,scene):[]),...scene.hidden.filter(b=>run.revealed.has(b.id)),
  ...run.traps.filter(t=>breaksUnderfoot(t)&&(t.remaining===null||t.remaining>0)).map(t=>t.box),
  ...run.traps.filter(t=>t.feint&&t.fallStep===1&&t.remaining===null).map(t=>({...t.box,y:t.y})),
  ...(scene.devices||[]).map(d=>deviceView(d,run)).filter(d=>d.type==='lift'&&d.visible||d.type==='gate'&&!d.open).map(d=>d.box)];
}
function checkpoint(run,start,id){
 if(run.checkpoint?.id===id||run.hell&&run.checkpoint?.start[0]>start[0])return;
 run.checkpoint={id,start,flags:[...run.flags],...(run.hell?{hell:hellSave(run)}:{})};
 run.message='到达检查点。倒下后可以从这里回来。';
}
function applyDevices(run,scene,p){
 for(const device of scene.devices||[]){
  if(active(device,run)&&device.trigger&&run.started[device.id]===undefined&&overlaps(p,device.trigger)){
   run.started[device.id]=run.sceneTime;
   find(run,device.id);
  }
  const view=deviceView(device,run);
  if(view.type==='survey'&&p.grounded&&!run.flags.has(view.flag)&&overlaps(p,view.box)){
   run.flags.add(view.flag);
   find(run,view.id);
  }else if(view.type==='hatch'&&view.open&&!run.flags.has(view.flag)&&overlaps(p,view.box)){
   run.flags.add(view.flag);
   const [x,y]=view.destination;
   Object.assign(p,{x,y:y-p.h,vy:0,grounded:true,coyote:0,buffer:0});
   if(view.checkpoint)checkpoint(run,view.destination,view.id);
   return;
  }else if(view.type==='stamp'){
   if(feetOn(p,{...view.box,y:view.box.y+view.box.h})){
    if(!run.pressed.has(view.id)){
     if(view.value)run.flags.add(view.flag);else run.flags.delete(view.flag);
     run.pressed.add(view.id);
     find(run,view.id);
    }
   }else run.pressed.delete(view.id);
  }else if(view.type==='cycle'&&!view.open&&overlaps(p,view.box)||
           view.type==='dash'&&view.visible&&overlaps(p,view.box)||
           (view.type==='pendulum'||view.type==='static')&&view.visible!==false&&overlaps(p,view.box)||
           view.type==='sweep'&&view.spikes.some(box=>!box.warning&&overlaps(p,box))){
   if(die(run,view.id))return;
  }
 }
 for(const point of scene.checkpoints||[])if(p.grounded&&overlaps(p,point.box))checkpoint(run,point.start,point.id);
 if(scene.cue&&!run.found.has(scene.cue)&&p.x>66)find(run,scene.cue);
}
export function simulate(run,input,dt=stepTime){
 if(input.retry){retryRun(run,input.clear);return}
 if(input.event?.type==='cancel-sign'){if(run.troll?.selected==='sign')run.troll.selected=null;return;}
 if(input.event?.type==='novice'){
  if(run.phase==='playing'&&!run.hellTraining){
   run.noviceStep=(run.noviceStep+1)%3;
   run.noviceAt=run.elapsed;
   if(run.noviceStep===2&&run.troll)run.troll.slamAt=undefined;
   if(run.hell&&run.noviceStep===2)run.hellAssisted=true;
  }
  return;
 }
 if(input.event?.type==='clear'&&canReturnForFinaleSign(run,sceneFor(run))){
  run.deaths++;
  run.checkpoint=null;
  startScene(run,true);
  run.message='回到起点了。牌子留在上次放下的位置。';
  return;
 }
 if(input.event&&sceneFor(run).troll)trollEvent(run,sceneFor(run),input.event);
 if(run.phase==='dead'){
  run.deathTime-=dt;
  if(run.deathTime<=0)startScene(run,true);
  return;
 }
 if(run.phase!=='playing')return;
 if(!run.hellTraining)run.elapsed+=dt;
 run.event='';
 const scene=sceneFor(run),p=run.player;
 if(run.troll?.combat?.heart){
  run.sceneTime+=dt;
  if(tickHellHeart(run,input,dt)){
   die(run,scene.id);
   run.message='爱心撑不住了。从 Boss 房前的检查点重试。';
  }
  return;
 }
 if(scene.troll){simulateTroll(run,scene,input,dt);return}
 const lifts=(scene.devices||[]).filter(d=>d.type==='lift'&&active(d,run));
 const lift=lifts.find(d=>p.grounded&&feetOn(p,deviceView(d,run).box));
 const previousHeight=lift?deviceView(lift,run).box.y:0;
 const oldMoving=scene.remastered?actionSolids(run,scene):[];
 const riding=oldMoving.find(b=>p.grounded&&feetOn(p,b));
 run.sceneTime+=dt;
 if(riding){const moved=actionSolids(run,scene).find(b=>b.id===riding.id);if(moved){p.x+=moved.x-riding.x;p.y+=moved.y-riding.y}}
 if(lift)p.y+=deviceView(lift,run).box.y-previousHeight;
 const solids=solidsFor(run,scene);
 const belt=p.grounded&&solids.find(b=>b.belt&&feetOn(p,b))?.belt||0;
 const carry=1;
 const dx=(input.direction*86*carry+belt)*dt;
 run.direction=input.direction;
 if(dx)p.facing=Math.sign(dx);
 const previousX=p.x;
 const left=scene.offscreenLeft&&!run.flags.has('entered')?scene.offscreenLeft:worldFrame.x;
 p.x=clamp(p.x+dx,left,(scene.right||roomRight)-p.w);
 for(const box of solids)if(!box.oneway&&overlaps(p,box))p.x=dx>0?box.x-p.w:dx<0?box.x+box.w:p.x;
 if(input.jump)p.buffer=.10;
 else p.buffer=Math.max(0,p.buffer-dt);
 p.coyote=p.grounded?.092:Math.max(0,p.coyote-dt);
 const jumped=p.buffer>0&&p.coyote>0;
 if(jumped){
  p.vy=-225;p.coyote=0;p.buffer=0;p.grounded=false;run.event='jump';
 }
 const oldY=p.y;
 p.vy+=630*dt;
 p.y+=p.vy*dt;
 p.grounded=false;
 if(p.vy<0){
  const ceilings=[...solids,...scene.hidden.filter(b=>!run.revealed.has(b.id))];
  const hit=ceilings.filter(b=>!b.oneway&&p.x<b.x+b.w&&p.x+p.w>b.x&&oldY>=b.y+b.h-.01&&p.y<=b.y+b.h)
   .sort((a,b)=>b.y+b.h-a.y-a.h)[0];
  if(hit){
   if(hit.id==='flow-ceiling'){run.action.mode=1;run.message='顶头砖把桥收走了。下一次沿台阶走下去。';}
   if(scene.hidden.some(brick=>brick.id===hit.id)&&!run.revealed.has(hit.id)){
    run.revealed.add(hit.id);run.lastThreat=hit.id;find(run,hit.id);
   }
   p.y=hit.y+hit.h;p.vy=0;run.event='bump';
  }
 }else{
  const hit=solids.filter(b=>p.x<b.x+b.w&&p.x+p.w>b.x&&oldY+p.h<=b.y+.01&&p.y+p.h>=b.y)
   .sort((a,b)=>a.y-b.y)[0];
  if(hit){p.y=hit.y-p.h;p.vy=0;p.grounded=true}
 }
 for(const trap of run.traps){
  if(trap.type==='fall'){
   advanceFall(run,trap,p,p.x>previousX,dt);
   if(run.phase==='dead')return;
   continue;
  }
  const triggered=trap.trigger?(overlaps(p,trap.trigger)||feetOn(p,trap.trigger)):feetOn(p,trap.box);
  if(triggered)activate(run,trap);
  if(trap.remaining===null)continue;
  trap.remaining-=dt;
  if(trap.remaining>0)continue;
  if(trap.type==='spike'&&trap.remaining>-.72&&overlaps(p,trap.box)&&die(run,trap.id))return;
 }
 if(p.grounded&&run.lastThreat){
  const threat=run.traps.find(t=>t.id===run.lastThreat);
  if(threat&&breaksUnderfoot(threat)&&!feetOn(p,threat.box)&&p.y+p.h<=160&&p.x>=threat.box.x+threat.box.w)run.lastThreat='';
  if(run.lastThreat==='brick'&&p.x>=scene.platforms[1].x)run.lastThreat='';
 }
 if(scene.remastered){const before=actionSolids(run,scene),ride=before.find(b=>p.grounded&&feetOn(p,b));actionTick(run,scene,dt,input);if(ride){const after=actionSolids(run,scene).find(b=>b.id===ride.id);if(after){p.x+=after.x-ride.x;p.y+=after.y-ride.y}}}
 else if(scene.puzzle)puzzleTick(run,scene,dt,input);
 if(run.puzzleFailure){
  const cause=run.failureCause;
  if(die(run,scene.id)){if(cause)run.message=cause;return;}
  run.puzzleFailure=false;run.failureCause='';
 }
 applyDevices(run,scene,p);
 if(run.phase==='dead')return;
 const bottom=scene.upperVoid&&!run.flags.has('entered')?scene.upperVoid:scene.bottom||180;
 if(p.y>bottom){
  const missedBrick=scene.theme==='gate'&&run.revealed.has('brick')&&p.x>112&&p.x<scene.platforms[1].x;
  die(run,run.lastThreat||(missedBrick?'brick':''),true);return;
 }
 if(overlaps(p,scene.exit)&&(!scene.exitFlag||run.flags.has(scene.exitFlag))){
  if(run.index===scenes.length-1){run.phase='won';run.event='win';return}
  run.index++;
  startScene(run);
  run.event='stage';
 }
}

export function retryRun(r,clear=false){
 const s=sceneFor(r);if(r.phase==='won')return;
 if(s.troll===37&&r.troll?.achievement)r.checkpoint=null;
 if(s.troll===13&&r.phase==='playing'&&!clear){r.troll.corpses.push({x:r.player.x,y:r.player.y+Math.max(0,r.player.h-9),w:27,h:9});r.troll.corpses=r.troll.corpses.slice(-18)}
 if(clear&&r.troll)r.troll.corpses=[];if(r.phase==='playing'&&!r.hellTraining)r.deaths++;startScene(r,true);
}
function simulateTroll(r,s,input,dt){
 const p=r.player,old={...p},oldSol=trollSolids(r,s),ride=oldSol.find(b=>p.grounded&&Math.abs(p.y+p.h-b.y)<.1&&p.x<b.x+b.w&&p.x+p.w>b.x);
 const visibleBlocks=s.hidden.filter(b=>(s.troll===50&&b.effect||r.revealed.has(b.id))&&!(s.troll===23&&r.troll.broken.includes('head')));
 r.sceneTime+=dt;
 if(ride?.id){const b=trollSolids(r,s).find(b=>b.id===ride.id);if(b&&Math.abs(b.x-ride.x)<4&&Math.abs(b.y-ride.y)<4){const moved={...p,x:p.x+b.x-ride.x,y:p.y+b.y-ride.y};const blocked=[...s.platforms,...oldSol,...(s.troll===50?visibleBlocks:[])].some(a=>!a.oneway&&a.id!==ride.id&&overlaps(moved,a));if(!blocked){p.x=moved.x;p.y=moved.y}}}
 const c=trollBefore(r,s,input,dt),solids=[...s.platforms,...trollSolids(r,s),...visibleBlocks];
 if(s.hell)for(const wall of solids.filter(b=>b.crush&&overlaps(p,b))){
  const prior=oldSol.find(b=>b.id===wall.id);
  const dx=wall.x-(prior?.x??wall.x),dy=wall.y-(prior?.y??wall.y);
  const escaped={...p};
  if(Math.abs(dx)>=Math.abs(dy))escaped.x=dx>=0?wall.x+wall.w:wall.x-p.w;
  else escaped.y=dy>=0?wall.y+wall.h:wall.y-p.h;
  if(escaped.x<(s.offscreenLeft??-32)||escaped.x+escaped.w>s.right||solids.some(b=>b!==wall&&!b.oneway&&overlaps(escaped,b)))r.trollDeath='被移动墙挤住了。';
  else Object.assign(p,escaped);
 }
 r.direction=c.direction;const dx=c.direction*c.speed*dt;p.x=Math.max(s.offscreenLeft??-32,Math.min(s.right-p.w,p.x+dx));if(dx)p.facing=Math.sign(dx);
 for(const b of solids)if(!b.oneway&&p.x<b.x+b.w&&p.x+p.w>b.x&&p.y<b.y+b.h&&p.y+p.h>b.y)p.x=dx>0?b.x-p.w:dx<0?b.x+b.w:p.x;
 if(c.jump)p.buffer=.1;else p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.grounded?.09:Math.max(0,p.coyote-dt);
 if(p.buffer>0&&p.coyote>0){
  if(s.hell)hellLaunch(r,old);
  if(s.troll===50){
   r.troll.headLaunch=old.grounded?s.hidden.find(b=>b.effect&&feetOn(old,b))?.id:undefined;
  }
  p.vy=-225*(c.jumpScale||1)*c.gravity;p.buffer=0;p.coyote=0;p.grounded=false;r.event='jump';
 }
 const oldY=p.y;p.vy+=630*c.gravity*dt;p.y+=p.vy*dt;p.grounded=false;
 if(p.vy>=0){const b=solids.filter(b=>p.x<b.x+b.w&&p.x+p.w>b.x&&oldY+p.h<=b.y+.05&&p.y+p.h>=b.y).sort((a,b)=>a.y-b.y)[0];if(b){p.y=b.y-p.h;p.vy=0;p.grounded=c.gravity>0;if(b.sharpTop)r.trollDeath='移动墙的顶部站不住。';}}
 else{const hidden=[...s.hidden.filter(b=>!(s.troll===50&&b.effect)&&!r.revealed.has(b.id)&&(!b.launchFrom||b.launchFrom===r.troll.headLaunch)),...(r.troll.head?[r.troll.head]:[])];const b=[...solids,...hidden].filter(b=>!b.oneway&&p.x<b.x+b.w&&p.x+p.w>b.x&&oldY>=b.y+b.h-.05&&p.y<=b.y+b.h).sort((a,b)=>b.y-a.y)[0];if(b){p.y=b.y+b.h;p.vy=0;p.grounded=c.gravity<0;if(b.id)r.revealed.add(b.id);r.event='bump'}}
 trollTick(r,s,input,dt,old);
 if(r.noviceStep===2)r.trollDeath=null;
 if(!r.trollDeath)for(const point of s.checkpoints||[]){
  if(point.id==='final-mid'){
   if(p.grounded&&feetOn(p,{...point.box,y:point.start[1]}))checkpoint(r,point.start,point.id);
   continue;
  }
  if(point.id==='final-boarding'&&(r.checkpoint?.id==='final-mid'||Math.abs(p.y+p.h-point.start[1])>.1))continue;
  if(p.grounded&&p.x>point.box.x&&p.x<point.box.x+point.box.w&&(!s.hell||Math.abs(p.y+p.h-point.start[1])<.1))checkpoint(r,point.start,point.id);
 }
 const fallen=p.y>s.bottom||p.y<-85;
 if(fallen||r.trollDeath){const message=r.trollDeath||'脚下没有台阶了。';
  if(r.hellTraining){startScene(r,true);r.message=message+' '+r.message;return;}
  die(r,s.id,fallen);r.message=message;return
 }
 if(trollExit(r,s)){if(r.hell||r.index===scenes.length-1){r.phase='won';r.event='win'}else{r.index++;startScene(r);r.event='stage'}}
}
