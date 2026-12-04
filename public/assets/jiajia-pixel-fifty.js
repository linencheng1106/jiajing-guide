import {compose,comboSolids,comboHazards,comboTick} from './jiajia-pixel-combinations.js';
// Fixed-step, replayable action rooms. Coordinates are world units.
const B=(x,y,w,h=9)=>({x,y,w,h});
const F=(x,w,y=160)=>B(x,y,w,80);
const titles=['先正常跳一下','头顶有点东西','草丛很无辜','出口需要礼貌','欢迎领取惊喜','地下有人吗','左边是右边','吃了就无敌','小到走不动','第一次毕业失败','先把地图背下来','远在天边，近在眼前','脚下都是我','拉一下就知道了','从天而降的礼物','可爱，但会撞你','最后一块有意见','请原路返回','板子会躲人','门先来找你','不踩板子才稳','伞架又记仇了','顶出来也不归你','天花板在松动','云今天吃坏了','它跟你一起跳','云不装了','谁最帅','谢谢游玩，先别走','大王堵在门口','上去容易下来难','门怎么越走越远','借你一具史莱姆','写着陷阱的陷阱','提示自己冲过来了','看着能跳出来','不是吧你真跳啊','云上没有地板','刚存上就没了','别停，大王来了','今天只用一个键','世界倒过来了','暂停也要加班','三块板子三个脾气','它突然不按路线走','成功早了一秒','检查点会搬家','影子替地板请假','最后一次相信云','LEC真的做完了吗'];
const hints=['桥撑不了几步，提前起跳。后面还有抬高的落点。','头顶的砖，先碰一下再想办法。','草丛伸完懒腰才适合经过。','门也要先敲。点一下试试。','问号有时只是想把你留下。','往前骗一下，马上回来。','今天A和D换了座位。','长高很好，除非门很矮。','小小的身体，大大的通勤时间。别吃。','高处看脚下，门前别贪最后一步。','先记住落点，灯要下班了。','这块牌子拿下来，字也能垫脚。','R会留下刚才的你。多几位珈珈一起搭台阶。','拉杆碰过之后，左右就换了。','云送的礼物，别用头接。','它头顶比较软。下降时踩。','最后一次跳，试试早点起跳。','既然前面走不了，不如回头。','先把板子吓跑，再踩它停下来的位置。','门来了先躲；门走了再等。','空白也能站。最后一格可不这么想。','跳着前探，回撤，再前探。','顶出来不代表归你。别踩。','屋顶的刺也想下来散步。','左右躲，找空隙；不是所有礼物都要收。','它学动作，可没学会看地形。','云长刺的时候，先换一层。','答案就在说话的人这里。','告示牌挡着的，可能正是出口。','门上方有位子，先让大王过去。','电梯到顶是刺，提前下车。','拉杆清掉顶刺，从屋顶绕到门右边。','让它跟你跳到刺上，再借它的背。','上面写得很清楚：陷阱。','场内那个是假提示。真的我在这里。','坑能下，不一定能上。','先向左看看。右边那条路也有纪念品。','云边缘不比地面宽，别贪步子。','这面旗没打算存你的档。','别等大王，跑。','空格或点画面，天花板和地板换着用。','整个世界倒过来了，按屏幕方向走。','这里的暂停在摸鱼。把按钮搬过来。Esc才真停。','一块躲你，一块扎你，一块等你踩碎。','它会忽然掉头，头顶还是老位置。','彩纸没落完，先别庆祝。','跳到旗子后面，别追着跑。','前几块踩过就消失，别回头。最后一块会下沉，早点离开。','先过冲刺云，再过落刺，最后躲一小段弹幕。','这次真结束。先别急着信我。'];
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
 if(n===31||n===32){s.platforms=[F(-32,155),F(245,107),B(200,55,47),B(100,-15,220)];s.bottom=240}
 if(n===32)s.platforms=[F(-32,155),F(245,107),B(200,55,47),B(100,-15,32),B(190,-15,130)];
 if(n===30){s.platforms=[F(-32,170),B(168,140,30),F(220,110),B(355,136,32),F(415,130),B(570,141,30),F(625,130),B(780,138,28),F(833,147),B(887,125,48)];s.hidden=[{...B(587,109,16,7),id:'chase-head'}];s.route=[[182,140],[260,160],[370,136],[450,160],[585,141],[670,160],[794,138],[855,160]];}
 if(n===33)s.platforms=[F(-32,150),B(118,160,126,30),F(244,108)];
 if(n===41){s.platforms=[F(-32,384),B(-32,12,384,8)];s.start=[10,160]}
 if(n===42)s.flipped=true;
 if(n===37){s.exit.x=-27;}
 if(n===43)s.platforms=[F(-32,100),F(230,122)];
 return compose(s);
 })}
export const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const on=(p,b)=>p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;
export function resetTroll(r,s,preserve=false){
 const corpses=preserve&&s.troll===13?r.troll?.corpses||[]:[];
 r.troll={corpses,at:{},broken:[],monsters:[],shots:[],open:false,flag:false,door:{...s.exit},drag:null,selected:null,gravity:1,reverse:s.troll===7,oldJump:false,phase:0};
 const t=r.troll,n=s.troll;
 if([12,29,43,50].includes(n))t.drag={...B(n===29?s.exit.x-27:138,n===29?80:35,n===29?48:(n===12||n===50)?125:65,n===29?80:12),id:'sign',text:n===12?'很多时候，道具远在天边近在眼前':n===29?'谢谢游玩！本关尚未完成，敬请期待！':n===43?'暂停':'这次真的谢谢游玩'};
 if([16,8,26,33,45].includes(n))t.monsters=[{...B(n===33?35:160,148,n===33?45:18,12),vx:23,vy:0,alive:true,copy:n===26||n===33}];
 if(n===8)t.monsters=[160,265,420,570,620].map((x,i)=>({...B(x,148,18,12),vx:i%2?-32:27,vy:0,alive:true}));
 for(const m of t.monsters){const floor=[...s.platforms,...comboSolids(r,s)].filter(b=>m.x<b.x+b.w&&m.x+m.w>b.x).sort((a,b)=>a.y-b.y)[0];if(floor){m.x=Math.max(floor.x,Math.min(floor.x+floor.w-m.w,m.x));m.y=floor.y-m.h;m.grounded=true;m.left=floor.x;m.right=floor.x+floor.w-m.w;}}
 if(n===30||n===40||n===50)t.king={...B(-90,128,58,32),vx:n===40?66:58};
 if(n===20||n===50)t.fake={...s.exit,smile:true};
 if(n===34||n===35)t.falling={...B(n===34?140:-90,n===34?20:100,n===34?90:65,17),text:n===34?'陷阱':'开发者的提示'};
 if(n===43)t.drag=null;
 if(n===47)t.flagBox=B(175,140,12,20);
}
function once(t,key,time){if(t.at[key]===undefined)t.at[key]=time;return time-t.at[key]}
export function trollSolids(r,s){
 const n=s.troll,t=r.troll,time=r.sceneTime,p=r.player,out=[];
 if(!t)return out;
 out.push(...comboSolids(r,s));
 if(t.drag)out.push({...t.drag,oneway:true});
 for(const [i,b] of t.corpses.entries())out.push({...b,id:'corpse-'+i,corpse:true,oneway:true});
 for(const m of t.monsters)if(!m.alive&&n===33)out.push({...m,id:'slime-corpse',y:m.y+m.h-4,h:4,oneway:true});
 if([11,17,19,21,37,38,44,48,49].includes(n)){
  const end=s.right-110;
  for(const [k,base] of stepBodies(s).entries()){
   const {x}=base;let {y,w}=base,xx=x;
   const age=time-(t.at['p'+k]??Infinity);
   if(n===19&&k<stepBodies(s).length-1||n===44&&k===0){const shift=age<0?0:age<.12?age/.12:age<.8?1:age<1.3?1-(age-.8)/.5:0;if(k%3===0)xx-=29*shift;else if(k%3===1)xx+=31*shift;else y-=28*shift;}
   if(n===48&&k===stepBodies(s).length-1)y+=Math.min(22,Math.max(0,time-(t.at['land'+k]??Infinity)-.12)*100);
   if(n===21){if(x+48<end){if(x+96>=end)continue;xx=x+27;w=21}else w=27}
   if(t.broken.includes(k))continue;
   out.push({...B(xx,y,w),id:'p'+k,oneway:true,cloud:[38,49].includes(n),crack:age>0});
  }
 }
 if(t.head&&r.revealed.has(t.head.id))out.push(t.head);
 if(n===31||n===32||n===50)for(let i=0;i<4;i++)out.push({...B(142,165-((time*28+i*43)%195),43,8),id:'lift'+i,oneway:true});

 if(n===23&&r.revealed.has('fragile-head')&&!t.broken.includes('head'))out.push(s.hidden[0]);
 if(n===5&&t.cage){const c=t.cage;out.push({...B(c.x-5,c.y-5,c.w+10,5),id:'cage-top'},{...B(c.x-5,c.y+c.h,c.w+10,5),id:'cage-floor'},{...B(c.x-5,c.y,5,c.h),id:'cage-left'},{...B(c.x+c.w,c.y,5,c.h),id:'cage-right'});}
 if((n===8)&&!t.open)out.push({...B(709,98,28,40),id:'low-tunnel'});
 if(n===26)out.push({...B(130,120,35),id:'copy-low'},{...B(210,97,28),id:'copy-high'});
 if(n===33)out.push({...B(98,125,28),id:'slime-step'});
 if(n===34&&t.at.fall!==undefined&&t.falling.y>=143)out.push({...t.falling,id:'fallen-sign',oneway:true});
 if(n===35&&t.falling.x>=170)out.push({...t.falling,oneway:true});
 if(n===36&&r.revealed.has('prison'))out.push(s.hidden[0]);
 if(n===41){}
 if(n===46&&t.at.confetti!==undefined&&time-t.at.confetti>3)t.open=true;
 return out;
}
export function trollHazards(r,s){
 const n=s.troll,t=r.troll,time=r.sceneTime,out=[];
 if(!t)return out;
 out.push(...comboHazards(r,s));
 const spike=(x,y,w,h=10)=>out.push({...B(x,y,w,h),type:'spike'});
 if(n===7){spike(15,150,14);if(t.at.restored!==undefined&&time-t.at.restored>.05)spike(449,150,12);}
 if(n===3)for(const b of bushBodies(s,r)){const age=time-(t.at['b'+b.x]??Infinity);if(age>.16&&age<.75)spike(b.x,b.y-14,b.w,14)}
 if(n===6){const a=time-(t.at.pop??Infinity);if(a>=0&&a<1.1)out.push({...B(128,190-Math.sin(Math.min(1,a/.5)*Math.PI/2)*70,18,55),type:'pop'})}
 if(n===24||n===40||n===49)for(let k=0;k<(n===49?2:4);k++){const a=time-(t.at['roof'+k]??Infinity);if(a>=0&&a<1.3)out.push({...B(n===49?330+k*115:100+k*60,25+Math.min(150,a*a*250),13,17),type:'spike'})}
 if(n===31||n===32||n===50){if(!t.flag)spike(132,-7,83,11)}
 if(n===33)spike(124,156,120,10);
 if(n===41){for(let k=0;k<5;k++){spike(75+k*50,k%2?20:148,18,12)}}
 if(n===39)out.push({...B(145,140,13,20),type:'flag'});
 if(n===44){for(let k=0;k<10;k++){const a=time-(t.at['spikestep'+k]??Infinity);if(k%3===1&&a>.3&&a<1.2){const b=trollSolids(r,s).find(b=>b.id==='p'+k);if(b)spike(b.x,b.y-10,b.w,10)}}}
 for(const b of t.shots)out.push({...b,type:b.kind||'poop'});
 for(const m of t.monsters)if(m.alive)out.push({...m,type:'slime',ref:m});
 if(t.king)out.push({...t.king,type:'king'});
 if(t.fake&&t.at.charge!==undefined)out.push({...t.fake,type:'door'});
 if(t.falling&&t.at.fall!==undefined&&(n===34?t.falling.y<143:t.falling.x<170))out.push({...t.falling,type:'sign'});
 if(t.cloud)out.push({...t.cloud,type:'cloud'});
 return out;
}
export function trollEvent(r,s,e){
 const t=r.troll,n=s.troll;if(!t||r.phase!=='playing')return;
 if(e.type==='lec'&&n===28){t.open=true;return}
 if(e.type==='answer'&&n===28){r.trollDeath='四个选项都很帅，可惜开发者不同意。';return}
 if(e.type==='clear'){t.corpses=[];return}
 if(e.type==='click'){
  if(n===41){t.gravity*=-1;r.player.vy=0;return}
  if(n===4&&hit(B(e.x,e.y,1,1),t.door)){t.open=true;t.openAt??=r.sceneTime;return}
  if(n===32&&hit(B(e.x,e.y,1,1),B(70,145,18,15))){t.flag=true;return}
  if(n===43&&hit(B(e.x,e.y,1,1),B(135,45,60,14))){t.drag={...B(140,95,65,12),id:'sign',text:'继续游戏'};return}
  if(t.drag&&hit(B(e.x,e.y,1,1),t.drag)){t.selected='sign';return}
 }
 if(e.type==='place'&&t.drag&&t.selected){const b={...t.drag,x:Math.max(-25,Math.min(s.right-t.drag.w,e.x-t.drag.w/2)),y:Math.max(-25,Math.min(200,e.y))};if(!hit(r.player,b)&&![...s.platforms,...trollSolids(r,s).filter(a=>a.id!=='sign'),...s.hidden.filter(a=>r.revealed.has(a.id))].some(a=>hit(a,b))){Object.assign(t.drag,b);t.selected=null;r.message='牌子放好了。';}else r.message='这里放不下。再拖一次，或点击一块空位放置。';}
}
export function trollBefore(r,s,input,dt){
 const t=r.troll,n=s.troll,p=r.player,time=r.sceneTime;
 if(n===7&&t.reverse&&p.x>=(s.restoreAt||470)){t.reverse=false;once(t,'restored',time);r.message='好消息：左右恢复正常了。就在现在。';}
 if(n===14&&p.x>90&&p.x<110)t.reverse=true;
 if(n===32&&p.x>70&&p.x<90&&p.grounded)t.flag=true;
 if(n===41&&input.jump){t.gravity*=-1;p.vy=0;}
 if(t.slamAt!==undefined)return {direction:-1,jump:false,gravity:1,speed:150};
 return {direction:n===41?1:input.direction*(t.reverse?-1:1)*(s.flipped?-1:1),jump:n===41?false:input.jump,gravity:n===41?t.gravity:1,speed:t.size==='small'?2:86};
}
export function trollTick(r,s,input,dt,old){
 const t=r.troll,n=s.troll,p=r.player,time=r.sceneTime;
 const near=(x,d=30)=>Math.abs(p.x-x)<d;
 comboTick(r,s,old);
 if(n===3)for(const b of bushBodies(s))if(near(b.x,30))once(t,'b'+b.x,time);
 if(n===6&&p.x>92)once(t,'pop',time);
 if([5,8,9].includes(n)&&r.revealed.has('question')){
  const age=once(t,'question',time);
  if(n===5&&!t.cage){t.cage={x:p.x-6,y:p.y-13,w:p.w+12,h:p.h+17};r.message='谢谢光临，包间已经锁好了。R 可以重新排队。';}
  if(n!==5&&!t.mushroomTaken){t.mushroom={...B(95+Math.min(40,age*15),95+Math.min(53,age*45),12,12)};if(hit(p,t.mushroom)){t.mushroomTaken=true;t.size=n===8?'big':'small';const feet=p.y+p.h;p.w=n===8?25:5;p.h=n===8?35:7;p.y=feet-p.h;}}
 }
 if(n===5&&t.cage){const c=t.cage;p.x=Math.max(c.x+3,Math.min(c.x+c.w-p.w-3,p.x));p.y=Math.max(c.y+11,Math.min(c.y+c.h-p.h,p.y));}
 if(n===8&&t.size==='big'&&p.grounded)t.safeGiant={x:p.x,y:p.y};
 if(n===8&&t.size==='big'&&p.y>s.bottom-10&&t.safeGiant){Object.assign(p,t.safeGiant,{vy:0});r.message='无敌归无敌，坑还是得跳。';}
 if(n===4&&!t.open&&t.slamAt===undefined&&hit(p,B(t.door.x-2,t.door.y,22,26))){t.slamAt=time;p.vy=-145;r.message='门开了，你先飞一会儿。'}
 if(t.slamAt!==undefined&&time-t.slamAt>.24)r.trollDeath='门打开了，你也飞走了。';
 if([11,17,19,21,37,38,44,48,49].includes(n))for(const b of trollSolids(r,s))if(b.id?.startsWith('p')){
  const k=Number(b.id.slice(1));if(Math.abs(p.x-b.x)<38)once(t,b.id,time);
  if(n===21&&on(p,b)&&b.w===27&&b.x+48<s.right-110)t.broken.push(k);
  if(n===48&&on(p,b))once(t,'land'+k,time);
  if(n===48&&k<stepBodies(s).length-1&&t.at['land'+k]!==undefined&&!on(p,b)&&time-t.at['land'+k]>.18)t.broken.push(k);
  if(n===44&&k%3===1&&on(p,b))once(t,'spikestep'+k,time);
  if(n===44&&k%3===2&&on(p,b)){const a=once(t,'step'+k,time);if(a>.18)t.broken.push(k)}
 }
 if(n===21)for(let x=92,k=0;x+48<s.right-110;x+=48,k++){const y=146-(k%3)*9;if(p.x<x+27&&p.x+p.w>x&&old.y+old.h<=y+1&&p.y+p.h>=y)once(t,'fakefall'+k,time);}
 if([17,19].includes(n)&&!t.head){const last=stepBodies(s).at(-1);t.head={...B(n===19?500:last.x+13,last.y-34,18,7),id:'last-head'};}
 if(n===23&&r.revealed.has('fragile-head')&&on(p,s.hidden[0])){const age=once(t,'fragileStep',time);if(age>.045){t.broken.push('head');r.message='这块砖顶得出来，站不住。';}}
 if(n===24||n===40||n===49)for(let k=0;k<(n===49?2:4);k++)if(p.x>(n===49?300+k*115:64+k*60))once(t,'roof'+k,time);
 if(n===15&&p.x>95&&t.at.poop===undefined){once(t,'poop',time);t.shots.push({...B(130,25,13,14),vx:0,vy:185})}
 if(n===25||n===38||n===49||n===41||n===50&&t.at.finale!==undefined||n===46&&t.at.confetti!==undefined){if(p.x>(n===49?430:65)){const a=once(t,'rain',time);if(a<([38,49].includes(n)?12:4)&&Math.floor(a*6)>Math.floor((a-dt)*6)){const k=Math.floor(a*6);t.shots.push({...B(([38,49,50].includes(n)?Math.max(30,p.x-70):30)+(k*71)%180,20,8,9),vx:(k%3-1)*15,vy:55+k%4*9,kind:[46,50].includes(n)?'confetti':'poop'})}}}
 for(const b of t.shots){b.x+=b.vx*dt;b.y+=b.vy*dt}t.shots=t.shots.filter(b=>b.y<230);
 if(n===27||n===49){if(p.x>85){const a=once(t,'cloud',time);t.cloud={...B(305-a*105,(n===49?60:105)+Math.sin(a*4)*18,43,18)};if(a>3)t.cloud=null}}
 for(const m of t.monsters)if(m.alive){
  if(t.size==='big'&&hit(p,m)){m.alive=false;m.knock=1;continue}
  if(n===45&&Math.abs(p.x-m.x)<55&&!m.changed){m.vx*=-2;m.changed=true}
  m.x+=(m.copy?r.direction*86:m.vx)*dt;
  if(!m.copy&&(m.x<m.left||m.x>m.right)){m.x=Math.max(m.left,Math.min(m.right,m.x));m.vx*=-1;}
  if(m.copy&&input.jump&&old.grounded&&m.grounded)m.vy=-225;
  const priorY=m.y;m.vy+=630*dt;m.y+=m.vy*dt;m.grounded=false;
  const support=[...s.platforms,...comboSolids(r,s)].filter(b=>m.x<b.x+b.w&&m.x+m.w>b.x&&priorY+m.h<=b.y+.05&&m.y+m.h>=b.y).sort((a,b)=>a.y-b.y)[0];
  if(support&&m.vy>=0){m.y=support.y-m.h;m.vy=0;m.grounded=true;if(n===33&&m.x>124&&m.x<244){m.alive=false;m.w=58;continue}}
  if(m.y>s.bottom){m.alive=false;m.fell=true;continue}
  if(hit(p,m)&&old.y+old.h<=m.y+3&&p.vy>=0){m.alive=false;p.vy=-160;r.event='bump'}
 }
 if(n===30&&p.grounded&&p.y+p.h<=125.1&&p.x>887)t.shelter=true;
 if(t.king){t.king.x+=t.king.vx*dt;if(n===30&&p.x>t.door.x-15&&p.y>120){p.x=old.x;r.message='珈珈正在找钥匙……后面好像很近了。'}}
 if(t.fake){if(p.x>t.fake.x-65){const a=once(t,'charge',time);t.fake.x-=210*dt;if(a>1.5)t.open=true}}
 if(n===20&&!t.open)t.door.y=-80;else if(n===20&&t.door.y<s.exit.y)t.door.y=Math.min(s.exit.y,t.door.y+110*dt);
 if(n===32&&p.y>100&&p.x<t.door.x&&t.door.x-p.x<55)t.door.x+=105*dt;
 if(n===32&&(t.at.doorFell!==undefined||t.door.x+t.door.w>s.right)){t.door.x=Math.min(t.door.x,s.right-7);t.door.y+=200*dt;const age=once(t,'doorFell',time);r.message='门自己跑下悬崖了。';if(age>.65)r.trollDeath='门掉下去了，这次没赶上。';}
 if((n===34||n===35)&&p.x>80){once(t,'fall',time);if(n===34)t.falling.y=Math.min(143,t.falling.y+165*dt);else t.falling.x=Math.min(170,t.falling.x+230*dt)}
 if(n===37){t.progress=Math.min(100,Math.floor(Math.max(0,p.x-70)/(s.right-180)*100));if(t.progress===100)t.achievement=true}
 if(n===46&&p.x>s.exit.x-60)once(t,'confetti',time);
 if(n===47){const floor=s.platforms.find(b=>t.flagBox.x>=b.x&&t.flagBox.x<b.x+b.w&&b.y===160);if(floor&&p.x<t.flagBox.x&&t.flagBox.x-p.x<35)t.flagBox.x=Math.min(floor.x+floor.w-t.flagBox.w,t.flagBox.x+70*dt);if(p.grounded&&p.x>t.flagBox.x&&hit(p,t.flagBox)){const surface=s.platforms.find(b=>on(p,b));if(surface){const safe=[p.x,surface.x+2,surface.x+surface.w-p.w-2].find(x=>!(s.combo||[]).some(h=>['roof','spike'].includes(h.kind)&&x<h.box.x+h.box.w&&x+p.w>h.box.x));if(safe!==undefined)r.checkpoint={id:'wheel',start:[safe,surface.y],flags:[]}}}}

 if(n===50&&p.y<80)t.usedLift=true;
 if(n===50&&p.x>286&&t.usedLift)once(t,'finale',time);
 if(n===50&&t.fake&&t.at.charge!==undefined&&time-t.at.charge>1.5)t.open=true;
 for(const h of trollHazards(r,s))if(hit(p,h)){if(t.size==='big')continue;r.trollDeath=h.type==='poop'?'这份礼物有点重量。':h.type==='flag'?'存档失败，倒下成功。':'这回看清是谁干的了。';break}
}
export function trollExit(r,s){const n=s.troll,t=r.troll;if([4,20,28,46,50].includes(n)&&!t.open)return false;if(n===4&&r.sceneTime-(t.openAt??Infinity)<.4)return false;if(n===50&&(!t.usedLift||t.at.finale===undefined||r.sceneTime-t.at.finale<2))return false;if(n===30&&(!t.shelter||t.king.x<t.door.x+20))return false;if(n===29&&hit(t.drag,t.door))return false;if(n===32&&(t.at.doorFell!==undefined||r.player.x<t.door.x))return false;return hit(r.player,t.door)}
export function trollHint(s){return s.hint||s.intro}

export function bushBodies(s,r){const surfaces=[...s.platforms,...(r?comboSolids(r,s):(s.combo||[]).filter(t=>['collapse','slide'].includes(t.kind)).map(t=>t.box))];return [98,170,233].flatMap(x=>{const b=surfaces.find(b=>x>=b.x&&x<b.x+b.w);return b?[{x,y:b.y,w:Math.min(18,b.x+b.w-x),h:7}]:[]})}
export function visibleHidden(s,r,b){return r?.revealed.has(b.id)&&!(s.troll===23&&b.id==='fragile-head'&&r.troll?.broken.includes('head'))}

export function stepBodies(s){if(s.steps)return s.steps.map(([x,y,w])=>B(x,y,w));const out=[];for(let x=92,k=0;x<s.right-110;x+=s.troll===37?37:48,k++)out.push(B(x,146-(k%3)*9,s.troll===37?15:27));return out;}
