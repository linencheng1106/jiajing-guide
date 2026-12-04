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
// Extend short rooms with authored traversals; never scale gaps beyond jump reach.
function longRoute(s,n){
 if(!layouts[n])return;
 s.hint+=' 后段别在裂板上等；顶头砖要换起跳点绕过。';
 const offset=[0,8,-6,4][n%4],finish=650+Math.floor((n-1)/10)*48;
 // Last old floor becomes the resting ledge before a second traversal.
 s.platforms=s.platforms.map(p=>p.x+p.w>=352?{...p,w:Math.min(p.w,352-p.x)}:p);
 const heights=[[139,119,160,139],[145,145,125,145],[130,145,160,137],[144,126,142,122]][n%4];
 const additions=[b(375,heights[0],30),b(427,heights[1],30),f(481,40,heights[2]),b(544,heights[3],30),f(597,finish-565)];
 s.platforms.push(...additions);s.right=finish+48;s.exit.x=s.right-28;
 s.combo.push(trap('collapse',427,heights[1],30,427,.22),trap('roof',500,45,12,475,.16),trap('spike',625,150,12,602,.18));
 if(n%2===0){const plate=s.platforms.find(p=>p.x===544);s.platforms=s.platforms.filter(p=>p!==plate);s.combo.push({kind:'slide',box:plate,dx:n%4===0?-7:7,dy:0,trigger:514,delay:0});}
 for(const [x,y] of [[386,heights[0]-41],[449,heights[1]-41],[566,heights[3]-41]])s.hidden.push({...b(x,y,15,7),id:'long-head-'+n+'-'+x});
 s.checkpoints=[...(s.checkpoints||[]),{id:'combo-rest-'+n,box:b(320,134,26,26),start:[326,160]}];
}
export function compose(s){const n=s.number;if(!s.troll)return s;if(layouts[n])s.platforms=layouts[n];s.combo=[...(packs[n]||[])];if(dodges[n]){const [x,dx,dy]=dodges[n],platform=s.platforms.find(b=>b.x===x);if(platform){s.platforms=s.platforms.filter(b=>b!==platform);s.combo.push({kind:'slide',box:platform,dx,dy,trigger:x-30,delay:0});}}
 longRoute(s,n);
 if([11,17,19,21,38,44,48,49].includes(n))for(const k of ([44,48].includes(n)?[2,10]:[2,6,10]))s.hidden.push({...b(92+k*48+18,146-(k%3)*9-41,15,7),id:'chain-head-'+n+'-'+k});
 // Collapsing surfaces are real support objects, not a kill zone on a solid floor.
 for(const t of s.combo)if(t.kind==='collapse')s.platforms=s.platforms.flatMap(p=>{const b=t.box;if(p.y!==b.y||p.x>b.x||p.x+p.w<b.x+b.w)return [p];const out=[];if(p.x<b.x)out.push({...p,w:b.x-p.x});if(p.x+p.w>b.x+b.w)out.push({...p,x:b.x+b.w,w:p.x+p.w-b.x-b.w});return out});
 if([4,5,6,7,9,14,15,27,28,29,35,36,42,46].includes(n)){const base=s.platforms.find(p=>p.y<145&&p.x>125&&p.x<220);if(base)s.hidden.push({...b(base.x+base.w-4,base.y-41,15,7),id:'combo-head-'+n});}
 if(n===5)s.hidden=s.hidden.map(b=>b.id==='question'?{...b,x:90,y:103}:b);
 if(layouts[n])s.route=[...s.platforms,...s.combo.filter(t=>t.kind==='slide').map(t=>({...t.box,x:t.box.x+t.dx,y:t.box.y+t.dy}))].sort((a,b)=>a.x-b.x).filter(p=>p.y<=160&&p.x>40&&p.x+p.w<s.exit.x).map(p=>[p.x+(p.y===160?6:p.w/2),p.y]);
 return s;
}
export function comboSolids(r,s){return (s.combo||[]).flatMap((t,i)=>{const age=r.sceneTime-(r.troll.at['c'+i]??Infinity);if(t.kind==='collapse')return age<t.delay?[{...t.box,id:'combo-'+i,crack:age>=0}]:[];if(t.kind==='slide'){const q=Math.max(0,Math.min(1,age/.09));return [{...t.box,x:t.box.x+t.dx*q,y:t.box.y+t.dy*q,id:'combo-'+i,moving:true}]}return []})}
export function comboHazards(r,s){return (s.combo||[]).flatMap((t,i)=>{const a=r.sceneTime-(r.troll.at['c'+i]??Infinity);if(a<t.delay||a>t.delay+1.5||['collapse','slide'].includes(t.kind))return [];return [{...t.box,y:t.kind==='roof'?t.box.y+Math.min(125,(a-t.delay)*(a-t.delay)*300):t.box.y,h:t.kind==='roof'?15:t.box.h,type:'spike'}]})}
export function comboTick(r,s,old){for(const [i,t] of (s.combo||[]).entries()){if(r.troll.at['c'+i]!==undefined)continue;const p=r.player,b=t.box;const touch=p.x<b.x+b.w&&p.x+p.w>b.x&&Math.abs(p.y+p.h-b.y)<.1;if(t.kind==='collapse'?touch:p.x>=t.trigger)r.troll.at['c'+i]=r.sceneTime;}}
