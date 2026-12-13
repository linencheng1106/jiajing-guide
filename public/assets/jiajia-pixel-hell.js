const B=(x,y,w,h=8)=>({x,y,w,h});
const F=(x,w,y=160)=>B(x,y,w,80);
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const feetOn=(p,b)=>p.grounded&&p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
const motion=(age,rise,hold,fall)=>Math.max(0,Math.min(1,age/rise,(rise+hold+fall-age)/fall));

export const hellScene={
 id:'hell-1',name:'开发者的最后一次加班',number:51,troll:51,hell:true,theme:'sky',start:[10,160],
 platforms:[],hidden:[],traps:[],signs:[],checkpoints:[],spikes:[],levers:[],boards:[],fakeFlags:[],markers:[],
 right:6480,bottom:226,exit:B(6440,134,18,26),
 intro:'地狱挑战 · 死亡后告示牌仍会留在原位。',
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

section(0,'低顶入场','低顶会截断跳跃。先站稳，看到拨杆的方向提示再跳。');
P(F(-32,182),F(263,177));
step(167,146,25);step(209,133,30);P(B(264,99,66,9));
spike(87,150,11);spike(281,152,10,8);spike(341,150,13);spike(393,150,11);
lever(1,315,126,34);

section(440,'七板连跳','板子会换落点。落刺的黄线钉住那一刻的位置，听见拨杆声时记得换键。');
P(F(440,54),F(838,42));
board('hell-slide','slide',512,143,27);
board('hell-sink','sink',552,126,27);
board('hell-pop','spike',594,145,33);
board('hell-crack','crumble',642,124,31);
board('hell-lift','lift',688,144,29);
board('hell-target','drop',733,120,35);
board('hell-narrow','retract',785,143,30);
lever(2,658,87,36);lever(3,807,103,40);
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
lever(6,1500,99,24);lever(7,1610,119,41);
step(1375,125,34);step(1416,112,29);lever(12,1431,91,21);

section(1760,'重力回廊','进入回廊后自动前进。跳跃键或点画面换边，过末段地刺后落回地面。');
P(F(1760,440),B(1800,64,110,8),B(1910,83,140,10),B(2050,105,150,10));
spike(1827,149,27,11);spike(1886,72,20,10,true);spike(1950,150,32);spike(2023,93,15,10,true);
spike(2078,150,36);spike(2142,115,14,10,true);spike(2177,150,12);
s.gravityZone=[1805,2192];
flag('hell-rest-3',2208);

section(2200,'蘑菇与限高','大蘑菇能清史莱姆。想保持原样，就从问号砖上跳起来顶砖。左边有恢复身高的蘑菇。');
P(F(2200,440),B(2362,112,190,9),B(2552,112,36,23));
step(2286,143,28);step(2335,131,23);
s.hidden.push({...B(2260,89,22,8),id:'hell-head-a',launchFrom:'hell-question-a'},
 {...B(2342,71,23,8),id:'hell-head-b',launchFrom:'hell-question-b'});
s.questions=[{...B(2255,132,23),id:'hell-question-a'},{...B(2337,108,24),id:'hell-question-b'}];
s.cap=B(2234,148,12,12);s.uncap=B(2209,148,12,12);
s.swarm=[[2400,51],[2455,-69],[2485,54]].map(([x,vx])=>({...B(x,146,19,14),vx,vy:0,grounded:true,alive:true,left:2375,right:2519}));
spike(2412,149,15,11);spike(2514,149,14,11);flag('hell-rest-4',2620);

section(2640,'云雨换乘','撑过第一波再换板。拨杆改变珈珈方向，平台本身继续原来的路线。');
P(F(2640,114),F(2960,120));
step(2798,145,24);step(2890,128,30);
board('hell-ferry-a','ferry',2758,146,36,{distance:41,rate:27});
board('hell-ferry-b','ferry',2832,129,39,{distance:62,rate:33});
s.levers.push({...B(19,0,8,27),id:'hell-lever-8',board:'hell-ferry-a',activateAt:2776});
lever(9,2898,99,29);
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
lever(10,4030,91,52);lever(11,4122,99,43);lever(13,4207,113,29);
board('hell-final-target','drop',4254,130,22,{solid:false});
spike(4300,151,12,9);
// The exit fake-out follows the relay, so clearing the original triple lever is only the first leg.
P(F(4447,120),F(4739,132),F(5019,109),F(5265,121),F(5547,132),F(5834,146),F(6102,378));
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
board('hell-relay-landing','drop',5510,146,30);
spike(5602,150,13);spike(5658,150,12);
step(5680,143,29);
board('hell-relay-switchback','slide',5729,127,25);
board('hell-relay-last-crack','crumble',5780,140,35);
spike(5876,150,13);spike(5929,150,11);
board('hell-relay-last-narrow','retract',5991,140,32);
step(6041,123,34);
spike(6163,150,12);spike(6217,151,12,9);spike(6274,150,13);spike(6322,151,13,9);
s.doorAmbush={from:6335,home:6430,end:6360};

export function hellSection(x){return Math.max(0,s.markers.findLastIndex(m=>m.x<=x));}

export function resetHell(r,prior){
 const saved=r.checkpoint?.hell;
 const t=r.troll;
 t.reverse=Boolean(saved?.reverse);
 for(const head of saved?.heads||[])r.revealed.add(head);
 t.drag={...(prior?.drag??saved?.sign??s.sign)};
 t.roofDone=Boolean(saved?.roofDone);
 t.roofOn=t.roofDone;
 t.roofDoor={...s.roofDoor};
 t.monsters=r.player.x<2640?s.swarm.map(m=>({...m})):[];
 t.used={...saved?.used};
 t.hellSection=hellSection(r.player.x);
 t.fakeFlags=s.fakeFlags.map(f=>({...f,origin:f.x}));
}
export function hellSave(r){
 return {reverse:r.troll.reverse,roofDone:r.troll.roofDone,used:{...r.troll.used},sign:{...r.troll.drag},heads:[...r.revealed].filter(id=>id.startsWith('hell-head-'))};
}
export function hellSolids(r){
 const t=r.troll,time=r.sceneTime,out=[];
 for(const b of s.boards){
  if(b.solid===false)continue;
  const age=time-(t.at[b.id]??Infinity);
  const landed=time-(t.at[b.id+'-land']??Infinity);
  let {x,y,w}=b;
  if(b.kind==='ferry'){
   const transit=b.distance/b.rate;
   y+=Math.sin(time*1.4)*3;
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
 if(!t.roofDone)out.push(s.roofBarrier);
 if(t.size==='big')out.push({...B(2552,135,36,25),id:'hell-big-block'});
 if(r.player.x<2588&&!(r.revealed.has('hell-head-a')&&r.revealed.has('hell-head-b')))out.push({...B(2563,51,9,109),id:'hell-head-gate',kind:'iron'});
 for(const question of s.questions)out.push(question);
 return out;
}
export function hellControl(r,input){
 const p=r.player,t=r.troll;
 const active=p.x>=s.gravityZone[0]&&p.x<s.gravityZone[1];
 if(active&&input.jump){t.gravity*=-1;p.vy=0;}
 if(!active)t.gravity=1;
 let direction=active?1:input.direction*(t.reverse?-1:1);
 // The service ladder returns the player from the mistaken giant route without forcing a death.
 if(t.size==='big'&&p.x>=2540&&direction>0)direction=0;
 return {direction,gravity:t.gravity,jump:!active&&input.jump,speed:86};
}
export function hellLaunch(r,old){
 r.troll.headLaunch=old.grounded?s.questions.find(b=>feetOn(old,b))?.id:undefined;
}
export function hellEvent(r,e,view){
 const t=r.troll,point=B(e.x,e.y,1,1);
 if(e.type==='sign-recover'&&r.player.x>=3490&&r.player.x<3570&&!t.drag.bridge&&t.drag.x+t.drag.w<r.player.x-120){
  Object.assign(t.drag,{x:3540,y:66});
  r.message='把遗落的告示牌取回来了。';
  return;
 }
 if((e.type==='click'||e.type==='place')&&(e.x<view.x||e.x>view.x+view.width||e.y<view.y||e.y>view.y+view.height))return;
 if(e.type==='click'){
  if(!t.drag.bridge&&overlap(point,t.drag)){t.selected='sign';return;}
  if(r.player.x>=s.gravityZone[0]&&r.player.x<s.gravityZone[1]){
   t.gravity*=-1;r.player.vy=0;return;
  }
  if(t.at.doorReady!==undefined&&overlap(point,s.exit)&&Math.abs(r.player.x-s.exit.x)<74){
   t.open=true;t.openAt??=r.sceneTime;return;
  }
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
export function hellHazards(r){
 const t=r.troll,time=r.sceneTime,out=[];
 for(const b of s.boards){
  const age=time-(t.at[b.id]??Infinity),land=time-(t.at[b.id+'-land']??Infinity);
  if(b.kind==='spike'&&land>=0&&land<1.45)out.push({...B(b.x+5,b.y-10,b.w-5,10),type:'spike',warning:land<.48,id:b.id});
  if(b.kind==='drop'){
   const fall=(age,delay,x)=>{if(age>=0&&age<delay+.55)out.push({...B(x,age<delay?b.y-10:b.y-54+(age-delay)*196,14,10),type:'spike',warning:age<delay,id:b.id});};
   fall(age,.42,b.x+b.w-9);
   fall(land-.11,.29,t.at[b.id+'-target']??b.x);
  }
 }
 if(!t.roofOn)out.push({...s.roofSpikes,type:'spike'});
 for(const f of t.fakeFlags){
  const age=time-(t.at[f.id]??Infinity);
  if(f.kind==='sink'&&age>=0&&age<1.5)out.push({...B(f.x-5,f.y-10,20,10),type:'spike',warning:age<.44,id:f.id});
  if(f.kind==='cheer'&&age>=0&&age<.96)out.push({...B(f.x-5,age<.47?f.y-10:f.y-74+(age-.47)*180,20,12),type:age<.47?'spike':'poop',warning:age<.47,id:f.id});
 }
 for(const cloud of s.rain){
  const age=time-(t.at[cloud.id]??Infinity);
  for(const [delay,offset] of [[0,0],[.38,20]]){
   const a=age-delay;
   if(a>=0&&a<1.15)out.push({...B(cloud.x+offset,a<.35?147:cloud.y+(a-.35)*186,13,12),type:a<.35?'spike':'poop',warning:a<.35,id:cloud.id});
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
 if(section!==t.hellSection){t.hellSection=section;r.message=s.markers[section].hint;}
 for(const l of levers){
  if(l.ready===false||!overlap(p,l)||t.used[l.id])continue;
  t.used[l.id]=true;t.at[l.id]=time;t.reverse=!t.reverse;
  r.message=t.reverse?'拉杆拨动 · 左右对调':'拉杆拨动 · 左右正常';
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
 if(p.x>s.chase.from&&p.x<s.chase.to&&!t.king&&!t.at.chased)t.king={...B(s.chase.from-155,128,52,32)};
 if(t.king){
  t.king.x+=(t.king.x<s.chase.from+63?87:102)*dt;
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
export function hellExit(r){return r.troll.open&&r.sceneTime-r.troll.openAt>.36&&overlap(r.player,s.exit);}
