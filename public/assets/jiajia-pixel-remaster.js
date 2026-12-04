// World units remain 384 x 216. Art and text have independent resolutions.
const tile=(id,x,y,w,h=8,kind='green')=>({id,x,y,w,h,kind,oneway:true});
const ground=(x,w,y=160)=>({x,y,w,h:180-y,kind:'stone'});
const rect=(x,y,w,h)=>({x,y,w,h});
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const on=(p,b)=>p.x+p.w>b.x&&p.x<b.x+b.w&&Math.abs(p.y+p.h-b.y)<.2;
const near=(p,x,y=160)=>Math.abs(p.x+p.w/2-x)<21&&Math.abs(p.y+p.h-y)<28;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const room=(key,number,name,start,platforms,intro)=>({id:'new-'+key,puzzle:key,number,name,start,platforms,intro,theme:['gate','sakura','study','tower'][Math.floor((number-1)/10)],exit:rect(330,134,17,26),hidden:[],traps:[],signs:[],stations:[],remastered:true});
export const remasterScenes=[
 room('imprint',3,'借过，地面要下班',[0,160],[ground(-32,117),ground(289,63)],'地面少了一块。前面的石条，真的能一直站吗？'),
 room('book',5,'书页弹起之前',[0,160],[ground(-32,137),ground(226,126,113)],'那本大书像个跷跷板。右页下面还悬着一枚铜章。'),
 room('shadow',13,'灯光画出的路',[0,160],[ground(-32,139),ground(287,65,132)],'灯照到哪里，纸上画的路就在哪里。'),
 room('wind',8,'窗外有阵借来的风',[0,160],[ground(-32,142),tile('wind-stop',157,144,28),ground(252,100,116)],'窗帘挡住了风。窗外那片叶子，被吹得好高。'),
 room('bucket',15,'雨水把屋檐抬起来',[0,160],[ground(-32,139),ground(235,117,105)],'木台下的雨桶正在接水，浮标越升越高。'),
 room('parcel',17,'快递箱，请带我一程',[0,160],[ground(-32,139),ground(286,66,146)],'箱子往返两岸。踩上去，它会把你一起送走。'),
 room('bells',19,'最后一拍不一样',[0,160],[ground(-32,126),tile('rest',170,141,28),ground(289,63)],'前两块一起升，最后一块却在往下走。'),
 room('clip',21,'等一下，桥要收回去了',[0,160],[ground(-32,137),ground(284,68,136)],'桥会从右边收回。先踩上最远能踩到的那一截。'),
 room('magnet',23,'松手，把铁板留在那里',[0,160],[ground(-32,139),ground(280,72,115)],'磁铁吸着铁板往右走。合适的位置，再按一次 E 松开。'),
 room('erase',25,'别擦掉承重的那一笔',[0,160],[ground(-32,143),ground(270,82,119)],'两条白线吊着铜章。哪一条断了，铜章才能落在坑里？'),
 room('echo',26,'跟刚才的自己借只手',[0,160],[ground(-32,292),ground(309,43,129)],'在起点录一段脚步。让影纸去右边，你回来压左边。'),
 room('plane',27,'纸飞机不是提示框',[0,160],[ground(-32,226),ground(285,67,125)],'飞机能撞断那根绳。站在画着飞机的位置放手。'),
 room('mirror',28,'镜里还有另一半路',[0,160],[ground(-32,137),tile('mirror-rest',175,131,32),ground(288,64,131)],'镜中有石阶。到中间再翻回来，后半段就接上了。'),
 room('phase',29,'把这一拍留住',[0,160],[ground(-32,143),ground(283,69,111)],'两块石台不停地升降。按 E 可以让它们停住。'),
 room('library',30,'一脚把另一排书架抬高',[0,160],[ground(-32,131),ground(292,60,96)],'踩下左书架，右边就会上升。离开之后，它还会保持一会。'),
 room('ticket',31,'钥匙，请先留在门外',[0,160],[ground(-32,292),ground(310,42)],'拿着钥匙靠近门，门反而越关越紧。把它留在门槛下呢？'),
 room('laststep',32,'桥只记你离开的方向',[0,160],[ground(-32,174),tile('memory',168,141,42),ground(289,63,143)],'石台上画着向左的脚印。桥记的是离开，不是走来的方向。'),
 room('footprints',33,'让值班员替你踩按钮',[0,160],[ground(-32,292),ground(309,43,133)],'值班员会追着响动走。铜铃下面正好有个按钮。'),
 room('lights',34,'两种颜色不能一起踩',[0,160],[ground(-32,137),tile('neutral',175,134,34),ground(287,65,128)],'青色石阶出现时，金色会消失。中间灰台不受影响。'),
 room('blank',35,'砸下来的，刚好是台阶',[0,160],[ground(-32,140),ground(266,86,111)],'头上的大箱子会掉。退开看它落稳，再决定怎么过去。'),
 room('noise',36,'请让闹钟替你跑',[0,160],[ground(-32,292),ground(309,43)],'值班员在前面。把左边的闹钟拧响，再从它身后过去。'),
 room('bus',37,'中途换乘，别坐过站',[0,160],[ground(-32,134),ground(291,61,123)],'两辆校车的轨道错开。第一辆到中站时，准备换乘。'),
 room('delay',38,'松开手，还有两秒半',[0,160],[ground(-32,384)],'踩下踏板后，门只多开两秒半。门后的石头能卡住它。'),
 room('flow',39,'这次，别跳',[0,151],[ground(-32,126,151),tile('no-jump-a',94,155,51),tile('no-jump-b',145,160,52),tile('no-jump-c',197,165,50),ground(247,105,166)],'头顶的砖连着桥。沿台阶走下去，别把桥顶收起来。'),
 room('rewrite',40,'把我们走过的路写回来',[0,160],[ground(-32,140),tile('map-rest',176,133,38),ground(288,64,116)],'把起点的路描下来。送到中间地图槽，再沿改写后的路回来盖章。'),
];
remasterScenes.find(s=>s.puzzle==='book').exit.y=87;
remasterScenes.find(s=>s.puzzle==='shadow').exit.y=106;
remasterScenes.find(s=>s.puzzle==='rewrite').exitFlag='rewritten';
remasterScenes.find(s=>s.puzzle==='footprints').platforms.push(tile('guard-observe',83,134,42),tile('guard-roof',146,111,43),tile('guard-return',216,135,37));
remasterScenes.find(s=>s.puzzle==='footprints').devices=[{id:'guard-floor',type:'static',box:rect(110,153,34,7)},{id:'guard-floor-2',type:'static',box:rect(173,153,24,7)}];
remasterScenes.find(s=>s.puzzle==='noise').platforms.push(tile('quiet-overhang',120,120,95));
remasterScenes.find(s=>s.puzzle==='flow').platforms=[ground(-32,126,151),ground(247,105,166)];
remasterScenes.find(s=>s.puzzle==='flow').devices=[{id:'flow-roof-spikes',type:'static',box:rect(95,105,150,7)}];
remasterScenes.find(s=>s.puzzle==='delay').devices=[{id:'delay-first',type:'static',box:rect(141,153,18,7)},{id:'delay-second',type:'static',box:rect(203,153,17,7)}];
for(const s of remasterScenes){const bank=s.platforms.filter(b=>b.x+b.w>=350).at(-1);s.exit.y=bank.y-26;}
export function resetAction(run){run.action={charge:0,mode:0,on:false,age:0,triggered:false,history:[],ghost:null,lastGrounded:true,lastDirection:0,beam:0};}
export function actionSolids(run,s){
 const q=run.action||{},t=run.sceneTime||0;
 switch(s.puzzle){
 case 'imprint':return [0,1,2,3].filter(i=>!q['gone'+i]).map(i=>({...tile('paper-'+i,99+i*47,156-i%2*9,34),crack:q['touch'+i]===undefined?0:.8}));
 case 'book':return [...(q.charge>=1?[{...tile('book-weight',90,151,13,15,'brick'),oneway:false}]:[]),tile('book-left',81,155+q.charge*11,37,8,'book'),tile('book-right',137,155-q.charge*40,50,8,'book'),tile('book-step',195,126,24)];
 case 'shadow':return q.on?[tile('light-a',124,145,42),tile('light-b',185,129,40),tile('light-c',242,143,34)]:[];
 case 'wind':return [];
 case 'bucket':return [tile('rain-lift',138,154-47*(.5-.5*Math.cos(t*.8)),49)];
 case 'parcel':return [tile('parcel-ride',111+(.5-.5*Math.cos(t*.8))*133,148,42,13,'book')];
 case 'bells':return [tile('beat-a',110,148-15*Math.sin(t*1.4),31),tile('beat-b',220,145+16*Math.sin(t*1.4),35)];
 case 'clip':{const a=q.triggered?Math.min(1,(t-q.start)/1.65):0;return [tile('retract-a',119,146,47),tile('retract-b',181-a*46,133,48),tile('retract-c',241-a*46,143,45)]}
 case 'magnet':return [tile('iron',q.ironX??112,139,43,9,'iron'),tile('iron-step',226,124,24)];
 case 'erase':return q.mode===1?[tile('fallen-chalk',158,Math.min(144,76+q.age*100),42,14,'brick'),tile('chalk-step',216,130,29)]:[];
 case 'echo':return q.on?[tile('echo-stair',257,144,42),tile('echo-stair-2',288,130,24)]:[];
 case 'plane':return q.on?[tile('plane-fall',225,Math.min(144,83+q.age*120),42,13,'book')]:[];
 case 'mirror':return q.mode===0?[tile('mirror-b',223,143,42)]:[tile('mirror-a',120,146,36)];
 case 'phase':{const a=q.on?q.freeze:t;return [tile('clock-a',122,146-16*Math.sin(a*1.8),40),tile('clock-b',189,131-16*Math.sin(a*1.8+.8),40),tile('clock-c',242,126,28)]}
 case 'library':return [tile('shelf-a',107,150+q.charge*10,42,9,'book'),tile('shelf-b',168,144-q.charge*25,42,9,'book'),tile('shelf-c',232,127-q.charge*24,38,9,'book')];
 case 'ticket':return [...(q.on?(q.age<.3?[{...tile('opening-gate',282,94-70*q.age/.3,7,66),oneway:false,gate:true}]:[]):[{...tile('key-gate',282,94,7,66),oneway:false,gate:true}]),...(q.on?[tile('key-bridge',258,155,54)]:[])];
 case 'laststep':return q.mode===-1?[tile('direction-bridge',209,143,82)]:[];
 case 'footprints':return q.on?[tile('guard-step',258,145,36),tile('guard-step-2',289,133,23)]:[];
 case 'lights':return q.mode===0?[tile('cyan',119,146,40,8,'cyan')]:[tile('amber',226,142,42,8,'amber')];
 case 'blank':return [tile('danger-step',q.triggered?154:154,q.triggered?Math.min(143,70+q.age*210):70,41,15,'brick'),tile('danger-step-2',211,127,33)];
 case 'noise':return q.on?[tile('guard-bridge',258,155,54)]:[];
 case 'bus':return [tile('bus-a',105+(Math.sin(t*.7)+1)*34,148,44,10,'book'),tile('bus-b',201+(Math.sin(t*.7+1.4)+1)*27,132,46,10,'book')];
 case 'delay':return q.on||q.triggered&&t-q.start<2.5?[]:[{...tile('timer-gate',249,93,7,67),oneway:false,gate:true}];
 case 'flow':return [...(q.mode===0?[tile('no-jump-a',94,155,51),tile('no-jump-b',145,160,52),tile('no-jump-c',197,165,50)]:[]),{...tile('flow-ceiling',95,112,150,6,'brick'),oneway:false}];
 case 'rewrite':return [...(q.mode===0?[]:q.mode===2?[tile('map-return-a',109,168,67),tile('map-return-b',214,160,73)]:[tile('map-go-a',109,146,67),tile('map-go-b',214,133,74)]),...(q.mode<3?[{...tile('return-stamp-gate',316,68,6,48),gate:true,oneway:false}]:[])];
 default:return [];
 }
}
export function actionTick(run,s,dt,input){
 const q=run.action,p=run.player;q.age+=dt;if((q.on||q.charge>0||q.triggered||q.mode!==0)&&!run.found.has(s.id))run.found.set(s.id,{failures:0});
 if(s.puzzle==='imprint')for(let i=0;i<4;i++){
  const b=tile('',99+i*47,156-i%2*9,34);
  if(on(p,b)&&q['touch'+i]===undefined){q['touch'+i]=run.sceneTime;run.message='石条在往下沉。下一块！'}
  if(q['touch'+i]!==undefined&&run.sceneTime-q['touch'+i]>(i===2?.32:.52))q['gone'+i]=true;
 }
 if(s.puzzle==='book'){
  if(!q.triggered&&p.x>73){q.triggered=true;q.age=0;run.message='铜章要落下来了，先退开！'}
  if(q.triggered&&q.age>.08){const old=q.charge;q.charge=Math.min(1,q.charge+dt*4);if(q.charge>old&&overlap(p,rect(90,75+old*76,13,15+(q.charge-old)*76))){run.puzzleFailure=true;run.failureCause='被下落的铜章砸到了。先后撤，再把它当台阶。';}}
 }
 if(s.puzzle==='shadow'&&input.interact&&near(p,64)){q.on=!q.on;run.message=q.on?'光照出了石阶。灯是真的，路也是真的。':'灯关了，只有画在纸上的轮廓。'}
 if(s.puzzle==='wind'){
  if(input.interact&&near(p,65)){q.on=!q.on;run.message=q.on?'窗帘拉开了。跳到风里！':'风停了。'}
  if(q.on&&!p.grounded&&p.x>100&&p.x<260){p.x+=dt*55;p.vy-=dt*210;}
 }
 if(s.puzzle==='clip'&&!q.triggered&&p.x>90){q.triggered=true;q.start=run.sceneTime;run.message='右边的桥往回缩了！'}
 if(s.puzzle==='magnet'){
  if(input.interact){q.on=!q.on;run.message=q.on?'磁铁开始吸铁板。':'松手了，铁板停在这里。'}
  if(q.on){const x=q.ironX??112,target=clamp(p.x+48,94,203);q.ironX=x+Math.sign(target-x)*Math.min(Math.abs(target-x),dt*38);}
 }
 if(s.puzzle==='erase'&&input.interact&&q.mode===0){
  if(near(p,90)&&p.x+p.w/2<100){q.mode=-1;q.age=0;run.message='承重线断了，铜章滑到坑底。R 重来，试试另一条。'}
  else if(near(p,110)){q.mode=1;q.age=0;run.message='横向止挡擦掉了。先让铜章落稳。'}
 }
 if(s.puzzle==='echo'){
  if(input.interact&&near(p,49)){q.mode=1;q.history=[];run.message='脚步录下来了，走到右边的脚印。'}
  if(q.mode===1){q.history.push({x:p.x,y:p.y});if(q.history.length>1800)q.history.shift();if(p.x>184){q.mode=2;q.ghost=0;run.message='影纸出发了。你回左边踩住踏板。'}}
  if(q.mode===2){q.ghost=Math.min(q.ghost+1,q.history.length-1);if(q.ghost===q.history.length-1&&near(p,80)){q.on=true;run.message='两边同时压住，石阶升起来了。'}}
 }
 if(s.puzzle==='plane'){
  if(input.interact&&!q.projectile&&near(p,80)){q.projectile={x:p.x+12,y:p.y+6,vx:110,vy:-85};run.message='纸飞机出发了。'}
  if(q.projectile){const a=q.projectile;a.x+=a.vx*dt;a.vy+=dt*80;a.y+=a.vy*dt;if(overlap(rect(a.x,a.y,8,5),rect(222,95,18,24))){q.on=true;q.age=0;q.projectile=null;run.message='绳子断了！让箱子先落稳。'}else if(a.x>290||a.y>175){q.projectile=null;run.message='没撞到绳。回飞机标记的位置再试。'}}
 }
 if(s.puzzle==='mirror'||s.puzzle==='lights'){if(input.interact&&p.grounded){q.mode=1-q.mode;run.message=q.mode?'金色／镜中那半条路出现了。':'青色／实景那半条路出现了。'}}
 if(s.puzzle==='phase'&&input.interact){q.on=!q.on;q.freeze=run.sceneTime;run.message=q.on?'机关停在这一拍。':'机关恢复运动。'}
 if(s.puzzle==='library'){if(on(p,actionSolids(run,s)[0]))q.charge=Math.min(1,q.charge+dt*1.3);else q.charge=Math.max(0,q.charge-dt*.065)}
 if(s.puzzle==='ticket'){
  if(!q.key&&near(p,134)){q.key=true;run.message='钥匙拿到了，门却关得更紧了。'}
  if(q.key&&input.interact&&near(p,269)){q.on=true;q.key=false;q.age=0;run.message='钥匙卡住了门槛，门撑开了！'}
 }
 if(s.puzzle==='laststep'){if(q.mode!==-1&&q.lastGrounded&&!p.grounded&&q.lastX>160)q.mode=Math.sign(input.direction);q.lastGrounded=p.grounded;q.lastX=p.x}
 if(s.puzzle==='footprints'||s.puzzle==='noise'){
  q.robotX??=s.puzzle==='noise'?235:162;
  if(input.interact&&near(p,60)){q.on=true;q.target=s.puzzle==='noise'?55:232;run.message=s.puzzle==='noise'?'闹钟响了，值班员往回跑。':'铜铃滚到了按钮旁。'}
  const target=q.target??(Math.abs(input.direction)>.1?p.x: q.robotX);q.robotX+=Math.sign(target-q.robotX)*Math.min(Math.abs(target-q.robotX),dt*(q.on?55:32));
  if(overlap(p,rect(q.robotX,143,12,17))){run.puzzleFailure=true;run.failureCause='撞到值班员了。先用响动把它引开。';}
  if(s.puzzle==='footprints')q.on=!!q.target&&Math.abs(q.robotX-232)<5;
 }
 if(s.puzzle==='blank'&&!q.triggered&&p.x>82){q.triggered=true;q.age=0;run.message='箱子要落下来了，先退！'}
 if(s.puzzle==='delay'){
  if(!q.triggered&&near(p,80)){q.triggered=true;q.start=run.sceneTime;run.message='踏板松开后，门只多开两秒半。'}
  if(q.triggered&&p.x>265)q.on=true;
 }
 
 if(s.puzzle==='rewrite'&&input.interact){
  if(q.mode===0&&near(p,64)){q.mode=1;run.message='路描好了。把卷轴送到中间地图槽。'}
  else if(q.mode===1&&near(p,196,133)){q.mode=2;run.message='回程桥降了下来。回起点盖章。'}
 }
 if(s.puzzle==='rewrite'&&q.mode===2&&p.grounded&&p.x<80){q.mode=3;run.flags.add('rewritten');run.message='回程章盖好了。沿我们改写的路，去真正的出口。'}
 // Fast falling bodies hurt only within their actual travel during this step.
 if((s.puzzle==='blank'&&q.triggered&&q.age<.35)||(s.puzzle==='erase'&&q.mode===1&&q.age<.68)||(s.puzzle==='plane'&&q.on&&q.age<.51)){
  const speed=s.puzzle==='blank'?210:s.puzzle==='plane'?120:100,origin=s.puzzle==='blank'?70:s.puzzle==='plane'?83:76,x=s.puzzle==='blank'?154:s.puzzle==='plane'?225:158;
  if(overlap(p,rect(x,origin+Math.max(0,q.age-dt)*speed,42,16+speed*dt))){run.puzzleFailure=true;run.failureCause='落物还没停稳，刚才被砸中了。先退开再回来。';}
 }
}
export function actionPrompt(run,s){
 const p=run.player,q=run.action;
 if(s.puzzle==='shadow'&&near(p,64))return '转动台灯';
 if(s.puzzle==='wind'&&near(p,65))return '拉开／合上窗帘';
 if(s.puzzle==='magnet')return q.on?'松开磁铁':'吸动铁板';
 if(s.puzzle==='erase'&&q.mode===0&&(near(p,90)||near(p,110)))return p.x+p.w/2<100?'擦掉承重线':'擦掉止挡线';
 if(s.puzzle==='echo'&&near(p,49))return '记录脚步';
 if(s.puzzle==='plane'&&near(p,80))return '放飞纸飞机';
 if(s.puzzle==='mirror'||s.puzzle==='lights')return '切换这一半地形';
 if(s.puzzle==='phase')return q.on?'放开机关':'停住机关';
 if(s.puzzle==='ticket'&&q.key&&near(p,269))return '把钥匙塞在门槛下';
 if((s.puzzle==='footprints'||s.puzzle==='noise')&&near(p,60))return s.puzzle==='noise'?'拧响闹钟':'把铜铃扔向按钮';
 if(s.puzzle==='rewrite'&&near(p,q.mode===1?196:64,q.mode===1?133:160))return q.mode===1?'把卷轴插入地图槽':'描下这段路';
 return '';
}
export function actionVisuals(run,s){
 const q=run?.action||{},out=[];
 if(s.puzzle==='book'){
  out.push({type:'book',x:79,y:154,w:110,h:15,charge:q.charge||0});
  out.push({type:'weight',x:90,y:75+(q.charge||0)*76,w:13,h:15});
 }
 if(s.puzzle==='shadow'){
  out.push({type:'lamp',x:54,y:135,w:22,h:25,on:q.on});out.push({type:'beam',x:65,y:141,on:q.on,targets:[[145,145],[205,129],[256,143]]});
  for(const b of [tile('',124,145,42),tile('',185,129,40),tile('',242,143,34)])out.push({...b,type:'outline',on:q.on});
 }
 if(s.puzzle==='wind'){out.push({type:'window',x:55,y:124,w:23,h:36,on:q.on});out.push({type:'wind',x:95,y:96,w:155,h:52,on:q.on});}
 if(s.puzzle==='bucket'){out.push({type:'float',...actionSolids(run,s)[0]});out.push({type:'rain',x:138,y:70,w:49,h:70})}
 if(s.puzzle==='parcel'||s.puzzle==='bus')for(const b of actionSolids(run,s))out.push({...b,type:s.puzzle==='bus'?'bus':'crate'});
 if(s.puzzle==='magnet'){out.push({...actionSolids(run,s)[0],type:'iron'});out.push({type:'magnet',x:run.player.x+10,y:run.player.y+7,w:6,h:7});}
 if(s.puzzle==='erase'){out.push({type:'bracket',x:78,y:145,w:12,h:15,on:q.mode===-1});out.push({type:'bracket',x:107,y:145,w:12,h:15,on:q.mode===1});if(q.mode===0)out.push({type:'weight',x:158,y:76,w:42,h:15});if(q.mode===-1&&q.age<1)out.push({type:'weight',x:158+q.age*100,y:76+q.age*200,w:42,h:15})}
 if(s.puzzle==='echo'){out.push({type:'plate',x:70,y:158,w:25,h:2,on:q.on});out.push({type:'plate',x:185,y:158,w:25,h:2,on:q.on});if(q.ghost!==null&&q.history?.length)out.push({...q.history[q.ghost],type:'ghost',w:12,h:17});out.push({type:'clock',x:42,y:145,w:13,h:15})}
 if(s.puzzle==='plane'){out.push({type:'plane',x:74,y:148,w:14,h:7});if(!q.on)out.push({type:'weight',x:225,y:83,w:42,h:15});if(q.projectile)out.push({...q.projectile,type:'plane',w:9,h:5})}
 if(s.puzzle==='mirror'||s.puzzle==='lights')out.push({type:'mirror',x:55,y:128,w:15,h:32});
 if(s.puzzle==='laststep')out.push({type:'left-mark',x:179,y:143,w:22,h:5,on:q.mode===-1});
 if(s.puzzle==='phase')out.push({type:'clock',x:63,y:143,w:17,h:17});
 if(s.puzzle==='ticket')out.push({type:'key',x:q.key?(run.player.x+12):q.on?277:129,y:q.key?(run.player.y+8):q.on?155:145,w:13,h:5});
 if(s.puzzle==='footprints'||s.puzzle==='noise'){out.push({type:'robot',x:q.robotX??180,y:143,w:12,h:17});out.push({type:'clock',x:53,y:145,w:14,h:15});out.push({type:'plate',x:223,y:158,w:24,h:2,on:q.on})}
 if(s.puzzle==='delay')out.push({type:'plate',x:70,y:158,w:25,h:2,on:q.triggered});
 if(s.puzzle==='flow')out.push({type:'ceiling',x:95,y:112,w:150,h:6});
 if(s.puzzle==='rewrite'){out.push({type:'map',x:54,y:141,w:21,h:19,on:q.mode>0});out.push({type:'map',x:185,y:114,w:21,h:19,on:q.mode>1})}
 return out;
}
export const remasterSolutions={imprint:'跨过会消失的石条，第三块收回更快，提前起跳。',book:'接近书页引落铜章，先退开；铜章压下左页后，沿翘起的右页跳上高台。',shadow:'在左侧台灯边按 E，让灯光照出真正可以踩的石阶，然后连续跨到对岸。'};

Object.assign(remasterSolutions,{
wind:'在窗边按 E 拉开窗帘，向右跳进风里，借力到高台。',bucket:'跳上接雨的浮台，观察它的升降，在高点离台。',parcel:'跳上往返的快递箱，搭到另一岸再离台。',bells:'前后两块石条的升降方向相反，先在中间稳台观察。',clip:'靠近后桥开始收回，连续起跳跨过正在回收的桥头。',magnet:'先上铁板，再按 E 吸动它；到右侧阶梯附近按 E 松手。站在左岸也能把过远的铁板吸回来。',erase:'在右侧短白线边按 E 擦除止挡，等铜章落稳后把它当台阶。擦左承重线需重试。',echo:'在左边录脚步，走到右脚印让影纸重放；自己回左踏板，等影纸站上右踏板。',plane:'在飞机标记边按 E 放飞，飞机撞断绳后，落下的箱子成为踏板。',mirror:'先翻到镜面走第一段，到中间灰台后翻回实景走第二段。',phase:'E 暂停升降台，停在能接上高差的位置再通过。',library:'站在左书架压低它，右边两架会升起，趁它们还高着连续跳过去。',ticket:'拿钥匙后，到门前按 E 把钥匙塞进门槛，撑开门。',laststep:'到中央石台后，故意向左起跳离台，再回来走已经展开的桥。',footprints:'在左侧铜铃旁按 E，把值班员引到右侧按钮，避开它的身体。',lights:'沿青色台阶到中间灰台，再按 E 切到金色台阶。',blank:'在左岸接近触发落箱，立即后撤，箱子落稳后踩它上去。',noise:'在左边拧响闹钟，等值班员往左走，从它身后绕过去。',bus:'先搭第一辆，再在两车靠近时跳到第二辆，最后跳上右岸。',delay:'踩过踏板后尽快通过门，门后的石块会把它卡住。',flow:'这一关不需要跳，沿每一级低台走下去。跳跃会顶动收桥机关。',rewrite:'起点描路，到中台插入卷轴，沿变低的回程桥返回起点盖章，再去真正出口。'});

export function actionCaption(run,s){const q=run.action;if(s.puzzle==='delay'&&q.triggered&&!q.on)return '门还开着 '+Math.max(0,2.5-(run.sceneTime-q.start)).toFixed(1)+' 秒';if(s.puzzle==='erase'&&q.mode===-1)return '铜章滑走了 · R 重试';if(s.puzzle==='rewrite'&&q.mode<3&&run.player.x>290)return '这里还缺一枚回程章';return ''}
