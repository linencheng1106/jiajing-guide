import {advanceCombat,touchEnemies} from './jiajia-doodle-combat.js';
export const rules=Object.freeze({width:360,height:540,step:1/120,gravity:1700,jump:850,speed:300,acceleration:2600,drag:2400,start:492,firstGoal:400,highGoal:1200});
export const tools={
 rocket:{name:'卷轴火箭背包',symbol:'火',help:'快速升空 3 秒，飞行中有保护'},
 rotor:{name:'发簪竹蜻蜓',symbol:'旋',help:'缓缓飞行 4 秒，可左右移动'},
 umbrella:{name:'樱花小纸伞',symbol:'伞',help:'悬在平台间的空隙，本次下落减速，落脚后收起'},
 shield:{name:'银杏护身符',symbol:'叶',help:'挡一次碰撞，不防坠落'},
 rescue:{name:'橡皮擦救援',symbol:'擦',help:'坠落前自动救援一次'},
 brush:{name:'云朵画笔',symbol:'笔',help:'空格或技能键，画云台自救一次'},
 shoes:{name:'弹力帆布鞋',symbol:'鞋',help:'接下来三次普通落脚跳得更高'},
 redpen:{name:'修稿红笔',symbol:'改',help:'把前方三块不稳定平台改稳'},
 bookmark:{name:'图书馆书签',symbol:'签',help:'八秒内标出可靠落脚点'},
 plane:{name:'纸飞机快递',symbol:'翼',help:'斜向滑翔 3 秒，可控制偏移'},
};
const order=['shield','umbrella','shoes','brush','redpen','bookmark','rescue','rotor','rocket','plane'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const wrap=x=>((x%rules.width)+rules.width)%rules.width;
export const distance=(a,b)=>{let d=wrap(a-b);return d>rules.width/2?d-rules.width:d};
function random(run){let t=run.seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
export function platformX(platform,time){return wrap(platform.x+(platform.kind==='moving'?Math.sin(time*1.3+platform.id)*platform.range:0))}
export function platformAlive(platform,time){return !platform.broken&&!(platform.kind==='fade'&&platform.touched!==null&&time-platform.touched>1.1)}
export function makeRun(seed=Date.now()){
 const run={seed:seed>>>0,originalSeed:seed>>>0,time:0,phase:'playing',player:{x:180,y:rules.start-24,w:19,h:24,vx:0,vy:-rules.jump},camera:0,highest:0,platforms:[],items:[],enemies:[],bullets:[],impacts:[],kills:0,nextShot:0,nextItem:975,nextFlight:1800,events:[],row:0,lastX:180,lastY:rules.start,combo:0,brushSaves:0,landings:0,poseUntil:0,invincible:0,flight:null,umbrella:false,shield:false,rescue:false,brush:false,shoes:0,bookmark:0,redUntil:0};
 run.platforms.push({id:0,x:180,y:rules.start,w:100,kind:'normal',main:true,range:0,touched:null,broken:false});
 generate(run,-700);return run;
}
export function generate(run,top){
 const previousRow=run.row,previousFrontier=run.lastY;
 while(run.lastY>top){
  run.row++;
  const altitude=rules.start-run.lastY;
  const difficulty=Math.min(1,altitude/6000);
  run.lastY-=88+random(run)*(24+difficulty*16);
  const sign=random(run)>.5?1:-1;
  run.lastX=wrap(run.lastX+sign*(82+random(run)*(30+difficulty*35)));
  const kind=run.row>6&&random(run)<.27?'moving':run.row>12&&random(run)<.12?'fade':'normal';
  const main={id:run.row*3,x:run.lastX,y:run.lastY,w:62-difficulty*15,kind,main:true,range:kind==='moving'?16:0,touched:null,broken:false};
  run.platforms.push(main);
  if(random(run)<(difficulty>.6?.32:.55)){
   const kinds=['normal','fragile','fragile','spring','fade'];
   run.platforms.push({id:main.id+1,x:wrap(main.x+145),y:main.y+40,w:48,kind:kinds[Math.floor(random(run)*kinds.length)],main:false,range:0,touched:null,broken:false});
  }
  const itemAltitude=rules.start-main.y;
  if(itemAltitude>=run.nextItem){
   const pool=['shield','umbrella','shoes','brush','redpen','bookmark','umbrella','shoes','brush','rescue'];
   if(itemAltitude>run.nextFlight&&random(run)<.18){pool.push('rotor','rocket','plane');run.nextFlight=itemAltitude+2200}
   const type=pool[Math.floor(random(run)*pool.length)];
   run.items.push({id:main.id,type,x:main.x,y:main.y-25,platform:main.id});
   run.nextItem=itemAltitude+975+random(run)*1100;
  }
  if(run.row>=7&&run.row%3===1){
   const kind=run.row<15?'paper':['paper','ghost','ink'][Math.floor(random(run)*3)];
   run.enemies.push({id:main.id,kind,hp:kind==='ink'?3:kind==='ghost'?2:1,x:80+random(run)*200,y:main.y-48,r:kind==='ink'?20:16,phase:random(run)*6.28,pendingPlacement:true});
  }
 }
 // Place after the whole batch exists: later auxiliary platforms used to
 // appear behind monsters that had already been positioned at random.
 if(run.row===previousRow)return;
 run.items=run.items.filter(item=>{
  if(item.type!=='umbrella'||item.platform===null)return true;
  const anchor=run.platforms.find(b=>b.id===item.platform);
  if(!anchor)return false;
  const y=anchor.y+50;
  const candidates=[90,-90,130,-130,170,-170].map(offset=>wrap(anchor.x+offset));
  const x=candidates.find(x=>run.platforms.every(b=>Math.abs(distance(x,b.x))>b.w/2+(b.range||0)+24||Math.abs(y-b.y)>60));
  if(x===undefined)return false;
  item.x=x;item.y=y;item.platform=null;return true;
 });
 run.enemies=run.enemies.filter(e=>{
  // Recheck the offscreen frontier too, when the following batch adds a tile.
  if(!e.pendingPlacement&&e.y>previousFrontier+150)return true;
  delete e.pendingPlacement;
  const swing=e.kind==='ghost'?26:5;
  const candidates=Array.from({length:15},(_,i)=>40+i*20).sort((a,b)=>Math.abs(a-e.x)-Math.abs(b-e.x));
  const x=candidates.find(x=>run.platforms.every(b=>{
   const horizontal=Math.abs(distance(x,b.x))<b.w/2+(b.range||0)+e.r+swing+12;
   return !horizontal||e.y+e.r+12<b.y||e.y-e.r-12>b.y+12;
  })&&run.items.every(item=>Math.abs(x-item.x)>e.r+swing+30||Math.abs(e.y-item.y)>e.r+30));
  if(x===undefined)return false;
  e.x=x;return true;
 });
}
function emit(run,type,text=''){run.events.push({type,text})}
function safePlatform(run,x,y,w=100,kind='normal'){
 const p={id:-(Math.floor(run.time*120)+run.platforms.length+1),x:wrap(x),y,w,kind,main:false,range:0,touched:null,broken:false};
 run.platforms.push(p);return p;
}
function bridge(run){
 const p=run.player,feet=p.y+p.h;
 const exists=run.platforms.some(b=>b.kind!=='fragile'&&platformAlive(b,run.time)&&b.y>feet&&b.y<feet+130&&Math.abs(distance(b.x,p.x))<b.w/2+45);
 if(!exists)safePlatform(run,p.x,feet+55,66);
}
export function collect(run,type){
 if(!tools[type])return;
 const p=run.player;
 if(['rocket','rotor','plane'].includes(type)){
  run.nextFlight=Math.max(run.nextFlight,rules.start-p.y+2200);
  run.flight={type,left:type==='rotor'?4:3,total:type==='rotor'?4:3,safe:false};
  run.umbrella=false;p.vy=type==='rocket'?-550:type==='rotor'?-250:-340;
 }else if(type==='umbrella')run.umbrella=true;
 else if(type==='shield')run.shield=true;
 else if(type==='rescue')run.rescue=true;
 else if(type==='brush')run.brush=true;
 else if(type==='shoes')run.shoes=3;
 else if(type==='bookmark')run.bookmark=8;
 else if(type==='redpen'){
  const candidates=run.platforms.filter(b=>b.y<p.y+80&&b.y>run.camera-400&&['fragile','fade'].includes(b.kind)&&!b.broken).sort((a,b)=>b.y-a.y).slice(0,3);
  for(const b of candidates){b.kind='normal';b.revised=true;b.touched=null}
  run.redUntil=run.time+2;
 }
 emit(run,'pickup',tools[type].name+' · '+tools[type].help);
}
export function canLandBelow(run){
 const p=run.player,feet=p.y+p.h;
 return run.platforms.some(b=>{
  if(b.kind==='fragile'||!platformAlive(b,run.time)||b.y<feet||b.y>run.camera+rules.height-8)return false;
  const t=(-p.vy+Math.sqrt(p.vy*p.vy+2*rules.gravity*(b.y-feet)))/rules.gravity;
  return Math.abs(distance(platformX(b,run.time+t),p.x))<=b.w/2+p.w/2+Math.max(0,rules.speed*t-20);
 });
}
export function useBrush(run){
 if(!run.brush||run.phase!=='playing'||run.flight)return false;
 const p=run.player;
 const save=p.vy>80&&p.y>run.camera+rules.height*.65&&!canLandBelow(run);
 run.brush=false;
 safePlatform(run,p.x,p.y+p.h+2,84,'cloud');
 p.vy=-rules.jump;run.poseUntil=run.time+.16;
 if(save){run.brushSaves++;emit(run,'save','这台阶是我画的！有效救场 +1')}
 else emit(run,'brush','补一朵云，继续向上。');
 return true;
}
function saveFall(run){
 run.rescue=false;run.flight=null;
 const p=run.player;
 p.y=run.camera+rules.height-90;p.vy=-rules.jump*1.05;
 safePlatform(run,p.x,p.y+p.h+2,110,'cloud');bridge(run);
 run.invincible=1.2;emit(run,'rescue','橡皮擦掉这次失误，接住你啦！');
}
export function developerRevive(run){
 if(run.phase!=='dead'||run.developerRevived)return false;
 const p=run.player;
 const candidates=run.platforms.filter(b=>b.kind==='normal'&&platformAlive(b,run.time)&&b.y>run.camera+80&&b.y<run.camera+rules.height-40);
 candidates.sort((a,b)=>Math.abs(a.y-(run.camera+rules.height*.7))-Math.abs(b.y-(run.camera+rules.height*.7)));
 const landing=candidates[0]||safePlatform(run,p.x,run.camera+rules.height*.72,110);
 p.x=platformX(landing,run.time);p.y=landing.y-p.h;p.vx=0;p.vy=-rules.jump;
 run.flight=null;run.umbrella=false;run.bullets=[];run.events=[];
 run.invincible=2;run.phase='playing';run.developerRevived=true;
 return true;
}
export function step(run,direction=0,skill=false,dt=rules.step){
 run.events=[];
 if(run.phase!=='playing')return;
 run.time+=dt;
 run.invincible=Math.max(0,run.invincible-dt);run.bookmark=Math.max(0,run.bookmark-dt);
 if(skill)useBrush(run);
 const p=run.player,oldFeet=p.y+p.h;
 const target=clamp(clamp(direction,-1,1)*rules.speed+(run.flight?.type==='plane'?65:0),-rules.speed,rules.speed);
 const accel=(direction?rules.acceleration:rules.drag)*dt;
 p.vx+=clamp(target-p.vx,-accel,accel);
 const oldX=p.x;
 if(run.flight){
  const flight=run.flight;flight.left-=dt;
  const velocity=flight.type==='rocket'?-550:flight.type==='rotor'?-250:-340;
  p.vy=velocity;
  if(flight.left<=0){bridge(run);run.flight=null;p.vy=-120;run.invincible=Math.max(run.invincible,.9);emit(run,'flight-end','纸翼收好，留意脚下的落点。')}
 }else p.vy=Math.min(run.umbrella?150:1100,p.vy+rules.gravity*dt);
 p.x=wrap(p.x+p.vx*dt);p.y+=p.vy*dt;
 if(!run.flight&&p.vy>0){
  // Interpolate crossing time so a side entry after passing the top cannot bounce.
  const hits=run.platforms.filter(b=>platformAlive(b,run.time)&&oldFeet<=b.y+.01&&p.y+p.h>=b.y).sort((a,b)=>a.y-b.y);
  for(const b of hits){
   const fraction=(b.y-oldFeet)/(p.y+p.h-oldFeet||1);
   const crossX=wrap(oldX+distance(p.x,oldX)*fraction);
   if(Math.abs(distance(crossX,platformX(b,run.time)))>b.w/2+p.w/2-3)continue;
   if(b.kind==='fragile'){b.broken=true;emit(run,'crack','裂纸撑不住，找下一块！');continue}
   p.y=b.y-p.h;
   const spring=b.kind==='spring';
   const shoe=!spring&&b.kind==='normal'&&run.shoes>0;
   p.vy=-rules.jump*(spring?1.5:shoe?1.22:1);
   if(shoe)run.shoes--;
   if(b.kind==='fade'&&b.touched===null)b.touched=run.time;
   run.umbrella=false;run.landings++;run.combo++;run.poseUntil=run.time+.12;
   const edge=Math.abs(distance(p.x,platformX(b,run.time)))>b.w/2-8;
   emit(run,spring?'spring':b.kind==='fragile'?'crack':'bounce',edge?'差一点点，站稳啦。':run.combo%7===0?'卷轴又多了一颗星。':'');
   break;
  }
 }
 for(const item of run.items){
  if(item.taken)continue;
  const b=run.platforms.find(b=>b.id===item.platform);
  const x=b?platformX(b,run.time):item.x;
  if(Math.abs(distance(p.x,x))<p.w/2+10&&Math.abs(p.y+p.h/2-item.y)<p.h/2+10){item.taken=true;collect(run,item.type)}
 }
 advanceCombat(run,dt);
 touchEnemies(run,oldFeet,distance);
 if(run.phase==='dead')return;
 run.highest=Math.max(run.highest,Math.floor((rules.start-p.y-p.h)/4));
 run.camera=Math.min(run.camera,p.y-rules.height*.4);
 generate(run,run.camera-700);
 const bottom=run.camera+rules.height;
 run.platforms=run.platforms.filter(b=>b.y<bottom+140&&!b.broken);
 run.items=run.items.filter(b=>b.y<bottom+80&&!b.taken);
 run.enemies=run.enemies.filter(b=>b.y<bottom+80);
 if(p.y>bottom+12){
  if(run.rescue)saveFall(run);
  else{run.phase='dead';emit(run,'fall','刚才那块台阶，画得也太敷衍了。')}
 }
}

