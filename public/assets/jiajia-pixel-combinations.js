// Authored routes and interacting traps. No random obstacle scatter.
const b=(x,y,w,h=8)=>({x,y,w,h}),f=(x,w,y=160)=>b(x,y,w,90);
const layouts={
1:[f(-32,113),f(123,38),b(185,139,30),f(241,111)],
3:[f(-32,102),b(90,146,30),f(145,60),b(225,137,29),f(281,71)],
4:[f(-32,107),b(100,140,30),b(154,121,30),f(211,42),b(272,142,26),f(317,35)],
5:[f(-32,93),b(82,144,29),b(132,126,28),f(182,40),b(243,141,28),f(293,59)],
6:[f(-32,123),b(119,145,30),b(174,125,28),f(226,40),b(285,141,27),f(329,23)],
7:[f(-32,113),b(102,140,29),b(154,121,29),f(209,40),b(270,139,29),f(320,32)],
8:[f(-32,156),b(145,139,28),f(196,47),b(260,141,24),f(295,57)],
9:[f(-32,154),b(143,139,26),b(192,121,27),f(244,108)],
14:[f(-32,155),b(144,140,30),b(197,121,29),f(253,99)],
15:[f(-32,121),b(113,142,32),b(166,124,29),f(220,44),b(284,140,25),f(330,22)],
16:[f(-32,119),b(107,140,28),f(156,61),b(237,140,30),f(292,60)],
20:[f(-32,122),b(112,141,28),f(163,50),b(235,140,29),f(288,64)],
24:[f(-32,110),b(100,140,30),b(154,120,29),f(207,45),b(273,139,28),f(322,30)],
25:[f(-32,104),b(94,140,34),f(149,50),b(223,138,32),f(282,70)],
26:[f(-32,112),b(101,141,29),f(151,58),b(231,140,30),f(285,67)],
27:[f(-32,112),b(102,140,30),b(154,119,29),f(207,47),b(275,139,27),f(324,28)],
28:[f(-32,105),b(95,141,30),b(147,121,28),f(199,52),b(271,141,29),f(323,29)],
29:[f(-32,112),b(101,141,30),b(154,120,27),f(205,48),b(274,141,28),f(322,30)],
34:[f(-32,120),b(108,141,30),f(160,42),b(224,140,29),f(276,76)],
35:[f(-32,120),b(108,141,30),b(160,120,29),f(213,41),b(276,140,26),f(323,29)],
36:[f(-32,130),b(112,151,20),b(130,185,64,55),b(181,141,28),b(232,121,29),f(284,68)],
39:[f(-32,110),b(99,141,30),f(150,57),b(230,139,28),f(281,71)],
42:[f(-32,112),b(102,140,30),b(153,120,28),f(205,44),b(272,140,29),f(323,29)],
45:[f(-32,114),b(103,141,30),f(155,64),b(241,139,29),f(293,59)],
46:[f(-32,115),b(104,141,30),b(156,121,29),f(210,44),b(274,139,28),f(324,28)],
47:[f(-32,115),b(104,141,30),f(154,61),b(237,139,28),f(290,62)],
};
const trap=(kind,x,y,w,trigger=x-27,delay=.13)=>({kind,box:b(x,y,w,kind==='spike'?10:8),trigger,delay});
const packs={
1:[trap('collapse',81,160,42,71,.065),trap('spike',274,150,12,254,.2)],
3:[trap('collapse',90,146,30,90,.27),trap('roof',186,65,12,163,.16)],
4:[trap('collapse',154,121,30,154,.3),trap('spike',229,150,12,210,.2)],
5:[trap('collapse',243,141,28,243,.23),trap('roof',208,70,12,186,.17)],
6:[trap('collapse',174,125,28,174,.28),trap('spike',242,150,12,224,.18)],
7:[trap('roof',166,57,12,146,.16),trap('collapse',270,139,29,270,.22)],
8:[trap('collapse',145,139,28,145,.26),trap('spike',211,150,12,195,.16)],
9:[trap('roof',203,56,12,179,.18),trap('spike',274,150,14,255,.17)],
11:[trap('roof',292,45,12,267,.18),trap('spike',690,150,12,665,.18)],
12:[trap('roof',293,40,12,270,.15),trap('spike',320,150,10,300,.2)],
13:[trap('spike',312,150,10,290,.22),trap('roof',292,45,12,265,.17)],
14:[trap('collapse',144,140,30,144,.24),trap('roof',272,65,12,249,.15)],
15:[trap('collapse',166,124,29,166,.23),trap('spike',239,150,12,218,.2)],
16:[trap('collapse',237,140,30,237,.25),trap('roof',175,70,12,153,.17)],
17:[trap('roof',400,45,12,372,.15),trap('spike',859,150,13,838,.17)],
19:[trap('roof',350,30,12,321,.18),trap('spike',684,150,13,663,.2)],
20:[trap('collapse',235,140,29,235,.24),trap('roof',184,55,12,158,.17)],
21:[trap('roof',388,30,12,360,.19)],
23:[trap('spike',260,150,14,235,.2),trap('roof',219,60,12,194,.18)],
24:[trap('collapse',273,139,28,273,.24),trap('spike',228,150,12,207,.2)],
25:[trap('collapse',94,140,34,94,.27),trap('spike',168,150,12,147,.2)],
26:[trap('collapse',231,140,30,231,.24),trap('roof',177,59,12,151,.19)],
27:[trap('collapse',275,139,27,275,.23),trap('spike',226,150,12,205,.19)],
28:[trap('collapse',147,121,28,147,.24),trap('roof',219,55,12,195,.17)],
29:[trap('collapse',154,120,27,154,.25),trap('spike',228,150,12,206,.2)],
30:[trap('collapse',440,160,40,435,.16),trap('spike',570,150,13,548,.18)],
31:[trap('spike',60,150,13,37,.2)],32:[trap('spike',35,150,12,13,.2)],
33:[trap('roof',282,55,12,255,.17)],
34:[trap('collapse',224,140,29,224,.24),trap('spike',295,150,12,275,.2)],
35:[trap('collapse',276,140,26,276,.24),trap('spike',235,150,11,212,.2)],
36:[trap('collapse',232,121,29,232,.25),trap('spike',309,150,12,285,.18)],
37:[trap('roof',1100,40,12,1070,.17)],
38:[trap('roof',390,25,12,363,.18),trap('spike',693,150,12,668,.18)],
39:[trap('collapse',230,139,28,230,.23),trap('spike',183,150,12,163,.17)],
40:[trap('collapse',440,160,40,435,.17),trap('spike',604,150,12,580,.17)],
42:[trap('collapse',153,120,28,153,.23),trap('roof',225,55,12,202,.17)],
43:[trap('spike',280,150,12,257,.18),trap('roof',308,45,12,284,.15)],
44:[trap('roof',390,30,12,361,.18)],
45:[trap('collapse',241,139,29,241,.23),trap('roof',177,60,12,152,.17)],
46:[trap('collapse',156,121,29,156,.24),trap('roof',227,50,12,203,.17)],
47:[trap('collapse',237,139,28,237,.23),trap('spike',183,150,12,160,.18)],
48:[trap('roof',395,30,12,366,.18),trap('spike',694,150,12,667,.2)],
49:[trap('collapse',650,160,18,648,.18)],
50:[trap('spike',306,150,10,283,.18),trap('roof',290,35,12,265,.18)]};
const dodges={4:[272,-8,0],6:[285,8,0],7:[102,7,0],9:[143,-8,0],14:[197,0,-7],16:[107,-8,0],20:[112,7,0],26:[231,0,-7],28:[95,-8,0],34:[224,7,0],39:[230,0,-7],42:[102,-7,0],45:[103,7,0],46:[274,-7,0],47:[104,7,0]};
// Each continuation is authored separately. No shared five-platform suffix.
const endings={
3:[[375,146,44],[442,160,96],[564,140,28],[610,160,70]],
4:[[374,133,44],[443,145,24],[493,160,87]],
5:[],6:[[375,145,28],[423,162,38],[483,176,52],[557,160,75]],
7:[[375,142,38],[433,160,70],[526,160,80]],
8:[],9:[[375,140,33],[427,115,38],[484,92,39],[542,73,61]],
14:[[375,140,32],[430,115,40],[493,92,66]],
15:[[375,160,70],[469,144,28],[521,160,92]],
16:[[375,160,126],[524,142,26],[573,160,95]],
20:[[376,139,30],[430,160,125]],
24:[[375,126,52],[451,148,29],[504,160,90]],
25:[[375,160,112],[510,144,58],[591,160,105]],
26:[[376,160,62],[462,138,28],[513,160,96]],
27:[[375,139,44],[443,113,35],[502,130,31],[556,160,88]],
28:[[375,144,28],[425,160,61]],
29:[[374,132,42],[440,151,32],[497,160,81]],
34:[[375,160,86],[485,139,30],[538,160,88]],
35:[[375,137,44],[438,112,42],[499,91,45],[563,112,76]],
36:[[375,137,38],[437,160,65]],
39:[[375,160,151]],
42:[[375,142,32],[432,124,43],[499,143,28],[550,160,73]],
45:[[375,160,51],[450,135,43],[518,154,31],[573,160,62]],
46:[[375,136,39],[438,154,35],[497,160,100]],
47:[[375,145,79],[477,160,42],[542,139,27],[592,160,94]]};
function longRoute(s,n){
 if(!layouts[n])return;
 if(n===8){s.platforms=[f(-32,202),f(205,145),f(385,120),f(540,276)];s.right=816;s.exit.x=788;s.combo=[];s.billboard={x:8,y:28,w:160,h:22,text:'吃了变大蘑菇不再惧怕任何怪物和陷阱！'};return}
 const tail=endings[n];if(!tail?.length)return;
 s.platforms.push(...tail.map(([x,y,w])=>y>=155?f(x,w,y):b(x,y,w)));
 const last=tail.at(-1);s.right=last[0]+last[2]+16;s.exit={x:last[0]+last[2]-23,y:last[1]-26,w:18,h:26};
 s.identity='route-'+n+':'+tail.map(p=>p.join(',')).join('/');
 s.checkpoints=[...(s.checkpoints||[]),{id:'rest-'+n,box:b(320,134,26,26),start:[326,160]}];
 // Only a few continuations contain a deliberate expectation reversal.
 if(n===6)s.combo.push(trap('collapse',423,162,38,423,.23));
 if(n===7){s.restoreAt=470;s.hint='先适应反向。接近最后那个缺口时，左右会恢复正常。';}
 if(n===15)s.combo.push(trap('roof',483,45,12,458,.16));
 if(n===20)s.combo.push(trap('collapse',430,160,26,430,.2));
 if(n===34)s.combo.push(trap('collapse',485,139,30,485,.2));
 if(n===45)s.combo.push(trap('collapse',518,154,31,518,.25));
}
export function compose(s){const n=s.number;if(!s.troll)return s;if(layouts[n])s.platforms=layouts[n].map(b=>({...b}));s.combo=[...(packs[n]||[])].filter(c=>(c.kind!=='spike'||[1,31,32,43].includes(n))&&(c.kind!=='roof'||[3,16,24,35,43].includes(n)));if([6,9,20,34,42,45].includes(n)&&dodges[n]){const [x,dx,dy]=dodges[n],platform=s.platforms.find(b=>b.x===x);if(platform){s.platforms=s.platforms.filter(b=>b!==platform);s.combo.push({kind:'slide',box:platform,dx:Math.sign(dx)*26,dy:dy?Math.sign(dy)*23:0,trigger:x-30,delay:0});}}
 longRoute(s,n);
 // Collapsing surfaces are real support objects, not a kill zone on a solid floor.
 for(const t of s.combo)if(t.kind==='collapse')s.platforms=s.platforms.flatMap(p=>{const b=t.box;if(p.y!==b.y||p.x>b.x||p.x+p.w<b.x+b.w)return [p];const out=[];if(p.x<b.x)out.push({...p,w:b.x-p.x});if(p.x+p.w>b.x+b.w)out.push({...p,x:b.x+b.w,w:p.x+p.w-b.x-b.w});return out});
 if([14,27,46].includes(n)){const base=s.platforms.find(p=>p.y<145&&p.x>125&&p.x<220);if(base)s.hidden.push({...b(base.x+base.w-4,base.y-41,15,7),id:'combo-head-'+n});}
 if(n===11)s.combo=[];
 if(n===5)s.hidden=s.hidden.map(b=>b.id==='question'?{...b,x:90,y:103}:b);
 if(layouts[n])s.route=[...s.platforms,...s.combo.filter(t=>t.kind==='slide').map(t=>({...t.box}))].sort((a,b)=>a.x-b.x).filter(p=>p.y<=160&&p.x>40&&p.x+p.w<s.exit.x).map(p=>[p.x+(p.y===160?6:p.w/2),p.y]);
 return s;
}
export function comboSolids(r,s){return (s.combo||[]).flatMap((t,i)=>{const age=r.sceneTime-(r.troll.at['c'+i]??Infinity);if(t.kind==='collapse')return age<t.delay?[{...t.box,id:'combo-'+i,crack:age>=0}]:[];if(t.kind==='slide'){const q=age<0?0:age<.09?age/.09:age<.65?1:age<1.05?1-(age-.65)/.4:0;return [{...t.box,x:t.box.x+t.dx*q,y:t.box.y+t.dy*q,id:'combo-'+i,moving:true}]}return []})}
export function comboHazards(r,s){return (s.combo||[]).flatMap((t,i)=>{const a=r.sceneTime-(r.troll.at['c'+i]??Infinity);if(a<t.delay||a>t.delay+1.5||['collapse','slide'].includes(t.kind))return [];return [{...t.box,y:t.kind==='roof'?t.box.y+Math.min(125,(a-t.delay)*(a-t.delay)*300):t.box.y,h:t.kind==='roof'?15:t.box.h,type:'spike'}]})}
export function comboTick(r,s,old){for(const [i,t] of (s.combo||[]).entries()){if(r.troll.at['c'+i]!==undefined)continue;const p=r.player,b=t.box;const touch=p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;if(t.kind==='collapse'?touch:p.x>=t.trigger)r.troll.at['c'+i]=r.sceneTime;}}
