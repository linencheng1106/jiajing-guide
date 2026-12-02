const area=(x,y,w,h)=>({x,y,w,h});
const floor=(x,y,w,kind='stone')=>({...area(x,y,w,180-y),kind});
const ledge=(x,y,w,kind='green')=>({...area(x,y,w,10),kind});
const special=(id,box)=>({...box,id});

export const scenes=[
 {
  name:'山门口的欢迎仪式', theme:'gate',
  start:[16,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,124),floor(207,160,113),ledge(79,146,21)],
  hidden:[special('brick',ledge(115,119,16,'brick'))],
  traps:[{id:'banner',type:'fall',trigger:area(240,149,10,11),box:area(249,62,13,17),end:146,delay:.34}],
  signs:[{x:102,y:144,color:'gold'},{x:225,y:158,color:'gold'}],
  intro:'我写的是新生指南，谁在最后一页加了传送阵？',
 },
 {
  name:'樱坡的落脚点', theme:'sakura',
  start:[15,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,87),floor(239,160,81),ledge(153,126,35,'plate'),ledge(201,144,32)],
  hidden:[],
  traps:[
   {id:'crumble',type:'collapse',box:ledge(105,145,36,'loose'),delay:.34},
   {id:'petal',type:'spike',trigger:area(157,122,27,4),box:area(158,108,25,18),delay:.43},
   {id:'gust',type:'fall',trigger:area(251,149,15,11),box:area(265,59,12,16),end:148,delay:.29},
  ],
  signs:[{x:68,y:158,color:'gold'}],
  intro:'这里的落脚点，远看都挺诚恳。',
 },
 {
  name:'档案室的误导箭头', theme:'archive',
  start:[15,160], exit:area(296,136,17,24),
  platforms:[floor(0,160,125),floor(205,160,115),ledge(87,134,29),ledge(131,109,29),ledge(174,98,27),ledge(218,116,31)],
  hidden:[],
  traps:[
   {id:'shortcut',type:'collapse',box:ledge(125,160,77,'fake'),delay:.19},
   {id:'books',type:'fall',trigger:area(176,91,15,7),box:area(181,24,15,12),end:87,delay:.40},
  ],
  signs:[{x:117,y:157,color:'red'},{x:83,y:126,color:'blue',up:true}],
  intro:'红箭头写着「直达」。珈珈忽然想起上一次的「沿着指示走」。',
 },
 {
  name:'卷轴塔的假出口', theme:'tower',
  start:[15,160], exit:area(296,49,17,26),
  platforms:[floor(0,160,164),floor(205,160,115),{...ledge(64,137,31),h:6},ledge(108,113,31),ledge(177,103,25),ledge(216,83,25),floor(254,75,66,'tower')],
  hidden:[special('tower-brick',ledge(146,131,16,'brick'))],
  traps:[
   {id:'false-door',type:'collapse',box:ledge(164,160,41,'fake'),trigger:area(175,135,28,26),delay:.24},
   {id:'bell',type:'fall',trigger:area(257,67,14,8),box:area(271,21,13,15),end:64,delay:.34},
  ],
  signs:[{x:153,y:156,color:'red'},{x:65,y:129,color:'blue',up:true}],
  falseDoor:area(178,133,22,27),
  intro:'出口有两个。一个这么热情，我有点害怕。',
 },
];

export const notes={
 brick:['这砖刚刚还没来上班吧？','走到悬崖边的高石头右边，在边缘前原地顶砖。回到高石头上，再跳上显形的砖。'],
 banner:['欢迎横幅刚才是不是砸下来了？','看见头顶闪一下就继续向右，别在横幅下停脚。'],
 crumble:['这块砖开裂的速度比我翻书还快。','落在裂砖的右半边就起跳，别等裂纹爬满。'],
 petal:['看起来像落脚点，摸起来像花刺。','落上花纹板就跳向右边，等机关回落再走也行。'],
 gust:['花瓣怎么还有配重啊？','地上有影子时继续向右，站在落点附近会挨砸。'],
 shortcut:['好一个「直达」。直达楼下。','回头看蓝色向上的牌子，沿上方几层书架跳过去。'],
 books:['档案室这本书是给谁盖章呢？','翻到第二层书架后向右跳，别站在那本悬着的书正下方。'],
 'tower-brick':['怎么这里也有一块没登记的砖？','先在地上顶出卷轴砖，可以多一个落脚点。蓝箭头那侧也有上楼的路线。'],
 'false-door':['门牌写着出口，底下写的是「外出取件」吧。','地面红门是假的。回到左边，从蓝箭头上方的绿瓦往上走。'],
 bell:['珈珈进门前，钟先给自己盖了个章。','上了门前的高台就往右走，留意地上的圆影。'],
};

const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const feetOn=(p,b)=>p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.03;
const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));
export const stepTime=1/120;

export function createRun(){
 const run={index:0,elapsed:0,deaths:0,found:new Map(),revealed:new Set(),phase:'playing'};
 startScene(run);
 return run;
}
export function startScene(run){
 const scene=scenes[run.index];
 run.player={x:scene.start[0],y:scene.start[1]-17,w:12,h:17,vy:0,facing:1,grounded:true,coyote:0,buffer:0};
 run.traps=scene.traps.map(trap=>({...trap,remaining:null,y:trap.box.y}));
 run.sceneTime=0;
 run.direction=0;
 run.deathTime=0;
 run.lastThreat='';
 run.phase='playing';
 run.message=scene.intro;
 run.event='';
}
function find(run,id,failure=false){
 const entry=run.found.get(id)||{failures:0};
 if(failure)entry.failures++;
 run.found.set(id,entry);
 run.message=failure&&entry.failures>=2?notes[id][1]:notes[id][0];
}
function die(run,id){
 run.deaths++;
 run.deathTime=.58;
 run.phase='dead';
 run.event='hurt';
 if(id&&notes[id])find(run,id,true);
 else run.message='这一步踩空了。再来！';
}
function activate(run,trap){
 if(trap.remaining!==null)return;
 trap.remaining=trap.delay;
 run.lastThreat=trap.id;
 find(run,trap.id);
}
function solidsFor(run,scene){
 return [...scene.platforms,...scene.hidden.filter(b=>run.revealed.has(b.id)),
  ...run.traps.filter(t=>t.type==='collapse'&&(t.remaining===null||t.remaining>0)).map(t=>t.box)];
}
export function simulate(run,input,dt=stepTime){
 if(run.phase==='dead'){
  run.deathTime-=dt;
  if(run.deathTime<=0)startScene(run);
  return;
 }
 if(run.phase!=='playing')return;
 run.elapsed+=dt;
 run.sceneTime+=dt;
 run.event='';
 const scene=scenes[run.index],p=run.player;
 const solids=solidsFor(run,scene);
 const dx=input.direction*86*dt;
 run.direction=input.direction;
 if(dx)p.facing=Math.sign(dx);
 p.x=clamp(p.x+dx,0,320-p.w);
 for(const box of solids)if(overlaps(p,box))p.x=dx>0?box.x-p.w:dx<0?box.x+box.w:p.x;
 if(input.jump)p.buffer=.10;
 else p.buffer=Math.max(0,p.buffer-dt);
 p.coyote=p.grounded?.092:Math.max(0,p.coyote-dt);
 if(p.buffer>0&&p.coyote>0){
  p.vy=-225;p.coyote=0;p.buffer=0;p.grounded=false;run.event='jump';
 }
 const oldY=p.y;
 p.vy+=630*dt;
 p.y+=p.vy*dt;
 p.grounded=false;
 if(p.vy<0){
  const ceilings=[...solids,...scene.hidden.filter(b=>!run.revealed.has(b.id))];
  const hit=ceilings.filter(b=>p.x<b.x+b.w&&p.x+p.w>b.x&&oldY>=b.y+b.h-.01&&p.y<=b.y+b.h)
   .sort((a,b)=>b.y+b.h-a.y-a.h)[0];
  if(hit){
   if(hit.id&&!run.revealed.has(hit.id)){run.revealed.add(hit.id);run.lastThreat=hit.id;find(run,hit.id)}
   p.y=hit.y+hit.h;p.vy=0;run.event='bump';
  }
 }else{
  const hit=solids.filter(b=>p.x<b.x+b.w&&p.x+p.w>b.x&&oldY+p.h<=b.y+.01&&p.y+p.h>=b.y)
   .sort((a,b)=>a.y-b.y)[0];
  if(hit){p.y=hit.y-p.h;p.vy=0;p.grounded=true}
 }
 for(const trap of run.traps){
  const triggered=trap.trigger?(overlaps(p,trap.trigger)||feetOn(p,trap.trigger)):feetOn(p,trap.box);
  if(triggered)activate(run,trap);
  if(trap.remaining===null)continue;
  trap.remaining-=dt;
  if(trap.remaining>0)continue;
  if(trap.type==='fall'){
   trap.y=Math.min(trap.end,trap.box.y-trap.remaining*260);
   if(trap.y<trap.end&&overlaps(p,{...trap.box,y:trap.y})){die(run,trap.id);return}
  }else if(trap.type==='spike'&&trap.remaining>-.72&&overlaps(p,trap.box)){
   die(run,trap.id);return;
  }
 }
 if(p.grounded&&run.lastThreat){
  const threat=run.traps.find(t=>t.id===run.lastThreat);
  if(threat?.type==='collapse'&&!feetOn(p,threat.box)&&p.y+p.h<=160&&p.x>=threat.box.x+threat.box.w)run.lastThreat='';
  if(run.lastThreat==='brick'&&p.x>=scene.platforms[1].x)run.lastThreat='';
 }
 if(p.y>180){
  const missedBrick=run.index===0&&run.revealed.has('brick')&&p.x>112&&p.x<207;
  die(run,run.lastThreat||(missedBrick?'brick':''));return;
 }
 if(overlaps(p,scene.exit)){
  if(run.index===scenes.length-1){run.phase='won';run.event='win';return}
  run.index++;
  startScene(run);
  run.event='stage';
 }
}
