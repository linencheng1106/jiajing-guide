// Original campus puzzles. Coordinates, clues and interactions are deterministic.
const tile=(x,y,w,h=9)=>({x,y,w,h,kind:'green'});
const floor=(x,w,y=160)=>({...tile(x,y,w,180-y),kind:'stone'});
const station=(id,x,label,kind='scroll',y=160)=>({id,x,y,label,kind});
const specs=[
 [3,'卷轴只记落点','imprint','先在左边描印，再对照远端三枚图案。',['描印','银杏','樱花','银杏—樱花']],
 [5,'旧书垫脚','book','书脊是支点。踩住左页，右页就会抬起来。',[]],
 [8,'会漏风的窗','wind','窗帘只遮住半扇窗，风也会换个方向。',['拉半边窗帘']],
 [13,'请把影子留在门口','shadow','灯亮了，影子能压住开关；你跳起来，影子也会走。',['转动台灯','搬起厚书','把书放进光路']],
 [15,'雨棚上的水桶','bucket','桶上的刻度，不是装饰。接满再送到天平。',['放桶接雨','搬起水桶','放到轻的一端']],
 [17,'不寄达的快递','parcel','退件轨道只认退回标签。先腾出收件口。',['清空接收位','贴退回标签','寄件']],
 [19,'别跟着铃声跑','bells','站上软垫，看灯不听铃。三盏灯的顺序是二、一、三。',['吸声垫','踏板一','踏板二','踏板三']],
 [21,'夹住这一页','clip','夹住这页，纸桥就不会翻走。过桥后再取下来。',['夹住这一页','从背面取下书夹']],
 [23,'磁铁不吸珈珈','magnet','隔着栅栏拖动铁板，石柱会截断磁力。',['拿磁铁','向右吸铁板','在石柱旁松手','取回磁铁']],
 [25,'一次性橡皮','erase','橡皮只能用一次。挡路的墙后，系着配重。',['擦掉墙','擦掉横向止挡']],
 [26,'留个脚印','echo','先录下走到右踏板的动作，再让影纸替你站在那里。',['开始录动作','停止并重放','本体踏板']],
 [27,'借风的纸飞机','plane','先调导风板，飞机进入回风之前放手。',['导风板向上','放飞纸飞机']],
 [28,'两面都写着前方','mirror','镜中会显出另一排砖。到中间落脚点，再翻回实景。',['翻到镜面','翻回实景']],
 [29,'停在第几拍','phase','敲木鱼只会停机关，不会停珈珈。等两台阶对齐。',['敲木鱼／再敲放开']],
 [30,'搬不动的图书馆','library','先稳住中间书架，另两架才不会一起倒。',['把轻书留在中架','搬起左配重','放到右书架']],
 [31,'退票窗口','ticket','正门收票。侧窗退回的票，能折成另一种形状。',['从侧窗退票','沿虚线折票','放进窄验票口']],
 [32,'走廊只记最后一步','laststep','桥记的是你上一次离开石台的方向。',['让桥重演最后一步']],
 [33,'雪地脚印会说话','footprints','踩实支路上的旧脚印，值班机器人会沿它走。',['踩实左分支','踩实右分支']],
 [34,'不许开第三盏灯','lights','只能同时开两灯。先连第一段，再在中继台换灯。',['灯一','灯二','灯三']],
 [35,'把空白寄回来','blank','退件口只收白纸。阶梯印好以后，把印记转给备用纸。',['印出台阶','转印到备用纸','寄回空白原纸']],
 [36,'会误判的值班员','noise','发条钟替你制造响动。自己在消声垫上等巡逻过去。',['上紧发条','把钟留在左边','消声垫']],
 [37,'校车末班线','bus','先换支线站牌。空车会替你停在断桥中间。',['站牌改为支线','叫空车','搭主线车']],
 [38,'你先过，我替你等','delay','先挂延时配重。过门以后再回收，别急着拿走。',['挂上配重','释放延时绳','过门后回收']],
 [39,'改错一本假指南','flow','流程图接反了：先入口，再核验条件，最后才是出口。',['入口卡','条件卡','出口卡']],
 [40,'珈珈重写地图','rewrite','这次由你写地图。记录真实落点，把它送回地图槽。',['记录落脚关系','把记录放入地图槽','沿新桥回程']],
];
const locations={imprint:[40,150,196,238],shadow:[40,105,190],bucket:[50,90,205],parcel:[205,50,110],bells:[45,135,190,245],clip:[75,243],magnet:[35,100,172,225],erase:[70,170],echo:[35,155,210],plane:[65,130],mirror:[65,200],phase:[90],library:[95,35,210],ticket:[50,120,240],laststep:[210],footprints:[80,170],lights:[60,120,204],blank:[45,135,235],noise:[40,90,205],bus:[55,120,230],delay:[45,110,255],flow:[60,140,225],rewrite:[80,245,40],wind:[80],book:[]};
const kinds={imprint:'scroll',book:'book',wind:'window',shadow:'lamp',bucket:'bucket',parcel:'parcel',bells:'bell',clip:'clip',magnet:'magnet',erase:'eraser',echo:'shadow',plane:'plane',mirror:'mirror',phase:'clock',library:'book',ticket:'ticket',laststep:'foot',footprints:'robot',lights:'lamp',blank:'scroll',noise:'clock',bus:'bus',delay:'weight',flow:'card',rewrite:'scroll'};
export const puzzleScenes=specs.map(([number,name,puzzle,intro,labels])=>({
 id:'new-'+puzzle,number,name,puzzle,theme:['archive','sakura','study','final'][Math.floor((number-1)/10)],
 start:[0,160],exit:{x:330,y:134,w:17,h:26},
 platforms:[floor(-32,292),floor(310,42)],hidden:[],traps:[],signs:[],
 stations:labels.map((label,i)=>station(puzzle+'-'+i,locations[puzzle][i],label,kinds[puzzle])),
 intro,exitFlag:'puzzle-done',
}));
// Each room has a different physical consequence, rather than a row of identical locks.
for(const s of puzzleScenes){
 if(s.puzzle==='book'){s.platforms=[floor(-32,140),floor(210,142,130)];s.exit.y=104;s.stations=[]}
 if(s.puzzle==='wind'){s.platforms=[floor(-32,165),tile(164,140,28),floor(255,97,118)];s.exit.y=92}
 if(['clip','mirror','lights','rewrite'].includes(s.puzzle))s.platforms=[floor(-32,143),tile(178,139,40),floor(284,68)];
 if(s.puzzle==='phase')s.platforms=[floor(-32,164),floor(280,72,128)],s.exit.y=102;
 if(s.puzzle==='laststep')s.platforms=[floor(-32,178),tile(172,145,40),floor(282,70)];
 if(s.puzzle==='bus')s.platforms=[floor(-32,205),floor(307,45)];
 if(s.puzzle==='library'){s.platforms=[floor(-32,292),floor(280,72,104)];s.exit.y=78}
 if(s.puzzle==='blank'){s.platforms=[floor(-32,292),floor(310,42,122)];s.exit.y=96;s.stations[2].y=130}
 if(s.puzzle==='parcel')s.platforms=[floor(-32,274),floor(309,43)];
 if(s.puzzle==='magnet'){s.platforms=[floor(-32,140),floor(225,35),floor(310,42)];s.stations[2].y=132}
 if(s.puzzle==='flow'){s.platforms=[floor(-32,122),floor(309,43,128)];s.exit.y=102;s.stations[1].y=150;s.stations[2].y=137}
 if(s.puzzle==='clip'){s.stations[1].x=200;s.stations[1].y=139}
 if(s.puzzle==='mirror')s.stations[1].y=139;
 if(s.puzzle==='lights'){s.stations[2].x=244;s.stations[2].y=139}
 if(s.puzzle==='rewrite'){s.stations[1].x=200;s.stations[1].y=139}
 if(s.puzzle==='lights')s.stations.push(station('lights-relay',196,'中继台：关一灯，开三灯','lamp',139));
 if(s.puzzle==='ticket')s.devices=[{id:s.id,type:'static',requires:'puzzle-done',box:{x:285,y:147,w:14,h:7}}];
 if(s.puzzle==='footprints')s.devices=[{id:s.id,type:'pendulum',requires:'puzzle-done',anchor:[300,92],length:52,size:10,period:2,offset:.5,box:{x:295,y:139,w:10,h:10}}];
 if(s.puzzle==='lights')s.devices=[{id:s.id,type:'cycle',requires:'puzzle-done',box:{x:317,y:102,w:8,h:58},period:2.4,openFor:.65,offset:.2}];
 if(s.puzzle==='blank')s.devices=[{id:s.id,type:'static',requires:'puzzle-done',box:{x:270,y:126,w:12,h:7}}];
 if(s.puzzle==='bus')s.devices=[{id:s.id,type:'dash',requires:'puzzle-done',box:{x:270,y:142,w:13,h:16},trigger:{x:250,y:100,w:12,h:60},speed:240,end:346}];
 if(s.puzzle==='flow')s.devices=[{id:s.id,type:'cycle',requires:'puzzle-done',box:{x:287,y:92,w:8,h:46},period:2.6,openFor:.55,offset:.2}];
}
export function resetPuzzle(run){run.puzzle={stage:0,timer:0,choice:[],record:[],ghost:null,lights:[],phase:0,previousX:run.player.x,previousGrounded:true,previousFeet:160,stamp:false};}
const near=(p,s)=>Math.abs(p.x+p.w/2-s.x)<22&&Math.abs(p.y+p.h-s.y)<26;
const done=r=>{r.flags.add('puzzle-done');r.message='这次地图终于讲道理了。去出口吧。';};
function next(r,text){r.puzzle.stage++;r.message=text;r.event='bump';}
export function puzzlePrompt(run,scene){return scene.stations?.filter(s=>near(run.player,s)).sort((a,b)=>Math.abs(run.player.x+run.player.w/2-a.x)-Math.abs(run.player.x+run.player.w/2-b.x))[0]?.label||'';}
export function puzzleInteract(r,s){
 const q=r.puzzle,p=r.player,at=s.stations.map((t,i)=>({t,i})).filter(({t})=>near(p,t)).sort((a,b)=>Math.abs(p.x+p.w/2-a.t.x)-Math.abs(p.x+p.w/2-b.t.x))[0]?.i??-1;
 if(at<0)return;
 if(!r.found.has(s.id))r.found.set(s.id,{failures:0});
 const say=t=>r.message=t;
 switch(s.puzzle){
 case 'imprint':if(at===0)next(r,'卷轴记下了：银杏—樱花。');else if(q.stage&&at===3)done(r);else say('图案不对，纸桥没有伸出来。');break;
 case 'wind':q.stage=1-q.stage;say(q.stage?'半边窗帘合上，风把人往右托。':'风向恢复，直跳会被吹回来。');break;
 case 'shadow':if(at===0&&q.stage===0)next(r,'灯转向了远处踏板。跳起来，影子就会离开。');else if(at===1&&q.stage===1)next(r,'抱着厚书走到光路里。');else if(at===2&&q.stage===2){next(r,'厚书替你挡住了光。');done(r)}break;
 case 'bucket':if(at===0&&q.stage===0){next(r,'桶放好了。等水到刻度线。');q.timer=0}else if(at===1&&q.stage===1){if(q.timer<3)say('水还没满，搬走只会洒掉。');else next(r,'桶满了，慢慢送到天平。')}else if(at===2&&q.stage===2)done(r);break;
 case 'parcel':if(at===0&&q.stage===0)next(r,'收件口空了。');else if(at===1&&q.stage===1)next(r,'贴好了「退回」。');else if(at===2&&q.stage===2){next(r,'包裹沿退件轨道出发。');q.timer=0}break;
 case 'bells':if(at===0){q.choice=[];q.stage=1;say('灯亮的顺序：二、一、三。')}else if(q.stage){q.choice.push(at);if(q.choice.some((v,i)=>v!==[2,1,3][i])){q.choice=[];say('踏板次序不对，回软垫再看一眼。')}else if(q.choice.length===3)done(r);else say('这一拍对了。')}break;
 case 'clip':if(at===0&&q.stage===0)next(r,'纸页夹住了，第一段桥留下来。');else if(at===1&&q.stage===1){next(r,'书夹取下，下一页展开了。');done(r)}break;
 case 'magnet':if(at===q.stage){next(r,['拿起磁铁。','铁板向右滑。走到石柱边松开。','石柱隔断磁力，铁板停在半途。','取回磁铁，铁板留作台阶。'][at]);if(at===1)q.timer=0;if(at===3)done(r)}break;
 case 'erase':if(q.stage)break;if(at===0){q.stage=-1;say('墙擦掉了，配重也滑走了。按 R 重来，这次观察横向止挡。')}else{q.stage=1;done(r)}break;
 case 'echo':if(at===0){q.stage=1;q.record=[];q.timer=0;say('正在记录你到右踏板的动作。')}else if(at===1&&q.stage===1&&q.record.length>20){q.stage=2;q.ghost={frame:0,x:q.record[0].x,y:q.record[0].y};say('影纸开始重放，去本体踏板。')}else if(at===2&&q.ghost&&q.ghost.frame>=q.record.length-1)done(r);break;
 case 'plane':if(at===0){q.stage=1;say('导风板朝上，留意飞机经过金色标记。')}else if(at===1&&q.stage===1){q.stage=2;q.timer=0;say('纸飞机出发了，到金线时再按 E 松手。')}else if(at===1&&q.stage===2){if(q.timer>.75&&q.timer<1.1){q.stage=3;q.timer=0;say('放手及时，纸飞机进入上升气流。')}else{q.stage=1;say('飞机没接上风。看准金线，再放一次。')}}break;
 case 'mirror':if(at===0&&q.stage===0)next(r,'镜中第一段路成为实体。');else if(at===1&&q.stage===1){next(r,'实景回来了，出口就在另一侧。');done(r)}break;
 case 'phase':if(q.stage){q.stage=0;say('机关恢复运动。')}else{q.phase=r.sceneTime%2;q.stage=1;if(q.phase>.86&&q.phase<1.14)done(r);else say('台阶没对齐。再敲一下放开，等两块都接近中线。')}break;
 case 'library':if(at===[0,1,2][q.stage]){next(r,['中架被轻书稳住。','左配重拿起来了，另一架翘起。','配重放到右侧，三架排成阶梯。'][q.stage]);if(q.stage===3)done(r)}else say('中架没稳住时，搬配重会让书架一起倾倒。');break;
 case 'ticket':if(at===q.stage){next(r,['侧窗退回一张带虚线的票。','沿虚线折好，票变窄了。','验票口认出了折票。'][at]);if(at===2)done(r)}break;
 case 'laststep':if(q.lastLeave===-1){q.stage=1;done(r)}else say('桥重演了向右离台，没有接上。先从石台向左跳下去。');break;
 case 'footprints':if(at===1){q.stage=1;q.timer=0;say('脚印通向升降机按钮，机器人正在过来。')}else{q.stage=-1;say('左分支通向死巷。再踩右分支。')}break;
 case 'lights':{
  if(at===3){if(q.lights.includes(0)&&q.lights.includes(1)){q.lights=[1,2];q.stage=2;done(r)}else say('先用第一、二灯连起通往中继台的路。');break}
  if(q.lights.includes(at))q.lights=q.lights.filter(v=>v!==at);
  else if(q.lights.length===2){say('电量只够两灯。先关掉一盏。');break}else q.lights.push(at);
  if(p.x>160&&q.lights.includes(1)&&q.lights.includes(2)){q.stage=2;done(r)}
  say('亮着的灯：'+q.lights.map(v=>v+1).join('、'));break;
 }
 case 'blank':if(at===q.stage){next(r,['阶梯已经印好，原纸上还留着印章。','印记转到备用纸，原纸恢复空白。','退件口接受了白纸。'][at]);if(at===2)done(r)}else if(at===2)say('这张纸还有字，退件口不收。');break;
 case 'noise':if(at===0&&q.stage===0)next(r,'发条钟开始响。');else if(at===1&&q.stage===1){next(r,'钟留在左边。到软垫上安静等候。');q.timer=0}else if(at===2&&q.stage===2){q.stage=3;q.timer=0;say('别动，巡逻灯在找钟。')}break;
 case 'bus':if(at===0&&q.stage===0)next(r,'站牌换成支线。');else if(at===1&&q.stage===1){next(r,'空车正驶向断桥。');q.timer=0}else if(at===2&&q.stage>=2&&q.timer>2){next(r,'主线车接上了最后一段。');done(r)}break;
 case 'delay':if(at===0&&q.stage===0)next(r,'延时配重挂好了。');else if(at===1&&q.stage===1){next(r,'绳子开始缓缓放下，去门后回收。');q.timer=0}else if(at===2&&q.stage===2&&q.timer<2.4){next(r,'配重收回，末端天平稳住了。');done(r)}break;
 case 'flow':q.choice.push(at);if(q.choice.some((v,i)=>v!==[0,1,2][i])){q.choice=[];say('条件还没核验，出口不能接在前面。')}else if(q.choice.length===3)done(r);else say('接好了这一段，继续看箭头。');break;
 case 'rewrite':if(at===0&&q.stage===0){next(r,'记下两块落脚砖的关系。桥出现在你前面。')}else if(at===1&&q.stage===1){next(r,'地图槽接受了记录。回左边沿新桥盖最后一章。')}else if(at===2&&q.stage===2){next(r,'第零条已修订：地图可以由我们重写。');done(r)}break;
 }
}
export function puzzleTick(r,s,dt,input){
 const q=r.puzzle,p=r.player;q.timer+=dt;
 if(input.interact)puzzleInteract(r,s);
 if(s.puzzle==='book'&&p.grounded&&p.x>62&&p.x<100){q.stage=Math.min(1,q.stage+dt);if(q.stage>=1)done(r)}
 if(s.puzzle==='shadow')q.shadowPress=q.stage>=1&&q.stage<3&&p.grounded&&p.x+15>185&&p.x+15<215;
 if(s.puzzle==='wind'&&!p.grounded){p.x+=dt*(q.stage?45:-30);if(q.stage&&p.x>250)done(r)}
 if(s.puzzle==='parcel'&&q.stage===3&&q.timer>1.6)done(r);
 if(s.puzzle==='plane'&&q.stage===3&&q.timer>1.1)done(r);
 if(s.puzzle==='plane'&&q.stage===2&&q.timer>1.3){q.stage=1;r.message='飞机进了回风，掉回来了。下一次在金线松手。'}
 if(s.puzzle==='footprints'&&q.stage===1&&q.timer>2.3)done(r);
 if(s.puzzle==='echo'&&q.stage===1){q.record.push({x:p.x,y:p.y});if(q.record.length>600)q.record.shift()}
 if(s.puzzle==='echo'&&q.ghost){q.ghost.frame=Math.min(q.ghost.frame+1,q.record.length-1);Object.assign(q.ghost,q.record[q.ghost.frame])}
 if(s.puzzle==='laststep'&&q.previousGrounded&&!p.grounded&&q.previousX>160)q.lastLeave=Math.sign(input.direction);
 if(s.puzzle==='noise'&&q.stage===3&&!r.flags.has('puzzle-done')){if(Math.abs(input.direction)>.01||input.jump){r.puzzleFailure=true;r.message='脚步声把巡逻灯叫回来了。'}else if(q.timer>2.5)done(r)}
 if(s.puzzle==='delay'&&q.stage===2&&q.timer>2.4){r.puzzleFailure=true;r.message='绳子收回了。下一次试着一口气到门后。'}
 if(s.puzzle==='bucket'&&q.stage===2&&!r.flags.has('puzzle-done')&&input.jump){q.stage=1;q.timer=0;r.message='跳起来把水洒了。再接满，这次稳稳走。'}
 q.previousX=p.x;q.previousGrounded=p.grounded;
}
export function puzzleSolids(r,s){
 const q=r.puzzle,out=[];const bridge=(x,y,w)=>out.push({...tile(x,y,w),oneway:s.puzzle==='library'});
 const solved=r.flags.has('puzzle-done');
 switch(s.puzzle){
 case 'book':bridge(64,160,38);bridge(119,156-30*q.stage,45);if(q.stage>=1)bridge(169,132,30);break;
 case 'wind':break;
 case 'clip':if(q.stage===1)bridge(109,151,70);if(q.stage===2){bridge(109,151,70);bridge(217,149,68)}break;
 case 'mirror':if(q.stage>=1)bridge(113,147,65);if(q.stage>=2)bridge(215,150,70);break;
 case 'lights':if(q.lights.includes(0)&&q.lights.includes(1)||solved)bridge(110,149,70);if(q.lights.includes(1)&&q.lights.includes(2)||solved)bridge(216,149,69);break;
 case 'rewrite':if(q.stage===2){bridge(111,171,68);bridge(217,172,68)}else if(q.stage>=1){bridge(111,149,68);bridge(217,151,68)}break;
 case 'library':if(solved){bridge(116,142,35);bridge(161,122,35);bridge(206,102,35);bridge(249,113,31)}else if(q.stage>=1)bridge(120,150,32);break;
 case 'blank':if(q.stage>=1){bridge(144,145,35);bridge(192,130,37);bridge(237,130,37)}if(solved)bridge(270,133,40);break;
 case 'magnet':bridge(q.stage>=3?172:q.stage>=2?Math.min(172,105+q.timer*30):105,132,35);if(solved)bridge(258,154,54);break;
 case 'flow':if(q.choice.length>=1)bridge(88,150,76);if(q.choice.length>=2)bridge(176,137,76);if(solved)bridge(258,138,52);break;
 case 'phase':{
  const t=q.stage?q.phase:r.sceneTime%2;bridge(150,150-20*Math.sin(t*Math.PI),38);bridge(218,150-20*Math.sin(t*Math.PI),38);break;
 }
 case 'laststep':if(solved)bridge(211,150,72);break;
 case 'bus':if(q.stage>=2&&q.timer>2)bridge(174,146,62);if(solved)bridge(244,151,64);break;
 default:if(solved)bridge(258,154,54);
 }
 // Exit barriers deliberately have a visible body and an inspectable status.
 if(s.puzzle==='delay'&&!solved&&q.stage!==2)out.push({...tile(180,85,8,75),kind:'brick'});
 else if(!solved&&!(s.puzzle==='shadow'&&q.shadowPress)&&!['book','wind','clip','mirror','phase','lights','rewrite','laststep','bus','delay','magnet','flow'].includes(s.puzzle))out.push({...tile(274,85,8,75),kind:'brick'});
 return out;
}
export function drawPuzzle(ctx,r,s){
 const q=r?.puzzle;
 ctx.font='6px sans-serif';ctx.textAlign='center';
 for(const t of s.stations){
  const active=r&&near(r.player,t);
  drawObject(ctx,t.kind,t.x,t.y-4,active);
  if(active){ctx.fillStyle='#fff0c8';ctx.fillText('E · '+t.label,t.x,t.y-23)}
 }
 if(!q)return;
 const label=(text,x,y)=>{ctx.fillStyle='#dce6c7';ctx.fillText(text,x,y)};
 if(s.puzzle==='imprint'){label('银杏 — 樱花',40,114);for(const [x,text] of [[150,'叶'],[196,'花'],[238,'叶 花']])label(text,x,121)}
 if(s.puzzle==='book'){
  ctx.strokeStyle='#e9d29c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(65,157);ctx.lineTo(106,157);ctx.lineTo(160,155-30*q.stage);ctx.stroke();
  label('站住左页',80,127);
 }
 if(s.puzzle==='shadow'){
  ctx.fillStyle='#ead791';ctx.globalAlpha=.17;ctx.beginPath();ctx.moveTo(40,134);ctx.lineTo(210,160);ctx.lineTo(130,160);ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle='#192f38';ctx.fillRect(q.stage>=3?185:r.player.x+15,157,q.stage>=3?36:24,3);
  ctx.fillStyle=q.shadowPress||q.stage>=3?'#f4d58f':'#73968a';ctx.fillRect(185,159,30,2);
  if(q.stage>=2)drawObject(ctx,'book',q.stage>=3?188:r.player.x+7,q.stage>=3?159:r.player.y+12,false);
 }
 if(s.puzzle==='magnet'){
  const x=q.stage>=3?172:q.stage>=2?Math.min(172,100+q.timer*30):105;
  ctx.fillStyle='#9bb7b5';ctx.fillRect(x,132,35,7);ctx.fillStyle='#d4e9cb';ctx.fillRect(x+2,132,31,2);
  ctx.fillStyle='#627575';for(let n=0;n<6;n++)ctx.fillRect(117+n*8,115,2,45);
  if(q.stage===2){ctx.strokeStyle='#e6bd7a';ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(r.player.x+12,r.player.y+8);ctx.lineTo(x,133);ctx.stroke();ctx.setLineDash([])}
 }
 if(s.puzzle==='library')for(let n=0;n<3;n++){
  const h=q.stage>=3?[18,38,58][n]:q.stage===2?[36,22,10][n]:[16,16,16][n];
  ctx.fillStyle='#85634c';ctx.fillRect(116+n*45,160-h,35,h);ctx.fillStyle='#e2bd80';ctx.fillRect(116+n*45,160-h,35,3);
  for(let b=0;b<4;b++){ctx.fillStyle=['#6c9c88','#d4ab71','#ba7d7a','#97bdaf'][b];ctx.fillRect(120+n*45+b*7,164-h,4,Math.max(4,h-8))}
 }
 if(s.puzzle==='clip'){label(q.stage===0?'翻页会收走桥':q.stage===1?'这一页已夹住':'下一页已展开',170,95);drawObject(ctx,'clip',q.stage>=2?r.player.x:108,136,q.stage===1)}
 if(s.puzzle==='mirror'){
  ctx.strokeStyle='#9fd4cf';ctx.strokeRect(134,71,57,39);ctx.globalAlpha=.55;ctx.fillStyle='#a1c7b7';ctx.fillRect(139,100,14,3);ctx.fillRect(159,90,14,3);ctx.fillRect(178,79,10,3);ctx.globalAlpha=1;
 }
 if(s.puzzle==='lights')for(let i=0;i<3;i++){
  ctx.fillStyle=q.lights.includes(i)?'#ffe4a0':'#536766';ctx.fillRect(99+i*62,80,8,8);
  if(q.lights.includes(i)){ctx.globalAlpha=.12;ctx.fillStyle='#fff3be';ctx.fillRect(92+i*62,89,22,63);ctx.globalAlpha=1}
 }
 if(s.puzzle==='ticket'){drawObject(ctx,'ticket',q.stage<2?r.player.x+15:236,r.player.y+12,q.stage===2);label(q.stage>=2?'折票 → 窄口':'票沿虚线折叠',180,94)}
 if(s.puzzle==='blank'){label(q.stage===0?'原纸：空白':q.stage===1?'原纸：有印记':'原纸：空白 · 备用纸：有印记',155,98)}
 if(s.puzzle==='laststep')label(q.lastLeave===-1?'上次离台：←':'上次离台：→',190,107);
 if(s.puzzle==='flow'){
  const labels=['入口','核验','出口'];for(let i=0;i<3;i++){ctx.strokeStyle='#b3cab0';ctx.strokeRect(71+i*65,83,45,17);label(q.choice[i]===undefined?'？':labels[q.choice[i]],94+i*65,94)}
 }
 if(s.puzzle==='noise'){
  const x=q.stage>=3?100-Math.min(65,q.timer*25):235+Math.sin(r.sceneTime*1.4)*25;
  drawObject(ctx,'robot',x,150,false);ctx.globalAlpha=.15;ctx.fillStyle='#ffe8aa';ctx.fillRect(x-45,140,40,20);ctx.globalAlpha=1;
 }
 if(s.puzzle==='bus'&&q.stage>=2)drawObject(ctx,'bus',Math.min(204,80+q.timer*60),146,false);
 if(s.puzzle==='rewrite'){label(q.stage===0?'记录落点':q.stage===1?'送到地图槽':q.stage===2?'沿改写的桥返回盖章':'第零条：地图由我们重写',170,75);ctx.strokeStyle='#d3bc83';ctx.strokeRect(127,84,85,34);ctx.fillStyle='#a8c7a5';ctx.fillRect(132,109,20,3);ctx.fillRect(165,101,17,3);if(q.stage>=2)ctx.fillRect(150,106,28,3)}
 if(s.puzzle==='bucket'){ctx.fillStyle='#8bd5de';ctx.fillRect(44,146,12,-Math.min(13,q.timer*4.3))}
 if(s.puzzle==='echo'&&q.ghost){ctx.globalAlpha=.5;ctx.fillStyle='#a3ddd0';ctx.fillRect(q.ghost.x,q.ghost.y,12,17);ctx.globalAlpha=1}
 if(s.puzzle==='plane'){ctx.fillStyle='#f3cf8b';ctx.fillRect(209,85,2,28);if(q.stage>=2)ctx.fillText('➤',130+Math.min(150,q.timer*90),130-Math.min(50,q.timer*30))}
 if(s.puzzle==='parcel'&&q.stage>=3){ctx.fillStyle='#e3b575';ctx.fillRect(110+Math.min(130,q.timer*70),145,12,12)}
 if(s.puzzle==='footprints'){ctx.fillStyle='#a3ddd0';ctx.fillRect(q.stage===1?170+Math.min(70,q.timer*30):60,143,12,17)}
 if(s.puzzle==='phase'){ctx.fillStyle='#f4d48f';ctx.fillText(q.stage?'机关已停':'看准两块台阶对齐',160,80)}
 if(s.puzzle==='wind'){ctx.fillStyle='#bde1ce';ctx.fillText(q.stage?'风 →':'← 风',184,102)}
 if(s.puzzle==='bells'){ctx.fillStyle='#f5d18b';ctx.fillText('②  ①  ③',145,91)}
 if(s.puzzle==='delay'&&q.stage===2){ctx.fillStyle='#f5d18b';ctx.fillText((2.4-q.timer).toFixed(1)+' 秒',190,95)}
}

function drawObject(ctx,kind,x,y,active){
 const ink='#243d40',paper=active?'#ffe0a1':'#e7d5b0',green='#89bba6',rose='#ca8d88';
 const box=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a),Math.round(y+b),w,h)};
 switch(kind){
 case 'book':box(ink,-9,-13,18,13);box(rose,-8,-12,7,10);box(green,1,-12,7,10);box(paper,-7,-10,5,1);box(paper,2,-10,5,1);break;
 case 'window':box(ink,-8,-23,16,22);box('#a8d8d8',-6,-21,12,18);box(paper,-7,-22,6,20);box(ink,0,-22,1,21);break;
 case 'lamp':box(ink,-1,-11,2,11);box(green,-8,-14,16,5);box(paper,-5,-17,10,4);box(ink,-5,0,10,2);break;
 case 'bucket':box(ink,-7,-13,14,14);box('#a3b6ae',-5,-11,10,11);box(ink,-4,-17,8,2);box(ink,-5,-16,1,5);box(ink,5,-16,1,5);break;
 case 'parcel':box(ink,-9,-13,18,14);box('#bd8b5e',-8,-12,16,12);box(paper,-1,-12,2,12);box(paper,-6,-7,5,3);break;
 case 'bell':box(ink,-2,-16,4,3);box(paper,-5,-13,10,11);box(paper,-7,-4,14,3);box(rose,-1,-1,2,2);break;
 case 'clip':box(ink,-3,-16,6,16);box(paper,-2,-15,4,14);box(ink,0,-13,1,11);break;
 case 'magnet':box(rose,-7,-14,4,11);box(rose,3,-14,4,11);box(rose,-5,-4,10,4);box(paper,-7,-14,4,4);box(paper,3,-14,4,4);break;
 case 'eraser':box(ink,-8,-10,16,10);box(rose,-7,-9,8,8);box(paper,1,-9,6,8);break;
 case 'shadow':box(green,-5,-17,10,5);box(green,-7,-11,14,8);box(green,-5,-3,3,4);box(green,2,-3,3,4);break;
 case 'plane':box(paper,-10,-12,20,3);box(paper,-5,-9,10,3);box(paper,-2,-6,4,3);break;
 case 'mirror':box(paper,-8,-21,16,20);box('#87bdbb',-6,-19,12,16);box('#cbe9db',-4,-17,3,9);break;
 case 'clock':box(ink,-8,-17,16,16);box(paper,-6,-15,12,12);box(ink,0,-13,1,6);box(ink,0,-8,4,1);box(rose,-3,-1,6,2);break;
 case 'foot':box(rose,-6,-11,5,4);box(rose,-5,-6,5,7);box(rose,2,-15,5,4);box(rose,3,-10,5,7);break;
 case 'robot':box(ink,-7,-16,14,13);box(green,-5,-14,10,9);box(ink,-3,-11,2,2);box(ink,2,-11,2,2);box(ink,-5,-3,3,3);box(ink,2,-3,3,3);break;
 case 'bus':box(ink,-16,-13,32,13);box(paper,-15,-12,30,10);for(let i=0;i<4;i++)box('#7caeab',-12+i*7,-10,5,4);box(ink,-11,-2,5,4);box(ink,7,-2,5,4);break;
 case 'weight':box(ink,-3,-18,6,5);box('#9da9a3',-8,-13,16,13);box(paper,-4,-10,8,2);break;
 case 'ticket':box(ink,-9,-11,18,10);box(paper,-8,-10,16,8);for(let n=0;n<4;n++)box(rose,-1,-10+n*2,1,1);break;
 case 'card':box(ink,-8,-15,16,15);box(paper,-7,-14,14,13);box(green,-4,-11,8,2);box(green,-4,-6,5,2);break;
 default:box('#87674c',-9,-13,18,13);box(paper,-7,-12,14,11);box(green,-4,-9,8,1);box(green,-4,-6,6,1);
 }
}

export const puzzleSolutions={
 imprint:'在左侧描印，选银杏与樱花组合的第三块图案。',book:'站住左书页一秒，右页升起后把它当台阶。',wind:'拉半边窗帘，起跳后借向右的风跨到高台。',
 shadow:'转灯，拿书，在光路中放书。影子暂时能开门，书才能把门一直压住。',bucket:'放桶接雨至少三秒，搬起后稳稳走到天平；跳跃会洒水。',parcel:'先清收件口，再贴退回标签，最后寄件，等箱子压住开关。',bells:'先看吸声垫上的灯，踏板顺序二、一、三。',
 clip:'夹住第一页，过桥到中台取书夹，下一页展开。',magnet:'拿磁铁，吸动铁板，跟到石柱旁松手，再从铁板上取回磁铁。',erase:'只擦横向止挡。擦墙会放走配重，需按 R 重试。',echo:'从录制台走到右侧结束录制，让影纸重放，等它站稳后踩本体踏板。',plane:'调好导风板，放飞后约 0.75 至 1.1 秒再按互动，在金线松手。',
 mirror:'先翻镜面，走到中台，再翻回实景，沿第二段桥出去。',phase:'两台阶同时接近中线时敲木鱼。停错可再敲恢复。',library:'先把轻书留在中架，再搬左配重到右架。回左边从低书架重新上楼。',
 ticket:'侧窗退票，沿虚线折票，再投入窄口。纸桥末端还有地刺，要跳过去。',laststep:'到中间石台，向左起跳离台，再回来让桥重演。',footprints:'踩右分支脚印，让机器人走到按钮。门前还要观察摆锤。',lights:'先开一、二灯到中继台，切换为二、三灯。最后一道门只在灯绿的窗口通过。',blank:'印阶梯，转印到备用纸，沿阶梯寄空白原纸；留意纸桥上的刺。',
 noise:'给钟上弦，把钟留左边，在消声垫上互动后完全静止 2.5 秒。',bus:'改支线站牌，叫空车，等它停在断桥，再搭主线；留意最后飞来的车票。',delay:'挂配重，释放绳，2.4 秒内通过临时门，在门后回收。',flow:'按入口、核验条件、出口顺序接好卡片，再等门开。',rewrite:'左侧记录落点，到中台插入地图槽，沿变低的桥回左边盖章，再回到真正出口。'
};
