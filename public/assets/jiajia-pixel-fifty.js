import {cameraFor,isWorldFlipped} from './jiajia-pixel-detail.js?v=roof-door-1';
import {compose,comboSolids,comboHazards,comboTick} from './jiajia-pixel-combinations.js?v=soft-footsteps-1';
import {tickCombat,hellDashActive} from './jiajia-pixel-combat.js?v=hell-three-hearts-12';
import {resetHell,hellSolids,hellLevers,hellControl,hellEvent,hellHazards,tickHell,hellExit} from './jiajia-pixel-hell.js?v=hell-three-hearts-12';
// Fixed-step, replayable action rooms. Coordinates are world units.
const B=(x,y,w,h=9)=>({x,y,w,h});
const F=(x,w,y=160)=>B(x,y,w,80);
const boardPatterns=['slide','sink','spike'];
const crumbleDelay=.74;
export const uiActions=Object.fromEntries(Array.from({length:9},(_,i)=>[['ui-origin-'+i,512+i*16],['ui-size-'+i,1024+i*16]]).flat());
const titles=['先正常跳一下','头顶有点东西','草丛很无辜','出口需要礼貌','欢迎领取惊喜','地下有人吗','左边是右边','吃了就无敌','小到走不动','第一次毕业失败','先把地图背下来','远在天边，近在眼前','脚下都是我','拉一下就知道了','从天而降的礼物','可爱，但会撞你','最后一块有意见','请原路返回','板子会躲人','门先来找你','不踩板子才稳','伞架又记仇了','顶出来也不归你','天花板在松动','云今天吃坏了','它跟你一起跳','云不装了','谁最帅','谢谢游玩，先别走','大王堵在门口','上去容易下来难','门怎么越走越远','借你一具史莱姆','写着陷阱的陷阱','提示自己冲过来了','看着能跳出来','不是吧你真跳啊','云上没有地板','刚存上就没了','别停，大王来了','今天只用一个键','世界倒过来了','暂停也要加班','三块板子三个脾气','它突然不按路线走','成功早了一秒','检查点会搬家','影子替地板请假','最后一次相信云','LEC真的做完了吗'];
const hints=['桥撑不了几步，提前起跳。后面还有抬高的落点。','头顶的砖，先碰一下再想办法。','草丛伸完懒腰才适合经过。','门也要先敲。点一下试试。','问号有时只是想把你留下。','往前骗一下，马上回来。','今天A和D换了座位。','长高很好，除非门很矮。','小小的身体，大大的通勤时间。别吃。','高处看脚下，门前别贪最后一步。','先记住落点，灯要下班了。','这块牌子拿下来，字也能垫脚。','R会留下刚才的你。多几位珈珈一起搭台阶。','拉杆碰过之后，左右就换了。','云送的礼物，别用头接。','它头顶比较软。下降时踩。','最后一次跳，试试早点起跳。','既然前面走不了，不如回头。','先把板子吓跑，再踩它停下来的位置。','门来了先躲；门走了再等。','空白也能站。最后一格可不这么想。','跳着前探，回撤，再前探。','顶出来不代表归你。别踩。','屋顶的刺也想下来散步。','左右躲，找空隙；不是所有礼物都要收。','它学动作，可没学会看地形。','云长刺的时候，先换一层。','答案就在说话的人这里。','告示牌挡着的，可能正是出口。','门上方有位子，先让大王过去。','电梯到顶是刺，提前下车。','拉杆清掉顶刺，从屋顶绕到门右边。','让它跟你跳到刺上，再借它的背。','上面写得很清楚：陷阱。','场内那个是假提示。真的我在这里。','坑能下，不一定能上。','先向左看看。右边那条路也有纪念品。','云边缘不比地面宽，别贪步子。','这面旗没打算存你的档。','别等大王，跑。','空格或点画面，天花板和地板换着用。','整个世界倒过来了，按屏幕方向走。','这里的暂停在摸鱼。把暂停框搬过来垫脚，暂停时也能走。','一块躲你，一块扎你，一块等你踩碎。','它会忽然掉头，头顶还是老位置。','彩纸没落完，先别庆祝。','跳到旗子后面，别追着跑。','前几块踩过就消失，别回头。最后一块会下沉，早点离开。','先过冲刺云，再过落刺，最后躲一小段弹幕。','这次真结束。先别急着信我。'];
export function fiftyScenes(legacy){return titles.map((name,i)=>{
 const n=i+1;if([2,10,18,22].includes(n)){const old=legacy[n===2?1:n===10?14:n===18?8:10];return {...old,name,number:n,hint:hints[i]}}
 const s={id:'troll-'+n,name,number:n,troll:n,theme:'sky',start:[10,160],exit:B(327,134,18,26),platforms:[F(-32,384)],hidden:[],traps:[],signs:[],intro:['珈珈把卷轴收好了，先看脚下。','这条路看着还挺省心。','先走两步，看看今天谁先动。','我把卷轴抱紧了。'][i%4],hint:hints[i],right:352,bottom:235};
 if([11,12,13,17,19,21,23,31,33,37,38,43,44,48,49,50].includes(n))s.platforms=[F(-32,105),F(286,66)];
 if([11,17,19,21,37,38,44,48,49].includes(n)){s.platforms=[F(-32,105),F(n===37?1210:n===17?820:650,110)];s.right=n===37?1320:n===17?930:760;s.exit.x=s.right-27;}
 if([19,38,44,48,49].includes(n)){
 const paths={
 19:[[92,145,30],[145,128,30],[198,145,28],[248,126,32],[304,137,34],[361,150,28],[412,128,36],[472,143,34]],
 38:[[92,143,42],[155,123,50],[227,143,39],[288,117,55],[365,139,44],[431,122,54],[507,144,45]],
 44:[[92,143,32],[148,126,34],[206,143,33],[263,154,49]],
 48:[[92,144,36],[151,127,41],[215,146,30],[268,120,44],[335,141,36],[394,155,40]],
 49:[[92,143,30],[145,124,38],[206,135,32],[261,122,43],[327,133,33],[383,151,39],[445,128,40],[508,144,37]]};
 s.steps=paths[n];const last=s.steps.at(-1);const land=last[0]+last[2]+(n===19?44:23);s.platforms=[F(-32,105),F(land,95)];s.right=land+95;s.exit.x=s.right-27;
 }
 if(n===11){s.platforms=[F(-32,105),F(286,66)];s.right=352;s.exit.x=327;}
 if([17,37].includes(n)){s.checkpoints=[{id:'middle',box:n===17?B(334,108,24,40):B(388,108,20,40),start:n===17?[340,128]:[389,128]}]}
 if(n===17)s.platforms=[F(-32,105),F(877,53)];
 if(n===1)s.platforms=[F(-32,252),F(270,82)];
 if(n===13){s.platforms=[F(-32,105),B(73,244,213,56),F(286,66)];s.bottom=310;}
 if(n===23){s.platforms=[F(-32,174),B(174,185,22,8),F(218,134)];}
 if(n===23)s.hidden=[{...B(127,124,43,8),id:'fragile-head'}];
 if(n===5||n===8||n===9)s.hidden=[{...B(75,115,18,14),id:'question'}];
 if(n===36){s.platforms=[F(-32,130),B(130,185,64,55),F(194,158)];s.hidden=[{...B(130,150,64,8),id:'prison'}]}
 if(n===7)s.start=[40,160];
 if(n===30||n===40){s.right=980;s.exit.x=945;s.platforms=[F(-32,245),F(250,190),F(480,230),F(750,230)];if(n===30)s.platforms.push(B(887,125,48));}
 if(n===31||n===32)s.bottom=240;
 if(n===30){s.platforms=[F(-32,170),B(168,140,30),F(220,110),B(355,136,32),F(415,130),B(570,141,30),F(625,130),B(780,138,28),F(833,147),B(887,125,48)];s.hidden=[{...B(587,109,16,7),id:'chase-head'}];s.route=[[182,140],[260,160],[370,136],[450,160],[585,141],[670,160],[794,138],[855,160]];}
 if(n===33)s.platforms=[F(-32,150),B(118,160,126,30),F(244,108)];
 if(n===41){s.platforms=[F(-32,384),B(-32,12,384,8)];s.start=[10,160]}
 if(n===42)s.flipped=true;
 if(n===37){s.exit.x=-27;}
 if(n===43)s.platforms=[F(-32,100),F(230,122)];
 return deepen(compose(s));
 })}
export const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const on=(p,b)=>p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;
export function resetTroll(r,s,preserve=false){
 const corpses=preserve&&s.troll===13?r.troll?.corpses||[]:[];
 const boardRound=preserve&&s.troll===44?((r.troll?.boardRound??0)+1)%boardPatterns.length:0;
 const previousHell=s.hell&&preserve?r.troll:null;
 const finaleSign=s.troll===50&&(preserve?r.troll?.drag:null);
 r.troll={corpses,at:{},broken:[],monsters:[],shots:[],open:false,flag:false,door:{...s.exit},drag:null,selected:null,gravity:1,reverse:s.troll===7,oldJump:false,phase:0};
 const t=r.troll,n=s.troll;
 if(s.hell){resetHell(r,previousHell);return;}
 if(n===44){
  t.boardRound=boardRound;
  const patterns=boardPatterns.map((_,k)=>boardPatterns[(k+boardRound)%boardPatterns.length]);
  t.unstableBoards=[...patterns,'crumble','lift','drop','retract'].map(kind=>({kind}));
 }
 if([12,29,43].includes(n))t.drag={...B(n===29?s.exit.x-27:138,n===29?80:35,n===29?48:n===12?125:65,n===29?80:12),id:'sign',text:n===12?'很多时候，道具远在天边近在眼前':n===29?'谢谢游玩！本关尚未完成，敬请期待！':'暂停'};
 if([16,8,26,33,45].includes(n))t.monsters=[{...B(n===33?35:160,148,n===33?45:18,12),vx:23,vy:0,alive:true,copy:n===26||n===33}];
 if(n===8)t.monsters=[160,265,420,570,620].map((x,i)=>({...B(x,148,18,12),vx:i%2?-32:27,vy:0,alive:true}));
 if(n===16)t.monsters=[164,400,455,601].map((x,i)=>({...B(x,148,18,12),vx:i%2?-34:29,vy:0,alive:true,behaviour:i%3===0?'jump':'patrol',lastHop:-3}));
 if(n===50)t.monsters=[220,257,285,470,520,566,705,754,905,951].map((x,i)=>({...B(x,148,18,12),vx:i%3===0?45:i%3===1?-31:23,vy:0,alive:true,behaviour:i%4===0?'jump':i%4===1?'dash':'patrol',lastHop:-3}));
 if(n===50){
  t.drag={...(finaleSign||s.finaleSign)};
  t.monsters[5].floorY=160;
  // The two gap enemies attack at board height instead of falling before arrival.
  Object.assign(t.monsters[7],{flight:true,home:787,flightHeight:78,flightRange:15,flightRise:8});
  Object.assign(t.monsters[9],{flight:true,home:951,flightHeight:78,flightRange:16,flightRise:8});
  t.monsters.push(
   {...B(237,116,15,10),alive:true,flight:true,home:237,flightHeight:116,flightRange:16,flightRise:15},
   {...B(292,151,15,9),alive:true,vx:-35,vy:0,behaviour:'dash',patrolRight:300},
  );
  for(const [i,x] of [1266,1280,1295,1310,1324,1341,1358,1377].entries()){
   const [w,h]=i===4?[34,24]:i%2?[16,11]:[18,12];
   t.monsters.push({...B(x,160-h,w,h),vx:i%2?-48:56,vy:0,alive:true,
    behaviour:'switch',tempo:i,floorY:160,patrolRight:1400-w});
  }
 }
 if(n===11)t.monsters=[{...B(250,148,18,12),vx:18,vy:0,alive:true},{...B(522,148,18,12),vx:-16,vy:0,alive:true},{...B(1030,148,18,12),vx:24,vy:0,alive:true}];
 for(const m of t.monsters){
  if(m.flight)continue;
  const floor=[...s.platforms,...comboSolids(r,s)]
   .filter(b=>m.x<b.x+b.w&&m.x+m.w>b.x&&(m.floorY===undefined||b.y===m.floorY))
   .sort((a,b)=>a.y-b.y)[0];
  if(!floor)continue;
  m.x=Math.max(floor.x,Math.min(floor.x+floor.w-m.w,m.x));
  m.y=floor.y-m.h;
  m.grounded=true;
  m.left=floor.x;
  m.right=floor.x+floor.w-m.w;
 }
 if(n===16)for(const m of t.monsters){const floor=s.platforms.find(b=>m.x>=b.x&&m.x+m.w<=b.x+b.w);m.left=Math.max(floor?.x??m.x-15,m.x-15);m.right=Math.min(floor?floor.x+floor.w-m.w:m.x+15,m.x+15);}
 if(n===50)for(const [i,m] of t.monsters.entries()){
  m.left=Math.max(m.left??m.x-25,m.x-25);
  m.right=Math.min(m.right??m.x+25,m.x+25,m.patrolRight??Infinity);
  if(i===4){m.x=485;m.left=475;m.right=508;}
  if([6,8].includes(i)){m.flight=true;m.home=m.x;}
 }
 if(n===11)for(const [i,m] of t.monsters.entries()){m.left=[248,518,1020][i];m.right=[270,540,1057][i];}
 if(n===30||n===40||n===50)t.king={...B(-90,128,58,32),vx:n===40?66:58};
 if(n===30||n===40){t.king.w=n===30?93:80;t.king.h=32;t.king.y=128;t.king.vx=n===40?68:58;t.king.x=n===30?-170:-145;}
 if(n===50)t.king=null;
 if(n===34)t.falling={...B(n===34?140:-90,n===34?20:100,n===34?90:65,17),text:n===34?'陷阱':'开发者的提示'};
 if(n===43)t.drag=null;
 if(n===26)t.monsters=[{...B(230,148,18,12),vx:0,vy:0,alive:true,copy:true,left:166,right:333,grounded:true}];
 if(n===37)t.monsters=[{...B(-282,148,18,12),vx:25,vy:0,alive:true,left:-294,right:-260,grounded:true}];
 if(n===45)t.monsters=wildSlimes(s);
 if(n===48)t.monsters=[{...B(520,90,18,12),alive:true,flight:true,home:520,vy:0}];
 t.hudActors=[];
 if(n===47)t.flagBox=B(175,140,12,20);
 if(n===50){
  t.finalMushrooms=[];t.finalTaken=[];t.finalEffects={};
  t.swapRide=Boolean(preserve&&r.checkpoint?.id==='final-mid');
  t.lastRide=t.swapRide?'final-ride-b':null;
  for(const lever of s.levers){
   if(!preserve||!r.checkpoint||!lever.before.includes(r.checkpoint.id))continue;
   t.at[lever.id]=0;
   t.reverse=!t.reverse;
  }
 }
 if(n===20||n===50){t.fake=null;t.doorShow={stage:0,age:0,actor:null};t.door.y=-55;}
 if(n===50){
  t.finalDoors=s.doorTraps.map(door=>({...door}));
  t.finalShowers=s.finaleShowers.map(shower=>({...shower,armed:true,nextAt:0}));
 }
}
function once(t,key,time){if(t.at[key]===undefined)t.at[key]=time;return time-t.at[key]}
function pNear(p,x,y,d){return Math.hypot(p.x+p.w/2-x,p.y+p.h/2-y)<d}
const ferryDistance={'final-ride-a':420,'final-ride-b':439};
export function leverBodies(r,s){
 if(s.hell)return hellLevers(r);
 return (s.levers||[]).map(lever=>{
  if(!lever.board)return lever;
  const board=trollSolids(r,s).find(b=>b.id===lever.board);
  return {...lever,x:board.x+lever.x,y:board.y-lever.h,ready:board.x>=lever.activateAt};
 });
}
function shuttle(time,distance,speed=34){
 const travel=distance/speed;
 const phase=time%(2*travel+2);
 return Math.max(0,Math.min(distance,phase*speed,(2*travel+1-phase)*speed));
}
function roofLift(r,s){
 const age=Math.max(0,r.sceneTime-(r.troll.at.roofLift??r.sceneTime));
 const distance=s.roofLift.y-s.upperWalk.y;
 return {...s.roofLift,id:'roof-lift',oneway:true,y:s.roofLift.y-shuttle(age,distance,64)};
}
export function trollSolids(r,s){
 const n=s.troll,t=r.troll,time=r.sceneTime,p=r.player,out=[];
 if(!t)return out;
 out.push(...comboSolids(r,s));
 if(s.hell)out.push(...hellSolids(r));
 if(t.drag&&!t.drag.meta&&((n!==50&&!s.hell)||t.drag.bridge))out.push({...t.drag,oneway:true});
 for(const [i,b] of t.corpses.entries())out.push({...b,id:'corpse-'+i,corpse:true,oneway:true});
 for(const m of t.monsters)if(!m.alive&&n===33)out.push({...m,id:'slime-corpse',y:m.y+m.h-4,h:4,oneway:true});
 if([11,17,19,21,37,38,44,48,49].includes(n)){
  const end=s.right-110;
  for(const [k,base] of stepBodies(s).entries()){
   const {x}=base;let {y,w}=base,xx=x;
   const age=time-(t.at['p'+k]??Infinity);
   if(n===19&&k<stepBodies(s).length-1){const shift=age<0?0:age<.12?age/.12:age<.8?1:age<1.3?1-(age-.8)/.5:0;if(k%3===0)xx-=29*shift;else if(k%3===1)xx+=31*shift;else y-=28*shift;}
   const board=t.unstableBoards?.[k];
   const approach=time-(board?.approach??Infinity),landed=time-(board?.landed??Infinity);
   if(board?.kind==='slide'){
    xx+=16*Math.max(0,Math.min(1,approach/.24,(1.55-approach)/.45));
   }
   if(board?.kind==='sink'){
    y+=10*Math.max(0,Math.min(1,landed/.4,(2.2-landed)/.55));
   }
   if(board?.kind==='crumble'&&landed>=crumbleDelay&&landed<2.05)continue;
   if(board?.kind==='lift'){
    y-=12*Math.max(0,Math.min(1,landed/.6,(2.7-landed)/.6));
   }
   if(board?.kind==='retract'){
    w-=Math.round(22*Math.max(0,Math.min(1,(landed-.26)/.36,(2.15-landed)/.55)));
   }
   if(n===48&&k===stepBodies(s).length-1)y+=Math.min(22,Math.max(0,time-(t.at['land'+k]??Infinity)-.12)*100);
   if(n===21){if(x+48<end){if(x+96>=end)continue;xx=x+27;w=21}else w=27}
   if(t.broken.includes(k))continue;
   out.push({...B(xx,y,w),id:'p'+k,oneway:true,cloud:[38,49].includes(n),crack:board?board.kind==='crumble'&&landed>=0&&landed<crumbleDelay:n===17?k!==5&&t.at['step'+k]!==undefined:age>0});
  }
 }
 if(t.head&&r.revealed.has(t.head.id))out.push(t.head);
 if(n===31)for(let i=0;i<4;i++)out.push({...B(142,165-((time*28+i*43)%195),43,8),id:'lift'+i,oneway:true});
 if(n===32)out.push(roofLift(r,s));
 if(n===23||n===34){const x=32+Math.min(s.right-110,time*31);out.push({...B(x,147,60,8),id:'gauntlet-ride',oneway:true,moving:true});}
 if(n===50){
  const elapsed=Math.max(0,time-(t.at.rideStart??time));
  out.push({...B(556+shuttle(elapsed,ferryDistance['final-ride-a']),127+Math.sin(time*3)*3,55,8),id:'final-ride-a',oneway:true,moving:true});
  out.push({...B(611+shuttle(elapsed,ferryDistance['final-ride-b']),106+Math.sin(time*2.4)*4,54,8),id:'final-ride-b',oneway:true,moving:true});
  out.push({...B(902,132+Math.sin(time*3.2)*19,32,8),id:'final-umbrella',oneway:true,moving:true});
  if(t.at.vanishFinal===undefined)out.push({...B(1030,133,35,8),id:'final-vanish',oneway:true,crack:t.at.touchVanish!==undefined});
  const shift=time-(t.at.shiftFinal??Infinity);
  out.push({...B(960+30*Math.max(0,Math.min(1,shift/.21,(1.1-shift)/.35)),106,25,8),id:'final-shift',oneway:true,moving:true});
  out.push({...B(320,80,55,60),id:'early-big-wall'});
  if(t.leftFinale)out.push(s.leftGate);
 }

 if(n===23&&r.revealed.has('fragile-head')&&!t.broken.includes('head'))out.push(s.hidden[0]);
 if(n===5&&t.cage){const c=t.cage;out.push({...B(c.x-5,c.y-5,c.w+10,5),id:'cage-top'},{...B(c.x-5,c.y+c.h,c.w+10,5),id:'cage-floor'},{...B(c.x-5,c.y,5,c.h),id:'cage-left'},{...B(c.x+c.w,c.y,5,c.h),id:'cage-right'});}
 if((n===8)&&!t.open)out.push({...B(709,98,28,40),id:'low-tunnel'});
 if(n===26)out.push({...B(130,120,35),id:'copy-low'},{...B(210,97,28),id:'copy-high'});
 if(n===33)out.push({...B(98,125,28),id:'slime-step'});
 if(n===34&&t.at.fall!==undefined&&t.falling.y>=143)out.push({...t.falling,id:'fallen-sign',oneway:true});

 if(n===36&&r.revealed.has('prison'))out.push(s.hidden[0]);
 if(n===41){}
 if(n===46&&t.at.confetti!==undefined&&time-t.at.confetti>3)t.open=true;
 return out;
}
export function trollHazards(r,s){
 const n=s.troll,t=r.troll,time=r.sceneTime,out=[];
 if(!t)return out;
 if(s.hell)out.push(...hellHazards(r));
 out.push(...comboHazards(r,s),...(s.spikes||[]).map(b=>({...b,type:'spike'})));
 const spike=(x,y,w,h=10)=>out.push({...B(x,y,w,h),type:'spike'});
 if(n===7){spike(15,150,14);if(t.at.restored!==undefined&&time-t.at.restored>.05)spike(449,150,12);}
 if(n===3)for(const b of bushBodies(s,r)){const age=time-(t.at['b'+b.x]??Infinity);if(age>.16&&age<.75)spike(b.x,b.y-14,b.w,14)}
 if(n===6){const a=time-(t.at.pop??Infinity);if(a>=0&&a<1.1)out.push({...B(128,190-Math.sin(Math.min(1,a/.5)*Math.PI/2)*70,18,55),type:'pop'})}
 if(n===24||n===40||n===49)for(let k=0;k<(n===49?2:4);k++){const a=time-(t.at['roof'+k]??Infinity);if(a>=0&&a<1.3)out.push({...B(n===49?330+k*115:100+k*60,25+Math.min(150,a*a*250),13,17),type:'spike'})}
 if(s.upperSpikes&&!t.flag)out.push({...s.upperSpikes,type:'spike'});
 if(n===33)spike(124,156,120,10);
 if(n===41){for(let k=0;k<5;k++)spike(75+k*50,k%2?20:148,18,12);for(let k=0;k<6;k++)spike(365+k*101,k%2?20:148,20,12)}
 if(n===23||n===34){
  for(const barrier of s.rideSpikes)out.push({...barrier,type:'spike'});
  if(n===34&&t.at.gauntletRush!==undefined){
   const age=time-t.at.gauntletRush;
   if(age<1.35)out.push({...B(456-age*153,133,22,14),type:'slime'});
  }
  if(n===34&&t.at.press!==undefined){
   const age=time-t.at.press;
   if(age>=.49&&age<1.34)spike(600,119,12,27);
  }
 }
 if(n===50){
  out.push({...B(990,114,34,18),type:'spike',id:'wrong-ferry-spikes'});
  const brick=s.hidden.find(b=>b.id===t.trappedBrick);
  if(brick)out.push({...B(brick.x,brick.y-10,brick.w,10),type:'spike',id:'brick-spikes'});
  if(t.umbrellaStrike)out.push({...t.umbrellaStrike,type:'umbrella'});
  for(const d of t.finalDoors)if(d.active&&d.danger)out.push({...d,type:'door',smile:true});
 }
 if(n===39&&t.at.fakeFlag!==undefined&&time-t.at.fakeFlag>.1)spike(154,150,18,10);
 if(n===37)spike(-446,150,12,10);
 for(const a of t.hudActors||[])if(a.age<1.8)out.push({...a,type:'ui'});
 if(n===44){
  for(const [k,board] of t.unstableBoards.entries()){
   const [x,y,w]=s.steps[k];
   const landed=time-(board.landed??Infinity),approach=time-(board.approach??Infinity);
   if(board.kind==='spike'&&landed>=0&&landed<1.35){
    out.push({...B(x+6,y-10,w-6,10),type:'spike',warning:landed<.55});
   }
   if(board.kind==='drop'){
    if(approach>=0&&approach<1.12){
     const warning=approach<.48;
     out.push({...B(x+Math.floor(w/2)-5,warning?y-10:y-62+(approach-.48)*192,13,10),type:'spike',warning,down:true});
    }
    if(landed>=.13&&landed<1.1){
     const warning=landed<.46;
     out.push({...B(board.dropTarget,warning?y-10:y-45+(landed-.46)*205,17,10),type:'spike',warning,down:true,id:'board-followup'});
    }
   }
  }
  if(t.headSpike)spike(t.headSpike.x,t.headSpike.y-10,t.headSpike.w);
 }
 for(const b of t.shots)out.push({...b,type:b.kind||'poop'});
 for(const m of t.monsters)if(m.alive)out.push({...m,type:'slime',ref:m});
 if(t.king)out.push({...t.king,type:'king'});
 if(t.fake&&t.at.charge!==undefined)out.push({...t.fake,type:'door'});
 if(t.doorShow?.actor?.danger)out.push({...t.doorShow.actor,type:'door',smile:true,id:'exit-fake-door'});
 if(t.falling&&t.at.fall!==undefined&&(n===34?t.falling.y<143:t.falling.x<170))out.push({...t.falling,type:'sign'});
 if(t.cloud)out.push({...t.cloud,type:'cloud'});
 if(n===27)for(const c of t.ambushClouds||[])if(c.phase==='chase')out.push({...c,type:'cloud'});
 return out;
}
export function trollEvent(r,s,e){
 if(s.hell){hellEvent(r,e,cameraFor(s,r));return;}
 const t=r.troll,n=s.troll;if(!t||r.phase!=='playing')return;
 if(n===35&&Object.hasOwn(uiActions,e.type)){const i=Number(e.type.split('-').at(-1)),a=t.hudActors.find(a=>a.source===i);if(a&&Number.isFinite(e.x)&&Number.isFinite(e.y)){if(e.type.startsWith('ui-origin'))a.origin={x:e.x,y:e.y};else if(e.x>0&&e.x<=384&&e.y>0&&e.y<=100){a.w=e.x;a.h=e.y;a.measured=true;}}return}
 if(e.type==='lec'&&n===28){t.open=true;return}
 if(e.type==='answer'&&n===28){if(r.noviceStep!==2)r.trollDeath='四个选项都很帅，可惜开发者不同意。';return}
 if(e.type==='clear'){t.corpses=[];return}
 if(e.type==='click'){
  if(n===41){t.gravity*=-1;r.player.vy=0;return}
  if(t.doorShow?.stage===4&&t.door.y===s.exit.y&&t.slamAt===undefined&&hit(B(e.x,e.y,1,1),t.door)){t.open=true;t.openAt??=r.sceneTime;return}
  if(n===31&&pNear(r.player,78,148,36)&&hit(B(e.x,e.y,1,1),B(69,135,20,25))){t.flag=true;r.message='拉杆拨下了。';return}
  if(n===4&&hit(B(e.x,e.y,1,1),t.door)){t.open=true;t.openAt??=r.sceneTime;return}
  if(n===32&&pNear(r.player,78,148,36)&&hit(B(e.x,e.y,1,1),B(69,135,20,25))){t.flag=true;r.message='拉杆拨下了。站上升降板。';return}
  if(n===43&&hit(B(e.x,e.y,1,1),B(135,45,60,14))){if(t.drag?.pausePanel){t.selected='sign';return}t.drag={...B(120,55,100,30),id:'sign',text:'游戏暂停',pausePanel:true};t.selected='sign';return}
  if(t.drag&&!t.drag.bridge&&hit(B(e.x,e.y,1,1),t.drag)&&(n!==50||signWithinView(t.drag,cameraFor(s,r)))){t.selected='sign';return}
 }
 if(n===50&&e.type==='place'&&t.selected){
  t.selected=null;
  const view=cameraFor(s,r),next=finaleSignPlacement(r,s,e.x,e.y);
  if(!next||!signWithinView(t.drag,view)){
   r.message='把牌子放在画面内，再向前走一段。';
   return;
  }
  t.drag=next;
  r.message=next.bridge?'牌子卡稳了。':'牌子留在这里了，倒下后也不会搬回去。';
  return;
 }
 if(e.type==='place'&&t.drag&&t.selected){const b={...t.drag,x:Math.max(-25,Math.min(s.right-t.drag.w,e.x-t.drag.w/2)),y:Math.max(-25,Math.min(200,e.y))};if(!hit(r.player,b)&&![...s.platforms,...trollSolids(r,s).filter(a=>a.id!=='sign'),...s.hidden.filter(a=>r.revealed.has(a.id))].some(a=>hit(a,b))){Object.assign(t.drag,b,{meta:false});t.selected=null;r.message='牌子放好了。';}else r.message='这里放不下。再拖一次，或点击一块空位放置。';}
}
function signWithinView(sign,view){
 return hit(sign,B(view.x,view.y,view.width,view.height));
}
export function finaleSignPlacement(r,s,centerX,y){
 const sign=r.troll.drag,view=cameraFor(s,r);
 if(!sign||sign.bridge||!Number.isFinite(centerX)||!Number.isFinite(y))return null;
 const position={...sign,x:centerX-sign.w/2,y};
 const {left,right,top}=s.finalePit;
 if(position.x<Math.max(view.x,0)-.02||position.x+sign.w>Math.min(view.x+view.width,s.right)+.02
    ||y<view.y-.02||y+sign.h>view.y+view.height+.02)return null;
 if(r.player.x>=left-76&&Math.abs(centerX-(left+right)/2)<=13&&Math.abs(y-top)<=17){
  return {...position,x:(left+right-sign.w)/2,y:top,bridge:true};
 }
 return position;
}
export function canReturnForFinaleSign(r,s){
 return s.troll===50&&r.phase==='playing'&&r.checkpoint&&!r.troll.drag.bridge
  &&r.troll.drag.x+r.troll.drag.w<cameraFor(s,r).x;
}
export function trollBefore(r,s,input,dt){
 if(s.hell)return hellControl(r,input);
 const t=r.troll,n=s.troll,p=r.player,time=r.sceneTime;
 if(n===7&&t.reverse&&p.x>=(s.restoreAt||470)){t.reverse=false;once(t,'restored',time);r.message='好消息：左右恢复正常了。就在现在。';}
 if(n===14||n===50)for(const lever of leverBodies(r,s))if(lever.ready!==false&&hit(p,lever)&&t.at[lever.id]===undefined){
  once(t,lever.id,time);t.reverse=!t.reverse;r.message=horizontalReversed(r,s)?'拉杆拨动了。画面上的左右方向对调。':'拉杆拨动了。按画面方向走。';
 }
 if(n===32&&!t.flag&&p.grounded&&hit(p,B(72,135,14,25))){t.flag=true;r.message='拉杆拨下了。站上升降板。';}
 if(n===31&&p.grounded&&hit(p,B(72,135,14,25)))t.flag=true;
 if(n===41&&input.jump){t.gravity*=-1;p.vy=0;}
 if(t.slamAt!==undefined)return {direction:-1,jump:false,gravity:1,speed:150};
 return {direction:n===41?1:input.direction*(horizontalReversed(r,s)?-1:1)*(isWorldFlipped(s,r)?-1:1),jump:n===41?false:input.jump,gravity:n===41?t.gravity:1,speed:t.size==='small'&&n!==50?2:86,jumpScale:n===50&&t.size==='small'?0.78:1};
}
function horizontalReversed(r,s){
 const t=r.troll;
 return t.reverse!==Boolean(s.troll===50&&r.sceneTime<(t.finalEffects.reverse??0));
}
export function trollTick(r,s,input,dt,old){
 const t=r.troll,n=s.troll,p=r.player,time=r.sceneTime;
 const near=(x,d=30)=>Math.abs(p.x-x)<d;
 if(r.hellTraining){tickCombat(r,input,dt,old);return;}
 if(s.hell)tickHell(r,dt,old,leverBodies(r,s));
 comboTick(r,s,old);
 if(n===3)for(const b of bushBodies(s))if(near(b.x,30))once(t,'b'+b.x,time);
 if(n===6&&p.x>92)once(t,'pop',time);
 if(n===39&&hit(p,B(156,143,10,17)))once(t,'fakeFlag',time);
 if(n===36&&(r.revealed.has('prison')||r.revealed.has('prison-second')))r.message='看起来跳得出去？顶上已经封住了。按 R 再试。';
 if(n===35)tickHudAttacks(r,s);
 if(n===42&&p.x>s.exit.x-85&&!t.unflipped){t.unflipped=true;r.message='屏幕突然翻了回来！';}
 if(n===34&&p.x>321)once(t,'gauntletRush',time);
 if(n===34&&p.x>570)once(t,'press',time);
 if(n===50){
  tickFinale(r,s,dt);
  if(r.trollDeath)return;
 }
 if(n===37&&p.x<-40)t.secret=true;
 if([5,8,9].includes(n)&&r.revealed.has('question')){
  const age=once(t,'question',time);
  if(n===5&&!t.cage){t.cage={x:p.x-6,y:p.y-13,w:p.w+12,h:p.h+17};r.message='谢谢光临，包间已经锁好了。R 可以重新排队。';}
  if(n!==5&&!t.mushroomTaken){t.mushroom={...B(95+Math.min(40,age*15),95+Math.min(53,age*45),12,12)};if(hit(p,t.mushroom)){t.mushroomTaken=true;t.size=n===8?'big':'small';const feet=p.y+p.h;p.w=n===8?25:5;p.h=n===8?35:7;p.y=feet-p.h;}}
 }
 if(n===5&&t.cage){const c=t.cage;p.x=Math.max(c.x+3,Math.min(c.x+c.w-p.w-3,p.x));p.y=Math.max(c.y+11,Math.min(c.y+c.h-p.h,p.y));}
 if(n===8&&t.size==='big'&&p.grounded)t.safeGiant={x:p.x,y:p.y};
 if(n===8&&r.noviceStep!==2&&t.size==='big'&&p.y>s.bottom-10&&t.safeGiant){Object.assign(p,t.safeGiant,{vy:0});r.message='无敌归无敌，坑还是得跳。';}
 if(n===4&&r.noviceStep!==2&&!t.open&&t.slamAt===undefined&&hit(p,B(t.door.x-2,t.door.y,22,26))){t.slamAt=time;p.vy=-145;r.message='门开了，你先飞一会儿。'}
 if(t.slamAt!==undefined&&time-t.slamAt>.24)r.trollDeath='门打开了，你也飞走了。';
 if([11,17,19,21,37,38,44,48,49].includes(n))for(const b of trollSolids(r,s))if(b.id?.startsWith('p')){
  const k=Number(b.id.slice(1));if(Math.abs(p.x-b.x)<38)once(t,b.id,time);
  if(n===21&&on(p,b)&&b.w===27&&b.x+48<s.right-110)t.broken.push(k);
  if(n===48&&on(p,b))once(t,'land'+k,time);
  if(n===48&&k%4===2&&on(p,b)&&time-(t.at['land'+k]??time)>.26)t.broken.push(k);
  if(n===17&&k!==5&&on(p,b)){if(once(t,'step'+k,time)>.34)t.broken.push(k);}
  if(n===48&&k<stepBodies(s).length-1&&t.at['land'+k]!==undefined&&!on(p,b)&&time-t.at['land'+k]>.18)t.broken.push(k);
  const board=t.unstableBoards?.[k];
  if(board&&board.landed===undefined&&p.grounded&&on(p,b)){
   board.landed=time;
   if(board.kind==='drop')board.dropTarget=Math.max(b.x,Math.min(b.x+b.w-17,p.x-2));
  }
 }
 if(n===44){
  for(const [k,board] of t.unstableBoards.entries()){
   const [x,,width]=s.steps[k];
   const lead=board.kind==='drop'?29:12;
   if(p.x+p.w>=x-lead&&p.x<x+width)board.approach??=time;
  }
  const brick=s.hidden.find(b=>b.id==='board-head');
  if(r.revealed.has(brick.id)&&on(p,brick))t.headSpike=brick;
 }
 if(n===21)for(let x=92,k=0;x+48<s.right-110;x+=48,k++){const y=146-(k%3)*9;if(p.x<x+27&&p.x+p.w>x&&old.y+old.h<=y+1&&p.y+p.h>=y)once(t,'fakefall'+k,time);}
 if([17,19].includes(n)&&!t.head){const last=stepBodies(s).at(-1);t.head={...B(n===19?500:last.x+13,last.y-34,18,7),id:'last-head'};}
 if(n===23&&r.revealed.has('fragile-head')&&on(p,s.hidden[0])){const age=once(t,'fragileStep',time);if(age>.045){t.broken.push('head');r.message='这块砖顶得出来，站不住。';}}
 if(n===24||n===40||n===49)for(let k=0;k<(n===49?2:4);k++)if(p.x>(n===49?300+k*115:64+k*60))once(t,'roof'+k,time);
 if(n===15)for(const shower of s.showers){
  if(t.at[shower.id]===undefined&&Math.abs(p.x+p.w/2-shower.x)<52)once(t,shower.id,time);
  if(t.at[shower.id]===undefined)continue;
  const age=time-t.at[shower.id];
  for(const [i,drop] of shower.drops.entries())if(age>=drop.delay&&t.at[shower.id+'-'+i]===undefined){
   once(t,shower.id+'-'+i,time);
   t.shots.push({...B(shower.x+drop.offset,27,13,14),vx:drop.vx,vy:drop.speed});
  }
 }
 if(n===25||n===38||n===49||n===41||n===46&&t.at.confetti!==undefined){if(p.x>(n===49?430:65)){const a=once(t,'rain',time);if(a<([38,49].includes(n)?12:4)&&Math.floor(a*6)>Math.floor((a-dt)*6)){const k=Math.floor(a*6);t.shots.push({...B((n===46?s.exit.x-45:([38,49].includes(n)?Math.max(30,p.x-70):30))+(k*71)%(n===46?85:180),n===46?cameraFor(s,r).y+5:20,8,9),vx:(k%3-1)*15,vy:n===46?155+k%4*16:55+k%4*9,kind:n===46?'confetti':'poop'})}}}
 for(const b of t.shots){b.x+=b.vx*dt;b.y+=b.vy*dt}t.shots=t.shots.filter(b=>b.y<230);
 if(n===27)tickAmbushCloud(r,s,dt);
 if(n===49&&p.x>85){const a=once(t,'cloud',time);t.cloud=a>3?null:{...B(305-a*105,60+Math.sin(a*4)*18,43,18)};}
 // Resolve every overlap against the same descending step before applying the bounce.
 const descending=p.vy>=0;
 let stomped=false;
 const tryStomp=monster=>{
  if(s.hell||!descending||!hit(p,monster)||old.y+old.h>monster.y+3)return;
  monster.alive=false;
  stomped=true;
 };
 for(const m of t.monsters)if(m.alive){
  if(s.hell){
   if(m.pogo||r.hellTraining)continue;
   m.old={x:m.x,y:m.y,w:m.w,h:m.h};
  }
  if(m.flight){
   m.x=m.home+Math.sin(time*2.6)*(m.flightRange??36);
   m.y=(m.flightHeight??80)+Math.sin(time*3.1)*(m.flightRise??22);
   if(n===50&&t.size==='big'&&hit(p,m)){m.alive=false;m.knock=1;}
   else tryStomp(m);
   continue;
  }
  if(m.behaviour==='switch'&&time>=(m.nextChange??m.tempo*.14)){
   const beats=[.38,.87,.54,1.13,.67];
   const speeds=[52,96,62,81,109];
   const turn=m.turn??0;
   const beat=(m.tempo+turn*2)%beats.length;
   m.nextChange=time+beats[beat];
   m.turn=turn+1;
   m.vx=((turn+m.tempo)%3===1?-1:1)*speeds[beat];
   if(m.w<30&&m.grounded&&near(m.x,78)&&beat!==1)m.vy=-120-(beat%3)*16;
  }
  if(([16,45,50].includes(n)||s.hell)&&m.behaviour==='jump'&&m.grounded&&near(m.x,80)&&time-(m.lastHop??-2)>.95){m.vy=m.power||-235;m.lastHop=time;}
  if(([45,50].includes(n)||s.hell)&&m.behaviour==='dash'&&near(m.x,75)&&!m.dashed){m.vx=Math.sign(p.x-m.x)*132;m.dashed=true;}
  if(t.size==='big'&&hit(p,m)){m.alive=false;m.knock=1;continue}
  if(n===45&&Math.abs(p.x-m.x)<55&&!m.changed){m.vx*=-2;m.changed=true}
  m.x+=(m.copy?r.direction*86:m.vx)*dt;
  if(m.copy&&n===26)m.x=Math.max(m.left,Math.min(m.right,m.x));
  if(!m.copy&&(m.x<m.left||m.x>m.right)){m.x=Math.max(m.left,Math.min(m.right,m.x));m.vx*=-1;}
  if(m.copy&&input.jump&&old.grounded&&m.grounded)m.vy=-225;
  const priorY=m.y;m.vy+=630*dt;m.y+=m.vy*dt;m.grounded=false;
  const support=[...s.platforms,...comboSolids(r,s)].filter(b=>m.x<b.x+b.w&&m.x+m.w>b.x&&priorY+m.h<=b.y+.05&&m.y+m.h>=b.y).sort((a,b)=>a.y-b.y)[0];
  if(support&&m.vy>=0){m.y=support.y-m.h;m.vy=0;m.grounded=true;if(n===33&&m.x>124&&m.x<244){m.alive=false;m.w=58;continue}}
  if(m.y>s.bottom){m.alive=false;m.fell=true;continue}
  tryStomp(m);
 }
 if(stomped){p.vy=-160;r.event='stomp';}
 if(n===30&&p.grounded&&p.y+p.h<=125.1&&p.x>887)t.shelter=true;
 if(t.king&&!s.hell){
  let chaseSpeed=t.king.vx;
  if(n===30&&t.king.x>188)chaseSpeed=102;
  if(n===40&&t.king.x>330){
   chaseSpeed+=Math.max(0,Math.sin(time*2.5))*28;
   if(t.king.x>430)chaseSpeed+=19;
  }
  t.king.x+=chaseSpeed*dt;
  if(n===30&&p.x>t.door.x-15&&p.y>120){p.x=old.x;r.message='珈珈正在找钥匙……后面好像很近了。';}
 }
 if(t.fake){if(p.x>t.fake.x-65){const a=once(t,'charge',time);t.fake.x-=210*dt;if(a>1.5)t.open=true}}
 if(t.doorShow)tickDoorShow(r,s,dt);
 if(n===32)tickRoofExit(r,s,dt,old);
 if(n===34){if(p.x+p.w>t.falling.x-18&&p.x<t.falling.x+t.falling.w+18)once(t,'fall',time);if(t.at.fall!==undefined)t.falling.y=Math.min(143,t.falling.y+650*dt);}
 if(n===37){t.progress=Math.min(100,Math.floor(Math.max(0,p.x-70)/((s.decoyFinishX||s.right-110)-70)*100));if(p.grounded&&p.x+p.w>=s.decoyFinishX-10&&Math.abs(p.y+p.h-160)<.1)t.progress=100;if(t.progress===100)t.achievement=true}
 if(n===46&&p.x>s.exit.x-60)once(t,'confetti',time);
 if(n===47&&r.checkpoint?.id!=='wheel'){
  const flag=t.flagBox;
  if(p.x<flag.x&&flag.x-p.x<35)flag.x=Math.min(195,flag.x+108*dt);
  if(p.grounded&&r.direction<0&&p.x>flag.x&&hit(p,flag)){
   r.checkpoint={id:'wheel',start:[197,160],flags:[]};
   r.message='检查点抓住了。倒下后可以从这里回来。';
  }
 }

 if(s.hell)tickCombat(r,input,dt,old);
 if(r.noviceStep===2||s.hell&&(r.trollDeath||t.combat.heart||hellDashActive(r)))return;
 for(const h of trollHazards(r,s))if(!h.warning&&hit(p,h)){
  if(s.hell&&(h.owner||h.type==='slime'))continue;
  if(t.size==='big'&&(n!==50||h.type==='slime'||h.type==='spike'))continue;
  if(n===50||s.hell)r.lastThreat=h.id||h.type;
  r.trollDeath=h.type==='bolt'?'被弹幕击中了。':h.type==='poop'?'被云掉下来的大便砸中了。':h.type==='flag'?'存档失败，倒下成功。':h.type==='ui'?`被「${h.label}」撞到了。`:n===30&&h.type==='king'?'被史莱姆大王追上了。':n===50||s.hell?({spike:'撞上了尖刺。',door:'被假门撞倒了。',slime:'撞到了史莱姆。',umbrella:'被升上来的雨伞顶到了。',cloud:'被俯冲的云撞倒了。'}[h.type]||'这回看清是谁干的了。'):'这回看清是谁干的了。';
  break;
 }
}
function tickRoofExit(r,s,dt,old){
 const t=r.troll,p=r.player,door=t.door,time=r.sceneTime;
 if(t.flag&&p.grounded&&on(p,roofLift(r,s)))once(t,'roofLift',time);
 if(t.doorRouted)return;
 if(t.flag&&p.grounded&&on(p,s.upperWalk)){
  t.doorRouted=true;
  Object.assign(door,s.exit);
  delete t.at.doorFell;
  r.message='从上面绕过去了。到右边跳下，再往左进门。';
  return;
 }
 if(t.at.doorFell!==undefined){
  door.y=Math.min(s.bottom+40,door.y+200*dt);
  return;
 }
 if(p.y+p.h<110||p.x>=door.x||door.x-p.x-p.w>58||p.x<=old.x)return;
 const edge=s.right-door.w/2;
 door.x=Math.min(edge,door.x+(p.x-old.x)*1.1);
 if(door.x>=edge){
  once(t,'doorFell',time);
  r.message='门滑下去了。可以沿落脚台回去，坐升降板绕上面。';
 }
}
export function trollExit(r,s){
 if(s.hell)return hellExit(r);
 const n=s.troll,t=r.troll;
 if([4,20,28,46,50].includes(n)&&!t.open)return false;
 if((n===4||t.doorShow)&&r.sceneTime-(t.openAt??Infinity)<.4)return false;
 if(n===31&&!t.flag)return false;
 if(n===50&&!t.secretExit&&r.noviceStep!==2&&!t.swapRide&&r.checkpoint?.id!=='final-mid')return false;
 if(n===30&&(!t.shelter||t.king.x<t.door.x+20))return false;
 if(n===29&&hit(t.drag,t.door))return false;
 if(n===32&&(!t.doorRouted||r.player.x<t.door.x))return false;
 return hit(r.player,t.door);
}
export function trollHint(s){return s.hint||s.intro}

export function bushBodies(s,r){const surfaces=[...s.platforms,...(r?comboSolids(r,s):(s.combo||[]).filter(t=>['collapse','slide'].includes(t.kind)).map(t=>t.box))];return [98,170,233].flatMap(x=>{const b=surfaces.find(b=>x>=b.x&&x<b.x+b.w);return b?[{x,y:b.y,w:Math.min(18,b.x+b.w-x),h:7}]:[]})}
export function visibleHidden(s,r,b){return r?.revealed.has(b.id)&&!(s.troll===23&&b.id==='fragile-head'&&r.troll?.broken.includes('head'))}

export function stepBodies(s){if(s.steps)return s.steps.map(([x,y,w])=>B(x,y,w));const out=[];for(let x=92,k=0;x<s.right-110;x+=s.troll===37?37:48,k++)out.push(B(x,146-(k%3)*9,s.troll===37?15:27));return out;}
function deepen(s){
 const n=s.troll;if(!n)return s;
 if(n===11){
  s.right=1127;s.exit=B(1100,134,18,26);s.steps=[];s.darkAfter=2;s.lightRadius=34;
  s.platforms=[F(-32,110),B(100,142,34),B(156,124,34),F(218,90),F(466,100),B(595,139,32),F(718,100),B(906,120,32),F(972,155)];
  s.combo=[{kind:'slide',box:B(340,140,34),dx:-26,dy:0,trigger:306,delay:0},{kind:'collapse',box:B(404,123,32),delay:.34},{kind:'slide',box:B(655,120,34),dx:26,dy:0,trigger:622,delay:0},{kind:'collapse',box:B(847,139,32),delay:.3},{kind:'roof',box:B(765,70,12,15),trigger:735,delay:.18}];
  s.spikes=[B(287,150,10,10),B(550,150,10,10),B(800,150,10,10),B(1080,150,10,10)];
  s.hidden=[{...B(178,90,14,7),id:'dark-head-1'},{...B(615,105,14,7),id:'dark-head-2'},{...B(927,86,14,7),id:'dark-head-3'}];
  s.checkpoints=[{id:'dark-rest',box:B(473,134,22,26),start:[478,160]}];
  s.route=[[117,142],[166,124],[232,160],[273,160],[350,140],[420,123],[481,160],[532,160],[610,139],[671,120],[734,160],[783,160],[861,139],[918,120],[990,160],[1062,160]];
  s.intro='灯快熄了。卷轴还留着一点光，慢慢看清脚边。';s.hint='光会跟着珈珈走。探近板子先留退路，裂纹板别停，落下的史莱姆可以踩。中间旗子能存档。';
 }
 if(n===26){s.platforms=[F(-32,120),B(112,140,28),F(166,185),B(380,132,40),F(450,160)];s.right=610;s.exit=B(583,134,18,26);s.combo=[];s.route=[[126,140],[185,160],[310,160],[400,132],[480,160]];s.hint='大道至简：试一试直接冲向存档点呢？';}
 if(n===37){
  s.steps=Array.from({length:100},(_,k)=>[92+k*37,146-k%3*9,15]);s.right=3900;s.decoyFinishX=3800;s.platforms=[F(3790,110)];
  s.offscreenLeft=-710;s.exit=B(-674,134,18,26);s.platforms=s.platforms.filter(b=>b.x!==-32);s.platforms.push(F(-112,185),B(-158,143,28),B(-212,121,30),F(-294,52),B(-344,138,28),B(-397,117,29),F(-480,56),B(-532,140,28),B(-585,120,28),F(-690,78));
  for(const k of [10,28,46,67,85]){const b=s.steps[k];s.hidden.push({...B(b[0]+b[2]+3,b[1]-34,14,7),id:'decoy-head-'+k});}
  s.secretRoute=[[-141,143],[-197,121],[-270,160],[-330,138],[-382,117],[-467,160],[-518,140],[-571,120],[-640,160]];
  s.hidden.push({...B(-153,109,16,7),id:'secret-head-1'},{...B(-337,104,14,7),id:'secret-head-2'},{...B(-354,88,14,7),id:'secret-head-stack'},{...B(-574,86,16,7),id:'secret-head-final'});
  s.checkpoints.push({id:'secret-rest',box:B(-477,134,25,26),start:[-470,160]});s.hint='左边不是终点，是入口。里面的砖还会一层接一层。';
 }
 if(n===40){
  s.platforms=[F(-32,185),B(180,142,32),F(236,100),B(362,122,32),B(417,145,30),F(472,155),B(654,134,32),F(765,215)];
  s.combo=[{kind:'collapse',box:B(708,114,32),delay:.28}];
  s.spikes=[B(284,150,14,10),B(532,150,12,10),B(585,150,12,10),B(812,150,12,10),B(867,150,14,10),B(920,150,12,10)];
  s.hidden.push({...B(375,88,16,7),id:'king-head'});
  s.route=[[196,142],[265,160],[378,122],[432,145],[515,160],[562,160],[617,160],[670,134],[724,114],[792,160],[845,160],[900,160]];
  s.hint='前面用高台躲开落刺。后面裂板不能久站，过了记得连跳避开接连三排地刺。';
 }
 if(n===45){s.checkpoints=[{id:'wild-rest',box:B(574,134,28,26),start:[586,160]}];s.platforms=[F(-32,185),B(180,139,36),F(240,140),B(405,124,40),F(470,140),B(635,138,35),F(697,180)];s.right=877;s.exit=B(850,134,18,26);s.combo=[];s.route=[[198,139],[270,160],[425,124],[500,160],[652,138],[740,160]];}
 if(n===48){s.steps=[[92,144,28],[142,126,28],[192,145,24],[240,118,30],[292,139,26],[342,155,30],[396,133,26],[448,113,30],[500,140,24],[550,121,28],[602,145,24],[650,128,32],[706,145,30]];s.platforms=[F(-32,105),F(774,95)];s.right=869;s.exit=B(842,134,18,26);s.combo=[];s.hidden.push({...B(720,111,16,7),id:'vanish-head'});}
 if(n===30){
 s.hidden=[{...B(330,126,14,7),id:'chase-head'},{...B(545,126,14,7),id:'chase-head-2'}];
 s.platforms=s.platforms.filter(b=>![355,570,780].includes(b.x));s.combo=[{kind:'slide',box:B(355,136,32),dx:26,dy:0,trigger:325,delay:0},{kind:'slide',box:B(570,141,30),dx:26,dy:0,trigger:537,delay:0},{kind:'collapse',box:B(780,138,28),trigger:780,delay:.25}];
 s.spikes=[B(294,150,10,10),B(496,150,10,10),B(668,150,12,10),B(720,150,12,10),B(864,150,12,10)];
 s.route=[[182,140],[254,160],[367,136],[451,160],[583,141],[650,160],[701,160],[794,138],[845,160]];
 s.hint='大王后半段会加速。过第一排刺就准备接下一跳，裂板上别停。门前跳上高台，等大王从脚下过去。';
 }
 if(n===36){s.platforms=[F(-32,150),B(118,188,104,52),F(222,130)];s.hidden=[{...B(118,153,104,8),id:'prison'}];s.combo=[{kind:'slide',box:B(153,127,26,8),dx:26,dy:0,trigger:100,delay:0}];s.platforms[2]=F(222,78);s.platforms.push(F(440,140));s.combo.push({kind:'slide',box:B(326,140,32),dx:26,dy:0,trigger:334,delay:0},{kind:'collapse',box:B(380,121,32),delay:.24},{kind:'roof',box:B(490,65,12,15),trigger:462,delay:.15});s.hidden.push({...B(342,105,14,7),id:'prison-escape-head'});s.spikes=[B(270,150,10,10),B(514,150,12,10)];s.right=580;s.exit=B(553,134,18,26);s.checkpoints=[];delete s.identity;s.route=[[165,127],[245,160],[342,140],[396,121],[465,160],[545,160]];}
 if(n===47){s.platforms=s.platforms.flatMap(b=>b.x===375?[B(375,145,25),B(428,145,26)]:b.x===542?[]:[b]);s.combo.push({kind:'collapse',box:B(400,145,28),delay:.22},{kind:'slide',box:B(542,139,27),dx:26,dy:0,trigger:520,delay:0},{kind:'roof',box:B(654,60,12,15),trigger:594,delay:.14});s.spikes=[B(626,150,12,10)];s.route=[[119,141],[186,160],[296,160],[387,145],[414,145],[440,145],[483,160],[555,139],[606,160]];}
 if(n===14){
  s.spikes=[B(113,150,8,10),B(289,150,11,10),B(342,150,10,10),B(407,150,11,10)];
  s.levers=[[99,160],[208,121],[276,160],[391,140]].map(([x,feet],i)=>({...B(x,feet-19,10,19),id:'lever-'+i}));
  s.combo.push({kind:'roof',box:B(482,37,14,15),trigger:453,delay:.12});
  s.hint='碰到一根拉杆，左右就会对调。先在地刺边站稳，确认方向再跳。';
 }
 if(n===15){s.showers=[
  {id:'west-cloud',x:148,drops:[{offset:-12,delay:0,vx:0,speed:220},{offset:25,delay:.24,vx:-17,speed:183}]},
  {id:'middle-cloud',x:250,drops:[{offset:-11,delay:0,vx:0,speed:247},{offset:14,delay:.37,vx:13,speed:172}]},
  {id:'east-cloud',x:405,drops:[{offset:5,delay:0,vx:-11,speed:228},{offset:-17,delay:.3,vx:0,speed:208}]},
  {id:'exit-cloud',x:550,drops:[{offset:3,delay:0,vx:-5,speed:245},{offset:30,delay:.38,vx:-21,speed:196}]},
 ];}
 if(n===20){s.hint='先躲三次假门：上方、左侧、脚下。真正的门落下后，点开它。';}
 if(n===23||n===34){s.right=860;s.exit=B(817,134,18,26);s.platforms=[F(-32,110),B(n===23?490:530,124,12,24),F(720,140)];s.combo=[{kind:'roof',box:B(350,19,15,15),trigger:280,delay:.15},{kind:'slide',box:B(650,88,25),dx:-25,dy:0,trigger:615,delay:0},{kind:'collapse',box:B(770,135,31),trigger:770,delay:.2}];s.steps=[];s.route=[];s.hidden=[];s.spikes=[];s.checkpoints=[{id:'gauntlet-rest',box:B(732,134,20,26),start:[738,160]}];s.hint='跳上向右走的板子。看清高墙、落刺与突然冲来的东西；有的障碍留在板上反而安全。';if(n===34)s.hidden=[{...B(680,99,15,7),id:'gauntlet-head'}];}
 if(n===23||n===34){
  s.platforms.push(B(233,144,22,26),B(290,84,45,13));
  s.rideSpikes=[B(238,134,11,10),B(297,97,30,20)];
  if(n===34){
   s.platforms.push(B(418,91,26,14),B(582,106,57,13));
   s.rideSpikes.push(B(422,105,18,13));
  }
 }
 if(n===27){s.right=880;s.exit=B(846,134,18,26);s.platforms.push(F(680,190));s.spikes=[B(503,150,14,10)];s.hint='云从不同高度轮流俯冲。可以等它们撞过，再利用空档前进。';}
 if(n===31){s.platforms=[F(-32,155),F(245,107),B(189,-31,135)];s.hidden=[];s.upperSpikes=B(122,-27,64,11);s.hint='地面的拉杆拨一下。等升降板到了最高处，再看看上面能不能走。';}
 if(n===32){
  s.upperWalk=B(189,-31,131);
  s.roofLift=B(134,160,51,8);
  s.exit.x=245;
  s.platforms=[F(-32,155),B(201,153,26,8),F(s.exit.x,107),s.upperWalk];
  s.upperSpikes=B(134,-42,55,11);
  s.hint='从下面追，门会一直往右躲。拨拉杆，站上升降板到最顶上，再从高台右端跳下，向左进门。';
 }
 if(n===35){s.hint='按钮真会砸向珈珈。看到它冲来，就改变方向或跳开。';}
 if(n===36){s.bottom=270;s.platforms.push(B(300,191,140,55));s.hidden.push({...B(300,156,140,8),id:'prison-second'});}
 if(n===41){
  s.right=1560;s.exit=B(1538,134,18,26);
  s.platforms=[F(-32,s.right+32),B(-32,12,932,8)];
  const ceiling=[[900,190,54],[1090,160,78],[1250,110,98],[1360,105,112],[1465,95,108]];
  for(const [x,width,underside] of ceiling)s.platforms.push(B(x,-25,width,underside+25));
  s.spikes=[[908,54,19,12],[955,148,55,12],[1028,148,20,12],[1040,54,33,12],[1126,78,17,12],[1150,148,37,12],[1214,78,30,12],[1290,148,63,12],[1392,112,31,12],[1470,152,16,8]].map(([x,y,w,h])=>({...B(x,y,w,h),down:y<148}));
  s.hint='按跳跃键或点画面切换重力。最后一段先贴地穿过顶刺，再翻到上方越过地刺，过刺以后落回门前。';
 }
 if(n===42){s.right=640;s.exit=B(606,134,18,26);s.platforms.push(F(430,210));s.hint='屏幕倒着走。临近终点时会突然转回，别沿着原方向冲。';}
 if(n===44){s.steps=[[92,143,32],[148,125,34],[206,140,32],[263,121,32],[320,147,33],[378,119,36],[441,140,33],[508,116,32],[565,143,35],[631,119,36],[700,140,36]];s.platforms=[F(-32,105),F(783,120)];s.right=903;s.exit=B(866,134,18,26);s.combo.push({kind:'roof',box:B(517,56,12,15),trigger:490,delay:.12});s.hint='前三块会换着横移、下沉或冒刺。后面还有裂板、升降板、落刺和收窄的板。脚下亮黄就准备离开。避开第一枚落刺后，第二枚会瞄准你的落点。收窄板要趁板边还在时起跳。';}
 if(n===44)s.hidden.push({...B(172,91,17,7),id:'board-head'});
 if(n===47){s.combo.push({kind:'slide',box:B(715,142,32),dx:-26,dy:0,trigger:680,delay:0},{kind:'roof',box:B(760,48,14,16),trigger:733,delay:.13});s.platforms.push(F(774,105));s.right=879;s.exit=B(844,134,18,26);s.hint='检查点之后，板子会假装等你。注意忽然换位的落点和门前的落刺。';}
 if(n===47){s.checkpoints=[];s.hint='旗子会躲开从左边追来的人。跳到它后面，回头碰旗杆。';}
 if(n===50){
  s.right=2004;s.exit=B(1965,134,18,26);
  s.finaleSign={...B(16,58,94,28),id:'sign',text:'有的时候路不一定一直向前',lines:['有的时候路','不一定一直向前']};
  s.finalePit={left:1724,right:1852,top:146};
  const checkpointLedge=F(1127,65);
  s.platforms=[F(-32,430),F(438,100),F(550,95),F(1060,37),checkpointLedge,
   F(1230,s.finalePit.left-1230),F(s.finalePit.right,s.right-s.finalePit.right),B(990,132,34,9),{...B(1059,132,13),oneway:true}];
  s.combo=[
   {kind:'slide',box:B(454,135,26),dx:28,dy:0,trigger:424,delay:0},
   {kind:'collapse',box:B(1097,160,30),trigger:1097,delay:.26},
  ];
  s.hidden=[[104,100],[128,105],[519,102],[847,86],[1070,103],[1160,100]].map(([x,y],i)=>({
   ...B(x,y,16,14),id:'final-question-'+i,effect:['big','small','flip','reverse','dark','big'][i],
  }));
  s.hidden.push(
   {...B(1090,68,28,8),id:'final-head-left',kind:'green',launchFrom:'final-question-4'},
   {...B(1179,65,29,8),id:'final-head-right',kind:'green',launchFrom:'final-question-5'},
  );
  s.finalClearance=B(1575,75,24,62);
  s.spikes=[
   {...B(160,151,12,9),id:'approach-spikes'},
   {...B(502,151,13,9),id:'landing-spikes'},
   {...B(1268,151,14,9),id:'swarm-entry-spikes'},
   {...B(1307,114,13,17),id:'swarm-ceiling-entry',down:true},
   {...B(1340,149,14,11),id:'swarm-middle-spikes'},
   {...B(1374,114,12,18),id:'swarm-ceiling-middle',down:true},
   {...B(1402,151,10,9),id:'swarm-exit-spikes'},
   {...B(1438,151,12,9),id:'return-spikes'},
   {...B(1530,151,12,9),id:'exit-spikes'},
  ];
  s.levers=[
   {...B(188,141,10,19),id:'final-lever-1',before:['final-boarding','final-mid']},
   {...B(22,0,10,19),id:'final-lever-2',board:'final-ride-a',activateAt:665,before:['final-mid']},
   {...B(1474,141,10,19),id:'final-lever-3',before:[]},
  ];
  s.finaleShowers=[
   {id:'ferry-shower',x:724,y:35,board:'final-ride-a',height:112},
   {id:'transfer-shower',x:805,y:24,board:'final-ride-b',height:75},
   {id:'clearance-shower',x:1648,y:42,after:s.finalClearance.x+s.finalClearance.w,height:147},
  ];
  s.doorTraps=[
   {...B(839,43,18,26),id:'drop-door',start:815,end:856,kind:'drop'},
   {...B(1253,134,18,26),id:'side-door',start:1191,end:1215,kind:'side'},
   {...B(1518,176,18,26),id:'rise-door',start:1488,end:1510,kind:'rise'},
  ];
  s.checkpoints=[{id:'final-mid',box:checkpointLedge,start:[1140,checkpointLedge.y]}];
  s.route=[];s.bottom=255;s.hint='把开场告示牌一路拖到门前，倒下后牌子会留在原地。两块向右的板要中途换乘。保持原来的大小，站上两块问号方块分别起跳顶砖，从二楼绕过史莱姆。过限高后留意落物，深坑要拿牌子垫脚。过坑再躲三次假门，真门落稳后点开它。牌子落在前面时，可以从暂停菜单回起点取牌。';s.intro='所有见过的伎俩，都来参加最后一关。';
 }
 const ambush={1:[197,106],3:[238,104],4:[282,108],6:[125,111],7:[112,106],15:[124,108],16:[116,106],20:[388,105],21:[625,94],24:[164,87],25:[232,104],26:[393,98],28:[104,107],29:[386,98],33:[109,91],34:[496,105],35:[448,78],38:[444,88],39:[110,108],42:[282,106],43:[244,126],46:[387,102],47:[555,105]};
 if(n===50){
  s.offscreenLeft=-440;
  s.platforms.unshift(F(s.offscreenLeft,408));
  s.leftGate={...B(-35,-89,9,249),id:'final-left-gate',kind:'iron'};
  s.leftRoomEdge=-274;
  s.leftFakeDoor=B(s.leftRoomEdge+1,134,18,26);
  s.finalSigns=[
   {...B(-220,96,99,19),posts:[12,85],lines:['你以为你很聪明吗？'],left:true},
  ];
  s.platforms.push({...B(548,146,22),oneway:true},{...B(568,122,34),oneway:true});
  s.checkpoints.unshift({id:'final-boarding',box:B(572,102,22,20),start:[578,122]});
  s.platforms.push({...B(51,128,37),oneway:true},{...B(1496,125,28),oneway:true});
  s.falseFlags=[B(67,111,10,17),B(1505,108,10,17)];
  s.platforms.push(B(1254,76,159,38),s.finalClearance);
 }
 if(ambush[n]){const [x,y]=ambush[n];s.hidden.push({...B(x,y,14,7),id:'ambush-head-'+n});}
 const headPositions={"ambush-head-1":[161,126],"ambush-head-3":[205,126],"ambush-head-4":[253,126],"ambush-head-6":[149,111],"ambush-head-7":[131,106],"combo-head-14":[174,106],"ambush-head-15":[145,108],"ambush-head-16":[87,126],"ambush-head-20":[352,126],"ambush-head-21":[476,103],"ambush-head-24":[130,106],"ambush-head-25":[199,126],"ambush-head-26":[351,126],"combo-head-27":[132,106],"ambush-head-28":[125,107],"ambush-head-29":[352,126],"chase-head":[330,126],"chase-head-2":[545,126],"ambush-head-34":[461,126],"ambush-head-35":[419,103],"ambush-head-38":[409,105],"ambush-head-39":[78,126],"king-head":[153,126],"ambush-head-42":[249,126],"ambush-head-43":[68,126],"ambush-head-46":[352,126],"ambush-head-47":[519,126],"vanish-head":[626,111],"ambush-head-33":[203,122]};
 for(const h of s.hidden){const xy=headPositions[h.id];if(xy){h.x=xy[0];h.y=xy[1];h.w=14;h.h=7;}}
 return s;
}
function wildSlimes(s){return [
 {...B(95,148,18,12),vx:25,behaviour:'feint'},
 {...B(266,148,18,12),vx:22,behaviour:'jump'},
 {...B(334,148,18,12),vx:-20,behaviour:'dash'},
 {...B(420,80,18,12),flight:true,home:420},
 {...B(520,148,18,12),vx:-27,behaviour:'jump',power:-285},
 {...B(760,148,18,12),vx:30,behaviour:'dash'}
 ].map(m=>{const floor=s.platforms.find(b=>m.x>=b.x&&m.x+m.w<=b.x+b.w);return {...m,alive:true,vy:0,grounded:!m.flight,left:floor?.x??m.x-30,right:floor?floor.x+floor.w-m.w:m.x+30};});}
function tickAmbushCloud(r,s,dt){
 const t=r.troll,p=r.player;let c=t.ambushCloud;
 if(!c)c=t.ambushCloud={...B(224,53,38,16),phase:'dormant',spent:false};
 if(c.phase==='dormant'&&Math.hypot(p.x+p.w/2-c.x-19,p.y+p.h/2-c.y-8)<85){c.phase='warning';c.trigger=r.sceneTime;}
 if(c.phase==='warning'&&r.sceneTime-c.trigger>.18){c.phase='chase';c.vx=Math.sign(p.x+p.w/2-c.x-19)*102;c.vy=Math.max(-45,Math.min(55,(p.y-c.y)*.8));}
 if(c.phase==='chase'){
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  if(r.sceneTime-c.trigger>6.5){c.phase='spent';c.spent=true;t.cloud=null;}else t.cloud={...c};
 }
 if(!t.ambushClouds)t.ambushClouds=[B(390,43,38,16),B(545,60,39,16),B(707,48,40,16)].map(b=>({...b,phase:'dormant'}));
 for(const d of t.ambushClouds){
  if(d.phase==='dormant'&&Math.abs(p.x-d.x)<80){d.phase='warning';d.trigger=r.sceneTime;}
  if(d.phase==='warning'&&r.sceneTime-d.trigger>.28){
   const interceptTime=.68;
   const targetX=p.x+(r.direction||1)*86*interceptTime;
   d.phase='chase';
   d.vx=(targetX-d.x-d.w/2)/interceptTime;
   d.vy=(p.y+6-d.y)/interceptTime;
  }
  if(d.phase==='chase'){d.x+=d.vx*dt;d.y+=d.vy*dt;if(r.sceneTime-d.trigger>2.8)d.phase='spent';}
 }
}
function moveTrapDoor(d,p,time){
 if(d.spent||(!d.active&&(p.x<d.start||p.x>d.end)))return;
 if(!d.active){d.active=true;d.born=time;d.originX=d.x;d.originY=d.y;}
 const a=time-d.born;
 if(a>1.22){d.active=false;d.spent=true;return;}
 d.danger=a>.34;
 const motion=Math.max(0,a-.34);
 if(d.kind==='drop')d.y=Math.min(80,d.originY+motion*215);
 if(d.kind==='side')d.x=d.originX-motion*109;
 if(d.kind==='rise'){d.y=Math.max(128,d.originY-motion*148);d.x=d.originX-motion*32;}
}
function tickDoorShow(r,s,dt){
 const {player,troll,sceneTime}=r;
 const show=troll.doorShow;
 const xOffset=s.exit.x-532;
 if(!show.stage){
  if(player.x<450+xOffset||s.troll===50&&!player.grounded)return;
  show.stage=1;
 }
 show.age+=dt;
 const a=show.age;
 if(show.stage===1){
  show.actor={...B(xOffset+Math.max(401,522-Math.max(0,a-.9)*190),Math.min(134,-45+a*265),18,26),danger:a>=.9};
 }else if(show.stage===2){
  show.actor={...B(xOffset+383+Math.max(0,a-.42)*194,134,18,26),danger:a>=.42};
 }else if(show.stage===3){
  show.target??=Math.min(xOffset+522,Math.max(xOffset+464,player.x+22));
  show.actor={...B(show.target-Math.max(0,a-.85)**2*275,Math.max(134,224-a*165),18,26),danger:a>=.49};
 }else{
  troll.door.y=Math.min(s.exit.y,-55+a*170);
  if(r.noviceStep!==2&&troll.door.y===s.exit.y&&!troll.open&&troll.slamAt===undefined&&hit(player,troll.door)){
   troll.slamAt=sceneTime;player.vy=-180;r.message='没敲门，珈珈被门撞飞了！';
  }
  return;
 }
 if(a>[0,1.63,1.45,1.61][show.stage]){
  show.stage++;
  show.age=0;
  show.actor=null;
 }
}
function setFinalSize(r,s,size){
 const p=r.player,w=size==='big'?25:size==='small'?7:12,h=size==='big'?35:size==='small'?10:17;
 const x=Math.max(s.offscreenLeft,Math.min(s.right-w,p.x+(p.w-w)/2));
 const shape=B(x,p.y+p.h-h,w,h);
 const solids=[...s.platforms,...trollSolids(r,s),...s.hidden];
 if(solids.some(b=>!b.oneway&&hit(shape,b)))return false;
 Object.assign(p,shape);
 r.troll.size=size;
 return true;
}
function tickFinalShowers(r,ride){
 const {troll:t,player:p,sceneTime:time}=r;
 for(const shower of t.finalShowers){
  const inLane=(shower.board?ride?.id===shower.board:p.grounded&&p.x>=shower.after)
   &&Math.abs(p.x+p.w/2-shower.x)<(shower.board?27:48);
  if(!inLane&&!shower.volley)shower.armed=true;
  if(inLane&&shower.armed&&!shower.volley&&time>=shower.nextAt){
   shower.armed=false;
   const distance=ferryDistance[shower.board],elapsed=Math.max(0,time-(t.at.rideStart??time));
   const carry=shower.board?shuttle(elapsed+.68,distance)-shuttle(elapsed,distance):0;
   const stride=shower.board==='final-ride-a'?0:r.direction*(shower.board?34:51);
   const target=p.x+p.w/2+carry+stride;
   shower.volley={
    started:time,fall:0,
    drops:[{x:target,delay:.26},{x:target+22,delay:.49},{x:target+42,delay:.76}],
   };
  }
  const volley=shower.volley;
  if(!volley)continue;
  const age=time-volley.started;
  const drop=volley.drops[volley.fall];
  if(drop&&age>=drop.delay){
   const offset=shower.board==='final-ride-a'?0:9;
   t.shots.push({...B(drop.x-6-offset,shower.y+12,12,13),vx:offset*2.5,vy:(shower.height-shower.y-18)*2.5,kind:'poop',id:shower.id});
   volley.fall++;
  }
  if(age>1.3){shower.volley=null;shower.nextAt=time+.5;}
 }
}
function tickFinale(r,s,dt){
 const t=r.troll,p=r.player,time=r.sceneTime;
 if(!t.leftFinale&&p.x+p.w<=s.leftGate.x){
  t.leftFinale=true;
  r.message='后面的路被封住了。';
 }
 if(r.noviceStep!==2&&t.leftFinale&&hit(p,s.leftFakeDoor)){
  r.lastThreat='left-fake-door';
  r.trollDeath='这扇门也不是真的。';
  return;
 }
 if(t.leftFinale&&p.x+p.w<=s.leftRoomEdge)t.leftPassage=true;
 if(t.leftPassage&&!t.secretExit&&p.grounded&&p.x<=s.offscreenLeft+2){
  Object.assign(p,{x:s.exit.x+s.exit.w+7,facing:-1,coyote:0,buffer:0});
  t.doorShow.stage=4;
  t.secretExit=true;
  r.finaleDiscovery=true;
 }
 const falseFlag=s.falseFlags.find(flag=>hit(p,flag));
 if(falseFlag){
  t.sprungFlag=falseFlag;
  if(r.noviceStep!==2){
   r.lastThreat='fake-checkpoint';
   r.trollDeath='存档旗是假的！';
   return;
  }
 }
 if(p.x>600)once(t,'rideStart',time);
 const ride=trollSolids(r,s).find(b=>b.id?.startsWith('final-ride')&&on(p,b));
 if(ride){
  if(ride.id==='final-ride-b'&&t.lastRide==='final-ride-a')t.swapRide=true;
  t.lastRide=ride.id;
 }else if(p.grounded)t.lastRide=null;
 if(t.lastRide==='final-ride-a'&&p.x>945)r.message='换到上方那块板子！前面是刺。';
 for(const q of s.hidden){
  if(!q.effect||!r.revealed.has(q.id)||t.at[q.id]!==undefined)continue;
  once(t,q.id,time);
  t.finalMushrooms.push({...B(q.x+2,q.y+q.h+1,12,12),id:q.id,effect:q.effect,vy:0});
  r.message='问号方块里弹出了一朵蘑菇！';
 }
 for(const m of t.finalMushrooms){
  if(t.finalTaken.includes(m.id))continue;
  m.vy+=420*dt;
  const floor=s.platforms.filter(b=>m.x<b.x+b.w&&m.x+m.w>b.x&&m.y+m.h<=b.y+.01).sort((a,b)=>a.y-b.y)[0];
  m.y=Math.min((floor?.y??s.bottom+24)-m.h,m.y+m.vy*dt);
  if(floor&&m.y+m.h===floor.y)m.vy=0;
  if(!hit(p,m))continue;
  if(m.effect==='big'&&!setFinalSize(r,s,'big'))continue;
  if(m.effect==='small'&&!setFinalSize(r,s,t.size==='big'?'normal':'small'))continue;
  t.finalTaken.push(m.id);
  if(m.effect==='big')r.message=p.x<400?'变大了！前面的矮墙会卡住你。':'变大了！现在可以冲过史莱姆群。';
  if(m.effect==='small')r.message=t.size==='normal'?'恢复正常了。':'变小后跳得更低，跑速不变。';
  if(m.effect==='flip'){t.screenFlip=!t.screenFlip;t.finalEffects.flip=time+4;r.message='屏幕翻转了！';}
  if(m.effect==='reverse'){t.finalEffects.reverse=time+4;r.message='蘑菇暂时对调了左右。';}
  if(m.effect==='dark'){t.finalEffects.dark=time+4;r.message='周围突然暗了，珈珈身边仍看得见。';}
 }
 if(t.finalEffects.flip&&time>t.finalEffects.flip){t.screenFlip=false;t.finalEffects.flip=null;}
 t.finalDark=!!(t.finalEffects.dark&&time<t.finalEffects.dark);
 const solids=trollSolids(r,s);
 if(p.x+p.w>932&&p.x<975&&p.y<115)once(t,'shiftFinal',time);
 if(t.at.touchVanish!==undefined&&time-t.at.touchVanish>.25)once(t,'vanishFinal',time);
 const vanish=solids.find(b=>b.id==='final-vanish');if(vanish&&on(p,vanish))once(t,'touchVanish',time);
 const umbrella=solids.find(b=>b.id==='final-umbrella');
 t.umbrellaStrike=Math.cos(time*3.2)<-.18?{...B(umbrella.x+5,umbrella.y-4,umbrella.w-10,12),id:'rising-umbrella'}:null;
 const brick=s.hidden[3];
 if(r.revealed.has(brick.id)&&on(p,brick))t.trappedBrick=brick.id;
 tickFinalShowers(r,ride);
 for(const door of t.finalDoors)moveTrapDoor(door,p,time);
 if(t.size==='big'&&p.x+p.w>=s.finalClearance.x-.02&&p.x<s.finalClearance.x&&t.at.clearance===undefined){
  once(t,'clearance',time);
  r.message='珈珈太高了，过不去。按 R 回检查点，试试头顶那条路。';
 }
}
function tickHudAttacks(r,s){
 const t=r.troll,time=r.sceneTime,p=r.player;
 for(const [i,label] of ['关卡与倒下次数','开发者的提示','菜单','暂停','我是菜鸟','◀','▶','跳跃','重生 R'].entries())if(p.x>80+i*55&&t.at['hud'+i]===undefined){const v=cameraFor(s,r),x=v.x+v.width*(i===0?.05:i<5?.55+i*.08:.1+(i-5)*.15),y=v.y+(i<5?-14:v.height+3);once(t,'hud'+i,time);t.hudActors.push({id:'hud-'+i,label,source:i,x,y,w:i===0?85:i===2?22:48,h:15,origin:{x,y},target:{x:p.x+60,y:p.y+3}});}
 for(const a of t.hudActors){a.age=time-t.at['hud'+a.source];const q=Math.min(1,a.age/.85);a.x=a.origin.x+(a.target.x-a.origin.x)*q+(a.age>.85?(a.age-.85)*30:0);a.y=a.origin.y+(a.target.y-a.origin.y)*q*q+Math.max(0,a.age-.85)*160;}
}
