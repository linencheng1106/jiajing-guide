import {bossWalls,foremanBoards,combatHazards,combatLayout,patrolArmour,hellDashMotion,resetCombat,startHellTraining,trainingSolids} from './jiajia-pixel-combat.js?v=foreman-gravity-16';
const B=(x,y,w,h=8)=>({x,y,w,h});
const F=(x,w,y=160)=>B(x,y,w,80);
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const feetOn=(p,b)=>p.grounded&&p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
const motion=(age,rise,hold,fall)=>Math.max(0,Math.min(1,age/rise,(rise+hold+fall-age)/fall));

export const hellScene={
 id:'hell-1',name:'开发者的最后一次加班',number:51,troll:51,hell:true,theme:'sky',start:[10,160],
 platforms:[],hidden:[],traps:[],signs:[],checkpoints:[],spikes:[],levers:[],boards:[],fakeFlags:[],markers:[],
 offscreenLeft:-710,right:7758,bottom:226,exit:B(7725,134,18,26),
 intro:'地狱挑战 · 空格或 K 跳跃，L 短冲刺。地刺能躲，掉坑仍会倒下。',
};
const s=hellScene;
const P=(...surfaces)=>s.platforms.push(...surfaces);
const step=(x,y,w)=>P({...B(x,y,w),oneway:true});
const spike=(x,y,w,h=10,down=false)=>s.spikes.push({...B(x,y,w,h),down,id:'hell-spike-'+x});
const lever=(id,x,y,h=32)=>s.levers.push({...B(x,y,7,h),id:'hell-lever-'+id});
const board=(id,kind,x,y,w,extra={})=>s.boards.push({...B(x,y,w),id,kind,oneway:true,...extra});
const flag=(id,x,y=160)=>s.checkpoints.push({id,start:[x,y],box:B(x-8,y-17,22,17)});
const fake=(kind,x,y)=>s.fakeFlags.push({kind,x,y,id:'hell-fake-'+kind});
const section=(x,name,hint)=>s.markers.push({x,name,hint});

section(0,'拉杆入场','留意尖刺和拉杆后的弹幕。看到方向提示后，再按新的方向起跳。');
P(F(-710,703),F(-7,157),F(263,177));
step(167,146,25);step(209,133,30);
spike(87,150,11);spike(281,152,10,8);spike(341,150,13);spike(393,150,11);
lever(1,315,126,34);

section(440,'七板连跳','有些板会移动或碎裂。第六块可以站稳休息，也可以从右缘起跳接短冲刺直达对岸。');
P(F(440,54),F(862,18));
board('hell-slide','slide',512,143,27);
board('hell-sink','sink',552,126,27);
board('hell-pop','spike',594,145,33);
board('hell-crack','crumble',642,124,31);
board('hell-lift','lift',688,144,29);
step(733,120,35);
board('hell-narrow','retract',785,143,30);
lever(2,658,88,36);lever(3,803,103,40);
Object.assign(s.levers.at(-2),{board:'hell-crack',offset:16});
Object.assign(s.levers.at(-1),{board:'hell-narrow',offset:18});
fake('sink',802,143);flag('hell-rest-1',462);

section(880,'大王贴身追击','过尖刺后立刻找下一跳。大王会越过缺口，高台只是喘一口气。');
P(F(880,143),F(1063,103),F(1220,100));
step(1023,139,26);step(1179,129,30);
spike(978,150,13);spike(1105,150,13);spike(1149,151,12,9);spike(1248,151,12,9);
lever(4,1092,124,36);lever(5,1269,125,35);
fake('retreat',1200,129);flag('hell-rest-2',1304);
s.chase={from:928,to:1286};

section(1320,'拉杆分岔','上面的杆是捷径。下面要先躲开错位板，再从偏后的位置回拉。');
P(F(1320,115),F(1534,226));
step(1441,139,28);step(1489,125,23);step(1509,106,22);
board('hell-feint','slide',1526,141,34);
spike(1568,150,12);spike(1650,150,12);spike(1706,150,12);
lever(6,1500,101,24);lever(7,1610,119,41);
step(1375,125,34);step(1416,112,29);lever(12,1431,91,21);

section(1760,'重力回廊','进入回廊后自动前进。跳跃键或点画面换边，过末段地刺后落回地面。');
P(F(1760,440),B(1800,64,110,8),B(1910,83,140,10),B(2050,105,150,10));
spike(1827,149,27,11);spike(1886,72,20,10,true);spike(1950,150,32);spike(2023,93,15,10,true);
spike(2078,150,36);spike(2142,115,14,10,true);spike(2177,150,12);
s.gravityZone=[1805,2192];
flag('hell-gravity-entry',1750);
flag('hell-rest-3',2208);

section(2200,'蘑菇与限高','大蘑菇能清史莱姆。想保持原样，就从问号砖上跳起来顶砖。左边有恢复身高的蘑菇。');
P(F(2200,440),B(2362,112,190,9),B(2552,112,36,23));
step(2286,143,28);step(2335,131,23);
s.hidden.push({...B(2260,89,22,8),id:'hell-head-a',launchFrom:'hell-question-a'},
 {...B(2342,71,23,8),id:'hell-head-b',launchFrom:'hell-question-b'});
s.questions=[{...B(2255,132,23),id:'hell-question-a'},{...B(2337,108,24),id:'hell-question-b'}];
s.cap=B(2234,148,12,12);s.uncap=B(2209,148,12,12);
s.swarm=[[2400,51],[2455,-69],[2485,54]].map(([x,vx])=>({...B(x,146,19,14),id:'hell-swarm-'+x,vx,vy:0,grounded:true,alive:true,left:2375,right:2519}));
spike(2412,149,15,11);spike(2514,149,14,11);flag('hell-rest-4',2620);

section(2640,'云雨换乘','撑过第一波再换板。拨杆改变珈珈方向，平台本身继续原来的路线。');
P(F(2640,114),F(2960,120));
flag('hell-ferry-entry',2660);
board('hell-ferry-a','ferry',2758,146,36,{distance:41,rate:27});
board('hell-ferry-b','ferry',2824,129,49,{distance:50,rate:29,rise:13});
board('hell-ferry-c','ferry',2900,141,50,{distance:38,rate:25});
s.ferryWalls=[{...B(2826,62,11,33),id:'hell-wall-rail-a',dx:27,dy:25,rate:1.28},{...B(2909,55,11,40),id:'hell-wall-rail-b',dx:9,dy:37,rate:1.46}];
s.levers.push({...B(19,0,8,27),id:'hell-lever-8',board:'hell-ferry-a',activateAt:2776});
s.levers.push({...B(14,0,8,29),id:'hell-lever-9',board:'hell-ferry-c',activateAt:2916});
spike(2993,150,12);spike(3045,151,11,9);
s.rain=[{id:'hell-cloud-1',x:2801,y:42,trigger:2778},{id:'hell-cloud-2',x:2913,y:41,trigger:2877}];

section(3080,'会逃的门','下面追门会把它吓跑。拨起升降板，走屋顶绕到门右边。');
P(F(3080,130),F(3281,239),B(3264,44,177,9));
step(3245,153,26);
board('hell-roof-lift','roof',3217,158,43,{top:44});
s.roofLever=B(3182,137,12,23);
s.roofDoor={...B(3281,134,18,26),edge:3472};
s.roofBarrier=B(3455,62,9,98);
s.roofSpikes={...B(3218,33,42,11),id:'hell-roof-spikes'};
flag('hell-rest-5',3501);

section(3520,'告示牌深坑','把开场的告示牌拖入这里的凹槽。装好后才踩得住。');
P(F(3520,166),F(3874,86));
spike(3580,150,12);spike(3629,150,12);spike(3895,151,12,9);
s.pit={left:3686,right:3874,top:141};
s.sign={...B(35,64,120,23),id:'hell-sign',text:'有的时候路不一定一直向前'};
fake('cheer',3918,160);flag('hell-rest-6',3944);

section(3960,'最后一次加班','三次反向之后还有一扇会冲刺的门，等真门落稳再开。');
P(F(3960,57),F(4276,154));
board('hell-final-crack','crumble',4025,143,27);
step(4067,124,29);step(4112,142,26);
board('hell-final-narrow','retract',4153,124,31);
step(4204,142,26);step(4247,130,21);
lever(10,4030,91,52);Object.assign(s.levers.at(-1),{board:'hell-final-crack',offset:5});lever(11,4122,99,43);lever(13,4207,113,29);
board('hell-final-target','drop',4254,130,22,{solid:false});
spike(4300,151,12,9);
// The exit fake-out follows the relay, so clearing the original triple lever is only the first leg.
P(F(4447,120),F(4739,132),F(5019,109),F(5265,121),F(5547,132),F(5834,146),F(6102,380));
spike(4360,150,14);spike(4493,150,13);spike(4540,150,11);
board('hell-relay-sink','sink',4588,142,28);
board('hell-relay-crack','crumble',4636,123,30);
board('hell-relay-drop','drop',4682,140,29);
step(4719,150,18);
P(B(4740,106,72,10));
spike(4767,151,13,9);spike(4833,150,11);
step(4879,143,27);
board('hell-relay-slide','slide',4921,126,29);
board('hell-relay-pop','spike',4962,142,34);
spike(5061,150,14);
flag('hell-rest-7',5093);
step(5126,148,27);
board('hell-relay-lift','lift',5167,134,27);
board('hell-relay-narrow','retract',5213,123,32);
board('hell-relay-target','drop',5242,140,24);
spike(5310,150,13);spike(5358,151,13,9);
P(B(5302,104,79,9));
board('hell-relay-ferry','ferry',5395,144,44,{distance:53,rate:30});
step(5473,132,27);
board('hell-relay-landing','drop',5507,146,37);
spike(5602,150,13);spike(5658,150,12);
step(5680,143,29);
board('hell-relay-switchback','slide',5729,127,25);
board('hell-relay-last-crack','crumble',5780,140,35);
spike(5876,150,13);spike(5929,150,11);
board('hell-relay-last-narrow','retract',5991,140,32);
step(6041,123,34);
flag('hell-final-stretch',6124);
spike(6163,150,12);spike(6217,151,12,9);spike(6274,150,13);spike(6322,151,13,9);
s.doorAmbush={from:6335,home:6430,end:6360};
flag('hell-pogo-entry',6452);
section(6482,'无地板下劈长廊','裸踩会倒下。用下劈命中头盔史莱姆，空中修正，再接下一只。');
P(F(7166,592));
flag('hell-boss-entry',combatLayout.boss.approach);
section(7330,'卷轴监工','进入战场后左右恢复正常。冲刺前地面会亮起，留出起跳空间。金边纸弹可以弹反。');
s.pogo=Array.from({length:14},(_,i)=>({...B(6507+i*47,148,20,13),id:'hell-helmet-'+i,home:6507+i*47,height:147-(i%3===1?7:0),range:i<4?4:i<10?7:10,rise:i<4?3:6,tempo:1.3+(i%3)*.16,offset:i*1.3,hp:3,maxHp:3,kind:'helmet',pogo:true,alive:true}));
spike(6780,51,10,11,true);spike(6968,51,12,13,true);spike(7107,55,11,12,true);
s.pogoWalls=[{...B(6810,52,10,27),id:'hell-pogo-wall-a',dx:12,dy:19,rate:1.4},{...B(7015,51,10,27),id:'hell-pogo-wall-b',dx:10,dy:20,rate:1.5}];

// Each emitter is authored against an approach, reversal or landing. All phases use scene time.
const volley=(id,trigger,origin,period,lanes,leverId)=>({id:'hell-fire-'+id,trigger,origin,period,lanes,leverId});
s.crossfire=[
 volley('low-gate',266,317,2.8,[[.42,41,151,-142,0],[.98,-62,113,99,4]]),
 volley('after-first-lever',0,315,2.9,[[.36,47,147,-145,0],[.94,-43,110,106,0]],'hell-lever-1'),
 volley('broken-board',604,660,2.7,[[.71,49,118,-150,12],[1.14,-41,124,126,-14]]),
 volley('aimed-landing',0,807,2.8,[[.46,18,77,0,180,true],[1.05,44,141,-122,0]],'hell-lever-3'),
 volley('king-crossfire',1040,1092,2.75,[[.43,45,151,-145,0],[.93,-37,104,124,20]]),
 volley('king-return',1215,1269,2.6,[[.65,44,151,-144,0],[1.18,-49,122,133,-16]]),
 volley('fork-a',1423,1500,2.85,[[.50,54,114,-125,16],[1.10,-49,90,115,11]]),
 volley('fork-b',1563,1610,2.8,[[.42,55,151,-147,0],[.94,-47,115,130,-5]]),
 volley('gravity-wall',1924,1950,2.85,[[.4,59,82,-136,0],[.4,59,118,-136,0],[.4,59,152,-136,0],[1.12,-38,127,148,0]]),
 volley('gravity-exit',2060,2130,2.75,[[.42,47,123,-132,0],[.92,-45,142,110,0]]),
 volley('upper-swamp',2390,2468,2.7,[[.45,54,108,-143,1],[1.06,-43,73,119,10]]),
 volley('ferry-crossing',2720,2810,2.85,[[.42,52,142,-141,-2],[.99,-40,113,148,9]]),
 volley('ferry-counter',0,2898,2.9,[[.45,46,132,-142,3],[1.12,-43,160,124,-37]],'hell-lever-9'),
 volley('roof-crossing',3264,3345,2.65,[[.49,54,36,-141,0],[1.01,-47,8,124,15]]),
 volley('sign-run',3550,3620,2.85,[[.42,45,151,-143,0],[1.06,-44,120,119,-12]]),
 volley('last-three-a',0,4030,2.65,[[.45,50,128,-143,0],[.96,-37,101,119,6]],'hell-lever-10'),
 volley('last-three-b',0,4122,2.75,[[.43,38,89,-137,25],[.89,-34,125,133,-15]],'hell-lever-11'),
 volley('last-three-c',0,4207,2.8,[[.43,17,75,0,169,true],[1.10,50,147,-149,0]],'hell-lever-13'),
 volley('relay-gaps',4580,4682,2.85,[[.42,46,130,-156,13],[1.02,-36,99,133,5]]),
 volley('relay-collapse',5160,5242,2.8,[[.49,52,124,-146,0],[1.07,-44,96,124,8]]),
 volley('last-ferry',5380,5473,2.85,[[.48,51,140,-154,4],[1.20,-42,93,137,10]]),
 volley('last-door',6150,6250,2.75,[[.42,49,152,-160,0],[1.01,-42,109,147,0]]),
];

const groundGuard=(x,feet,left,right,vx,behaviour='patrol')=>({...B(x,feet-13,17,13),left,right,vx,behaviour,kind:behaviour==='dash'?'roller':behaviour==='jump'?'hat':'shell',hp:behaviour==='patrol'?2:1,grounded:true,power:-176});
const airGuard=(home,y,range,rise,kind)=>({...B(home,y,16,12),home,kind,flight:true,flightHeight:y,flightRange:range,flightRise:rise});
s.guards=[
 groundGuard(335,160,324,336,42),airGuard(692,58,15,9),
 groundGuard(1125,160,1120,1141,42,'jump'),airGuard(1200,68,17,8),
 groundGuard(1640,160,1630,1680,39,'dash'),airGuard(1534,81,13,11),airGuard(2050,63,19,13),
 airGuard(2425,63,22,9),groundGuard(2534,160,2529,2541,29,'jump'),
 airGuard(2827,84,23,11),groundGuard(3013,160,3008,3024,40,'jump'),
 airGuard(3370,2,22,7),groundGuard(3627,160,3599,3642,41,'dash'),
 airGuard(4150,66,17,9),groundGuard(4368,160,4360,4401,40,'jump'),
 airGuard(4950,80,19,13),groundGuard(5360,160,5325,5355,52,'dash'),
 {...airGuard(5633,126,0,2,'bubble-cloud'),parryLane:{from:5555,to:5588,x:5626,y:139}},groundGuard(5893,160,5888,5916,48,'jump'),
 groundGuard(6243,160,6235,6270,51,'dash'),
].map((guard,i)=>({...guard,id:'hell-guard-'+i,alive:true,vy:0}));

export function hellSection(x){return Math.max(0,s.markers.findLastIndex(m=>m.x<=x));}

export function resetHell(r,prior){
 const saved=r.checkpoint?.hell;
 const t=r.troll;
 t.reverse=r.player.x<combatLayout.boss.approach&&Boolean(saved?.reverse);
 for(const head of saved?.heads||[])r.revealed.add(head);
 t.drag={...s.sign,...(prior?.drag??saved?.sign)};
 t.roofDone=Boolean(saved?.roofDone);
 t.roofOn=t.roofDone;
 t.roofDoor={...s.roofDoor};
 t.monsters=r.player.x<2640?s.swarm.map(m=>({...m})):[];
 t.used={...saved?.used};
 t.hellSection=hellSection(r.player.x);
 t.fakeFlags=s.fakeFlags.map(f=>({...f,origin:f.x}));
 if(r.player.x<7166)t.monsters.push(...s.pogo.map(m=>({...m})));
 resetCombat(r);
 if(r.hellTraining)startHellTraining(r);
}
export function hellSave(r){
 return {reverse:r.troll.reverse,roofDone:r.troll.roofDone,used:{...r.troll.used},sign:{...r.troll.drag},heads:[...r.revealed].filter(id=>id.startsWith('hell-head-'))};
}
export function hellSolids(r){
 const t=r.troll,time=r.sceneTime,out=[];
 if(r.hellTraining)return trainingSolids(r);
 for(const wall of [...s.ferryWalls,...s.pogoWalls]){
  const motionTime=wall.id.startsWith('hell-pogo-')?time-(t.combat.pogoAt??time):time;
  const phase=(1+Math.sin(motionTime*wall.rate))/2;
  out.push({...wall,x:wall.x+phase*wall.dx,y:wall.y+phase*wall.dy,moving:true,kind:'iron',crush:true,sharpTop:wall.id.startsWith('hell-pogo-')});
 }
 out.push(...bossWalls(r).map(wall=>({...wall,crush:true})));
 out.push(...foremanBoards(t.combat?.boss,time));
 for(const b of s.boards){
  if(b.solid===false)continue;
  const age=time-(t.at[b.id]??Infinity);
  const landed=time-(t.at[b.id+'-land']??Infinity);
  let {x,y,w}=b;
  if(b.kind==='ferry'){
   const transit=b.distance/b.rate;
   y+=Math.sin(time*1.4)*(b.rise??3);
   x+=b.distance*motion(time%(2*transit+1.2),transit,.6,transit);
  }
  if(b.kind==='roof'&&t.roofOn){
   const period=2*(b.y-b.top)/64+2;
   const trip=(b.y-b.top)/64;
   const active=Math.max(0,time-(t.at.roofRide??time));
   y-=(b.y-b.top)*motion(active%period,trip,1,trip);
  }
  if(b.kind==='slide')x+=16*motion(age,.19,.28,.34);
  if(b.kind==='sink')y+=13*motion(landed,.34,.9,.55);
  if(b.kind==='lift')y-=15*motion(landed,.43,.85,.55);
  if(b.kind==='crumble'&&landed>=.69&&landed<2.05)continue;
  if(b.kind==='retract')w-=Math.round(19*motion(landed-.19,.34,.9,.48));
  out.push({...b,x,y,w,crack:b.kind==='crumble'&&landed>=0&&landed<.69,moving:true});
 }
 if(t.combat.boss?.hp){out.push({...B(combatLayout.boss.left,95,7,65),id:'hell-boss-left',kind:'iron'}, {...B(combatLayout.boss.right,94,10,66),id:'hell-boss-right',kind:'iron'});}
 if(!t.roofDone)out.push(s.roofBarrier);
 if(t.size==='big')out.push({...B(2552,135,36,25),id:'hell-big-block'});
 if(r.player.x<2588&&!(r.revealed.has('hell-head-a')&&r.revealed.has('hell-head-b')))out.push({...B(2563,51,9,109),id:'hell-head-gate',kind:'iron'});
 for(const question of s.questions)out.push(question);
 return out;
}
export function hellControl(r,input){
 const p=r.player,t=r.troll;
 if(p.x>=combatLayout.boss.approach)t.reverse=false;
 if(input.interact&&!r.hellTraining)openHellExit(r);
 const active=p.x>=s.gravityZone[0]&&p.x<s.gravityZone[1];
 if(active&&input.jump){t.gravity*=-1;p.vy=0;}
 if(!active)t.gravity=1;
 const direction=active?1:input.direction*(t.reverse?-1:1);
 const movement=hellDashMotion(r,input,direction);
 // The service ladder remains a return route when the mushroom passage is too low.
 if(t.size==='big'&&p.x>=2540&&movement.direction>0)movement.direction=0;
 return {...movement,gravity:t.gravity,jump:!active&&input.jump};
}
export function hellLaunch(r,old){
 r.troll.headLaunch=old.grounded?s.questions.find(b=>feetOn(old,b))?.id:undefined;
}
export function canRecoverHellSign(r){
 const x=r.player.x,t=r.troll;
 return x>=3490&&x<s.pit.left&&!t.drag.bridge&&(t.drag.x+t.drag.w<x-120||t.drag.x>=s.pit.right);
}
export function canOpenHellExit(r){
 return r.troll.combat.finished&&!r.troll.open&&Math.abs(r.player.x-s.exit.x)<74;
}
function openHellExit(r){
 if(!canOpenHellExit(r))return;
 r.troll.open=true;r.troll.openAt=r.sceneTime;
 r.message='真门正在打开。靠近门即可通关。';
}
export function hellEvent(r,e,view){
 if(r.phase!=='playing'||r.hellTraining||r.troll.combat.heart)return;
 const t=r.troll,point=B(e.x,e.y,1,1);
 if(e.type==='sign-recover'&&canRecoverHellSign(r)){
  Object.assign(t.drag,{x:3540,y:66});
  r.message='把遗落的告示牌取回来了。';
  return;
 }
 if(e.type==='click'||e.type==='place'){
  const original=e.x>=view.x-1&&e.x<=view.x+view.width+1&&e.y>=view.y-1&&e.y<=view.y+view.height+33;
  if(!original){
   if(e.type==='place'&&t.selected==='sign')t.selected=null;
   return;
  }
 }
 if(e.type==='click'){
  if(!t.drag.bridge&&overlap(point,t.drag)){t.selected='sign';return;}
  if(r.player.x>=s.gravityZone[0]&&r.player.x<s.gravityZone[1]){
   t.gravity*=-1;r.player.vy=0;return;
  }
  if(overlap(point,s.exit)){openHellExit(r);return;}
  if(overlap(point,s.roofLever)&&Math.abs(r.player.x-s.roofLever.x)<38)t.roofOn=true;
 }
 if(e.type==='place'&&t.selected==='sign'){
  t.selected=null;
  if(!Number.isFinite(e.x)||!Number.isFinite(e.y))return;
  const x=limit(e.x-t.drag.w/2,0,s.right-t.drag.w);
  if(e.x>=s.pit.left&&e.x<=s.pit.right&&Math.abs(e.y-s.pit.top)<34&&Math.abs(r.player.x-s.pit.left)<80){
   Object.assign(t.drag,{x:(s.pit.left+s.pit.right-t.drag.w)/2,y:s.pit.top,bridge:true});
   r.message='牌子卡稳了。跳到牌面，再跨最后一口。';
  }else Object.assign(t.drag,{x,y:limit(e.y,9,135)});
 }
}
export function hellLevers(r){
 const supports=hellSolids(r);
 return s.levers.flatMap(l=>{
  if(!l.board)return [l];
  const support=supports.find(b=>b.id===l.board);
  if(!support)return [];
  const offset=limit(l.offset??l.x,0,support.w-l.w);
  return [{...l,x:support.x+offset,y:support.y-l.h,ready:l.activateAt===undefined||support.x>=l.activateAt}];
 });
}
function volleyPhase(t,group,time){
 const start=t.at[group.leverId??group.id];
 if(start===undefined)return Infinity;
 return (time-start)%group.period;
}
function crossfireHazards(r,out){
 const t=r.troll,p=r.player;
 for(const group of s.crossfire){
  if(Math.abs(p.x-group.origin)>249)continue;
  const phase=volleyPhase(t,group,r.sceneTime);
  for(const [i,[delay,offset,y,vx,vy,locked]] of group.lanes.entries()){
   const id=group.id+'-'+i,age=phase-delay;
   if(age<-.30||age>.97)continue;
   const x=locked?(t.at[id+'-lock']??group.origin):group.origin+offset;
   if(age<0){
    out.push({...B(x,y,8,8),type:'bolt',warning:true,windup:.30,progress:1+age/.30,id,vx,vy,emitter:true,aimAt:locked?148:undefined});
    continue;
   }
   out.push({...B(x,y,8,8),type:'emitter',warning:true,id:id+'-emitter'});
   out.push({...B(x+vx*age,y+vy*age,8,8),type:'bolt',id,vx,vy});
  }
 }
}
export function hellHazards(r){
 const t=r.troll,time=r.sceneTime,out=combatHazards(r);
 if(r.hellTraining)return out;
 crossfireHazards(r,out);
 for(const b of s.boards){
  const age=time-(t.at[b.id]??Infinity),land=time-(t.at[b.id+'-land']??Infinity);
  if(b.kind==='spike'&&land>=0&&land<1.45)out.push({...B(b.x+5,b.y-10,b.w-5,10),type:'spike',warning:land<.48,progress:Math.min(1,land/.48),mechanical:true,id:b.id});
  if(b.kind==='drop'){
   const fall=(age,delay,x)=>{if(age>=0&&age<delay+.55)out.push({...B(x,age<delay?b.y-10:b.y-54+(age-delay)*196,14,10),type:'spike',warning:age<delay,progress:Math.min(1,age/delay),falling:true,id:b.id});};
   fall(age,.42,b.x+b.w-9);
   fall(land-.11,.29,t.at[b.id+'-target']??b.x);
  }
 }
 if(!t.roofOn)out.push({...s.roofSpikes,type:'spike'});
 for(const f of t.fakeFlags){
  const age=time-(t.at[f.id]??Infinity);
  if(f.kind==='sink'&&age>=0&&age<1.5)out.push({...B(f.x-5,f.y-10,20,10),type:'spike',warning:age<.44,progress:Math.min(1,age/.44),mechanical:true,id:f.id});
  if(f.kind==='cheer'&&age>=0&&age<.96)out.push({...B(f.x-5,age<.47?f.y-10:f.y-74+(age-.47)*180,20,12),type:age<.47?'spike':'poop',warning:age<.47,id:f.id});
 }
 for(const cloud of s.rain){
  const age=time-(t.at[cloud.id]??Infinity);
  for(const [delay,offset] of [[0,0],[.38,20]]){
   const a=age-delay;
   if(a>=0&&a<1.15)out.push({...B(cloud.x+offset,a<.35?147:cloud.y+(a-.35)*186,13,12),type:a<.35?'spike':'poop',warning:a<.35,progress:Math.min(1,a/.35),cloudDrop:true,id:cloud.id});
  }
 }
 const age=time-(t.at.doorAmbush??Infinity);
 if(age>=.42&&age<1.48){
  const progress=motion(age-.42,.39,.12,.51);
  out.push({...B(s.doorAmbush.home-(s.doorAmbush.home-s.doorAmbush.end)*progress,134,18,26),type:'door',id:'hell-false-door'});
 }
 return out;
}
export function tickHell(r,dt,old,levers){
 const t=r.troll,p=r.player,time=r.sceneTime,section=hellSection(p.x);
 if(r.hellTraining)return;
 patrolArmour(r);
 if(p.x>=6460&&t.size==='big'){p.y+=p.h-17;p.h=17;p.w=12;t.size='normal';}
 if(section!==t.hellSection){t.hellSection=section;r.message=s.markers[section].hint;}
 for(const l of levers){
  if(l.ready===false||!overlap(p,l)||t.used[l.id])continue;
  t.used[l.id]=true;t.at[l.id]=time;t.reverse=!t.reverse;
  r.message=t.reverse?'拉杆拨动 · 左右对调':'拉杆拨动 · 左右正常';
 }
 for(const guard of s.guards){
  if(Math.abs(guard.x-p.x)<=150&&t.at[guard.id]===undefined){
   t.at[guard.id]=time;
   t.monsters.push({...guard});
  }
 }
 for(const group of s.crossfire){
  if(!group.leverId&&p.x>=group.trigger&&p.x<group.origin+75)t.at[group.id]??=time;
  if(Math.abs(p.x-group.origin)>249)continue;
  const phase=volleyPhase(t,group,time);
  for(const [i,[delay,,,,,locked]] of group.lanes.entries()){
   if(!locked)continue;
   const id=group.id+'-'+i;
   if(phase<delay-.30)delete t.at[id+'-lock'];
   else if(phase<delay)t.at[id+'-lock']??=limit(p.x+3,group.origin-48,group.origin+55);
  }
 }
 const solids=hellSolids(r);
 for(const b of s.boards){
  if(p.x+p.w>b.x-22&&p.x<b.x+b.w)t.at[b.id]??=time;
  const surface=solids.find(a=>a.id===b.id);
  if(surface&&feetOn(p,surface)&&t.at[b.id+'-land']===undefined){
   t.at[b.id+'-land']=time;
   if(b.kind==='drop')t.at[b.id+'-target']=limit(p.x-2,b.x,b.x+b.w-14);
  }
 }
 for(const f of t.fakeFlags){
  if(f.kind==='retreat'){
   if(p.x<f.x&&f.x-p.x<35&&Math.abs(p.y+p.h-f.y)<14)f.x=Math.min(f.origin+27,f.x+105*dt);
  }else if(p.grounded&&Math.abs(p.x+5-f.x)<14&&Math.abs(p.y+p.h-f.y)<.2&&t.at[f.id]===undefined){
   t.at[f.id]=time;r.message=f.kind==='cheer'?'这面旗怎么在撒彩纸？':'旗座亮了。脚下有动静！';
  }
 }
 if(p.x>s.chase.from&&p.x<s.chase.to&&!t.king&&!t.at.chased)t.king={...B(s.chase.from-225,128,52,32)};
 if(t.king){
  t.king.x+=(t.king.x<s.chase.from+63?89:106)*dt;
  if(t.king.x>s.chase.to){t.king=null;t.at.chased=time;}
 }
 if(overlap(p,s.cap)&&t.size!=='big'&&p.x>old.x){
  const y=p.y+p.h;t.size='big';t.hellMushrooms=(t.hellMushrooms??0)+1;p.h=35;p.w=24;p.y=y-p.h;r.message='变大了。可以清理史莱姆。';
 }
 if(t.size==='big'&&overlap(p,s.uncap)){
  const y=p.y+p.h;t.size='normal';t.hellMushrooms=(t.hellMushrooms??0)+1;p.h=17;p.w=12;p.y=y-p.h;r.message='恢复原来的身高。';
 }
 for(const cloud of s.rain)if(p.x>cloud.trigger)t.at[cloud.id]??=time;
 if(overlap(p,s.roofLever))t.roofOn=true;
 if(t.roofOn&&feetOn(p,solids.find(b=>b.id==='hell-roof-lift')))t.at.roofRide??=time;
 if(t.roofOn&&p.grounded&&p.x>=3430&&p.x<3442&&p.y+p.h<=45){
  if(!t.roofDone)r.message='从屋顶绕过来了。门已经留在下面。';
  t.roofDone=true;Object.assign(t.roofDoor,s.roofDoor);
 }
 const door=t.roofDoor;
 if(!t.roofDone&&p.y>104&&p.x<door.x&&door.x-p.x-p.w<65&&p.x>old.x)door.x=Math.min(door.edge,door.x+(p.x-old.x)*1.07);
 if(!t.roofDone&&door.x>=door.edge)door.y=Math.min(270,door.y+190*dt);
 if(p.x>s.doorAmbush.from){
  t.at.doorAmbush??=time;
  if(time-t.at.doorAmbush>1.55)t.at.doorReady??=time;
 }
}
export function hellExit(r){return r.troll.combat.finished&&r.troll.open&&r.sceneTime-r.troll.openAt>.36&&overlap(r.player,s.exit);}
